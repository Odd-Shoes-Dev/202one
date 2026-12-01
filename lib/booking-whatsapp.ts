import 'server-only'

import { after } from 'next/server'
import { getSql } from '@/lib/adapters/db/client'
import { ugx, type quoteLines } from '@/lib/studio-quote'

export function bookingWhatsAppConfig() {
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim()
  const token = process.env.WHATSAPP_ACCESS_TOKEN?.trim()
  const template = process.env.WHATSAPP_BOOKING_TEMPLATE?.trim()
  const language = process.env.WHATSAPP_TEMPLATE_LANGUAGE?.trim() || 'en_US'
  const version = process.env.WHATSAPP_GRAPH_API_VERSION?.trim() || 'v27.0'
  if (!phoneId || !/^\d+$/.test(phoneId) || !token || !template || !/^[a-z0-9_]+$/.test(template)
    || !/^v\d+\.\d+$/.test(version)) return null
  return { phoneId, token, template, language, version }
}

export function normalizeWhatsAppNumber(input: unknown) {
  if (typeof input !== 'string' || input.length > 40 || !/^[+\d\s()-]+$/.test(input)) return null
  let number = input.replace(/[\s()-]/g, '')
  if (/^0[1-9]\d{8}$/.test(number)) number = `+256${number.slice(1)}`
  if (/^256[1-9]\d{8}$/.test(number)) number = `+${number}`
  return /^\+[1-9]\d{7,14}$/.test(number) ? number : null
}

const bookingDate = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'Africa/Kampala' })
const bookingTime = new Intl.DateTimeFormat('en-GB', { timeStyle: 'short', timeZone: 'Africa/Kampala' })

type Confirmation = {
  whatsapp_number: string
  artist_name: string
  starts_at: string
  ends_at: string
  total_amount: number
  amount: number
  items: ReturnType<typeof quoteLines>
}

async function sendConfirmation(id: string, config: NonNullable<ReturnType<typeof bookingWhatsAppConfig>>) {
  const sql = getSql()
  const [claim] = await sql`UPDATE studio_checkout_payments AS p
    SET whatsapp_state = 'sending', whatsapp_attempted_at = now()
    FROM bookings AS b
    WHERE p.booking_id = ${id} AND b.id = p.booking_id
      AND p.pesapal_environment = 'live' AND p.state = 'paid' AND b.status = 'confirmed'
      AND b.starts_at > now() AND p.whatsapp_state = 'pending'
      AND p.whatsapp_number IS NOT NULL AND p.whatsapp_opted_in_at IS NOT NULL
    RETURNING p.whatsapp_number, b.artist_name, b.starts_at, b.ends_at, b.total_amount, p.amount, p.items`
  if (!claim) return

  const booking = claim as Confirmation
  const start = new Date(booking.starts_at)
  const end = new Date(booking.ends_at)
  const [first, ...extras] = booking.items
  const service = first ? `${first.title}${extras.length ? ` + ${extras.length} more` : ''}` : 'your studio session'
  const parameters = [
    booking.artist_name.trim().replace(/\s+/g, ' '),
    service,
    `${bookingDate.format(start)}, ${bookingTime.format(start)}–${bookingTime.format(end)}`,
    `202ONE-${id}`,
    ugx(booking.amount),
    ugx(Math.max(0, booking.total_amount - booking.amount)),
  ]
  let state = 'unknown'
  let messageId: string | null = null
  let errorCode: number | null = null

  try {
    const response = await fetch(`https://graph.facebook.com/${config.version}/${config.phoneId}/messages`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${config.token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: booking.whatsapp_number.slice(1),
        type: 'template',
        template: {
          name: config.template,
          language: { code: config.language },
          components: [{ type: 'body', parameters: parameters.map((text) => ({ type: 'text', text })) }],
        },
      }),
      signal: AbortSignal.timeout(6500),
    })
    const result = await response.json().catch(() => null)
    const providerId = result?.messages?.[0]?.id
    if (response.ok && typeof providerId === 'string' && providerId) {
      state = 'accepted'
      messageId = providerId
    } else if (response.status >= 400 && response.status < 500) {
      state = 'failed'
      errorCode = Number.isInteger(result?.error?.code) ? result.error.code : response.status
    }
  } catch {
    // A timeout may follow provider acceptance. Do not automatically send the same message again.
  }

  await sql`UPDATE studio_checkout_payments
    SET whatsapp_state = ${state}, whatsapp_message_id = ${messageId}, whatsapp_error_code = ${errorCode}
    WHERE booking_id = ${id} AND whatsapp_state = 'sending'`
}

export function scheduleBookingWhatsApp(id: string) {
  const config = bookingWhatsAppConfig()
  if (!config) return
  after(async () => {
    try {
      await sendConfirmation(id, config)
    } catch {
      console.error('Could not finish the studio booking WhatsApp notification')
    }
  })
}
