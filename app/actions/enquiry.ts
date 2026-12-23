'use server'

import { studioCatalog } from '@/lib/studio-catalog'
import { bookingService } from '@/lib/services/booking.service'
import { db } from '@/lib/adapters/db'
import { readEventItems } from '@/lib/event-quote'
import { isBookableTime, studioTime, studioToday } from '@/lib/studio-schedule'
import { quoteLines, readQuote, studioDeposit, ugx } from '@/lib/studio-quote'
import { normalizePhone } from '@/lib/phone'
import { scheduleAdminBookingEmail, scheduleAdminEnquiryEmail } from '@/lib/booking-notifications'
import { findTrainingPackage } from '@/lib/training'
import type { FeedbackState } from './feedback'

const subjects = ['Studio booking', 'Student project', 'Creative services', 'Studio visit'] as const

export async function submitEnquiry(_previous: FeedbackState, data: FormData): Promise<FeedbackState> {
  const id = data.get('submissionId')
  const name = String(data.get('name') ?? '').trim()
  const rawPhone = String(data.get('phone') ?? '').trim()
  const email = String(data.get('email') ?? '').trim()
  const notes = String(data.get('message') ?? '').trim()
  const subject = subjects.find((item) => item === data.get('subject'))
  const booking = data.get('kind') === 'booking'
  const event = data.get('kind') === 'event'
  const training = data.get('kind') === 'training'

  if (typeof id !== 'string' || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) {
    return { status: 'error', message: 'Refresh the page and try again.' }
  }
  const phone = normalizePhone(rawPhone)
  if (!name || name.length > 100 || !phone || email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { status: 'error', message: 'Enter your name, a valid phone number, and a valid email address.' }
  }
  if (notes.length > 1000 || (!booking && !event && !training && (!subject || !notes))) {
    return {
      status: 'error',
      message: training ? 'Enter learning goals of up to 1,000 characters.' : 'Choose a topic and enter a message of up to 1,000 characters.',
    }
  }

  const details = [
    training ? 'Training booking request' : booking ? 'Booking enquiry' : event ? 'Event package enquiry' : `Studio enquiry · ${subject}`,
    `Name: ${name.replace(/\s+/g, ' ')}`,
    `Phone: ${phone}`,
    `Email: ${email}`,
  ]

  if (booking) {
    const tier = String(data.get('tier') ?? '')
    const hours = String(data.get('hours') ?? '')
    const quote = readQuote({ tier, hours, extras: String(data.get('extras') ?? '') })
    const date = String(data.get('date') ?? '')
    const start = Number(data.get('start'))
    if (!quote.tier || tier !== quote.tier || Number(hours) !== quote.hours || (quote.tier === 'services' && !quote.extras.length) || !isBookableTime({ date, start, hours: quote.hours })) {
      return { status: 'error', message: 'Go back and choose a valid package, date, and time.' }
    }
    try {
      const catalog = await studioCatalog()
      const items = quoteLines(quote, catalog)
      const total = items.reduce((sum, item) => sum + item.amount, 0)
      if (data.get('quotedTotal') !== String(total)) {
        return { status: 'error', message: 'The studio price changed. Refresh the page to review the new quote.' }
      }
      const starts = new Date(date + 'T' + studioTime(start) + ':00+03:00')
      const { booking: request } = await bookingService.create({
        submission_id: id, artist_name: name, email, phone, notes, type: quote.tier, items,
        starts_at: starts, ends_at: new Date(starts.getTime() + quote.hours * 3600000),
        rate_per_hour: catalog.plans[quote.tier].hourly, duration_hours: quote.hours,
        total_amount: total, deposit_amount: Math.min(studioDeposit, total),
      })
      await scheduleAdminBookingEmail(request, { paymentState: 'Unpaid (booking request — no online payment yet)' })
      return { status: 'success', bookingCode: request.booking_code, message: 'Booking request received. Your booking code is ' + request.booking_code + '. We’ll call or WhatsApp you on ' + phone + ' to confirm availability.' }
    } catch {
      return { status: 'error', message: 'Could not save this booking. Check with the studio before submitting it again.' }
    }
  }

  if (event) {
    const items = readEventItems(data.get('eventItems'))
    if (!items.length) return { status: 'error', message: 'Choose at least one event item.' }

    details.push(
      ...items.map(({ title, price }) => `${title} · ${ugx(price)}`),
      `Estimated total: ${ugx(items.reduce((sum, { price }) => sum + price, 0))}`,
    )
  }

  if (training) {
    const trainingPackage = findTrainingPackage(data.get('trainingPackage'))
    if (!trainingPackage) return { status: 'error', message: 'Choose a training package.' }

    const date = String(data.get('trainingDate') ?? '')
    const time = String(data.get('trainingTime') ?? '')
    const timestamp = Date.parse(`${date}T${time}:00+03:00`)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)
      || !Number.isFinite(timestamp) || timestamp <= Date.now() || studioToday(timestamp) !== date) {
      return { status: 'error', message: 'Choose a valid future date and time in East Africa Time.' }
    }

    details.push(`Training package: ${trainingPackage.title}`, `Preferred time: ${date} · ${time} EAT`)
  }

  if (notes) details.push('', notes)
  const message = details.join('\n')
  if (message.length > 2000) {
    return { status: 'error', message: 'Shorten your project notes and try again.' }
  }

  try {
    await db.saveFeedback(id, message, email, name)
    await scheduleAdminEnquiryEmail({
      id,
      kind: training ? 'Training request' : event ? 'Event quote request' : 'Studio enquiry',
      name: name.replace(/\s+/g, ' '),
      email,
      phone,
      details: message,
    })
    return {
      status: 'success',
      message: training
        ? 'Your training request was sent. The studio will call or WhatsApp you on ' + phone + ' to confirm availability and fees.'
        : event
          ? 'Your event enquiry was sent. The studio will call or WhatsApp you on ' + phone + ' to confirm availability and pricing.'
          : 'Your enquiry was sent. The studio will call or WhatsApp you on ' + phone + '.',
    }
  } catch (error) {
    console.error('[submitEnquiry] Unable to save enquiry', error instanceof Error ? error.name : '')
    return { status: 'error', message: 'Your enquiry could not be sent. Please try again.' }
  }
}
