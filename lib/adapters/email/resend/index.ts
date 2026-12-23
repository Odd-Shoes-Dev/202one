import 'server-only'

import { Resend } from 'resend'
import { balance, billable, studioDate, studioHours } from '@/lib/booking-summary'
import { whatsAppUrl } from '@/lib/phone'
import { ugx } from '@/lib/studio-quote'
import type { Booking } from '@/lib/types'
import type { EmailAdapter } from '../interface'

export const STUDIO_ADMIN_EMAIL = 'info@blueoxkampus.com'

export type AdminBookingExtra = {
  siteUrl?: string
  whatsappOptIn?: boolean
  paymentState?: string
  checkoutReference?: string
}

export type AdminEnquiry = {
  id: string
  kind: string
  name: string
  email: string
  phone: string
  details: string
  siteUrl?: string
}

export function resendEmailConfig() {
  const apiKey = process.env.RESEND_API_KEY?.trim()
  if (!apiKey) return null
  return {
    apiKey,
    from: process.env.EMAIL_FROM?.trim() || `202One Studio <${STUDIO_ADMIN_EMAIL}>`,
    to: process.env.STUDIO_EMAIL?.trim() || STUDIO_ADMIN_EMAIL,
    siteUrl: (process.env.SITE_URL?.trim() || 'http://127.0.0.1:3000').replace(/\/$/, ''),
  }
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[char]!))
}

function detailRow(label: string, value: string, link?: string) {
  const content = link
    ? `<a href="${escapeHtml(link)}" style="color:#a63806">${escapeHtml(value)}</a>`
    : escapeHtml(value)
  return `<tr><td style="padding:6px 12px 6px 0;color:#64656d;vertical-align:top;white-space:nowrap">${escapeHtml(label)}</td><td style="padding:6px 0;color:#0c0d13">${content}</td></tr>`
}

function buildAdminEnquiryEmail(enquiry: AdminEnquiry) {
  const siteUrl = (enquiry.siteUrl || process.env.SITE_URL?.trim() || 'http://127.0.0.1:3000').replace(/\/$/, '')
  const inboxUrl = `${siteUrl}/admin/feedback#${enquiry.id}`
  const loginUrl = `${siteUrl}/admin/login`
  const whatsapp = whatsAppUrl(enquiry.phone)
  const lines = enquiry.details.split('\n').filter(Boolean)

  const text = [
    `NEW ${enquiry.kind.toUpperCase()} — 202One Studio`,
    '',
    'A new enquiry was received. Log in to the admin dashboard to view and reply:',
    inboxUrl,
    'Admin login: ' + loginUrl,
    'Replying to this email does not change anything in the dashboard.',
    '',
    '— Contact details —',
    'Name: ' + enquiry.name,
    'Phone / WhatsApp: ' + enquiry.phone,
    'WhatsApp chat: ' + whatsapp,
    'Email: ' + enquiry.email,
    '',
    '— Details —',
    ...lines,
    '',
    '202One Studio · Mbarara, Uganda · ' + STUDIO_ADMIN_EMAIL,
  ].join('\n')

  const html = `<!doctype html><html><body style="margin:0;padding:24px;background:#f7f6f3;font-family:Arial,Helvetica,sans-serif;color:#0c0d13">
  <div style="max-width:620px;margin:0 auto;background:#fff;border:1px solid #deddd9">
    <div style="padding:22px 28px;background:#0c0d13;color:#fff">
      <div style="font-size:22px;font-weight:700;letter-spacing:-.04em">202<span style="color:#ff7133">One</span> Studio</div>
      <div style="margin-top:8px;font-size:15px">New ${escapeHtml(enquiry.kind.toLowerCase())}</div>
    </div>
    <div style="padding:24px 28px">
      <p style="margin:0 0 14px;font-size:15px">A new ${escapeHtml(enquiry.kind.toLowerCase())} was received.</p>
      <p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:#393a43">Log in to the admin dashboard to view this message and follow up. Replying to this email does not change anything in the dashboard.</p>
      <p style="margin:0 0 24px">
        <a href="${escapeHtml(inboxUrl)}" style="display:inline-block;padding:12px 20px;background:#ff7133;color:#fff;text-decoration:none;font-weight:700;font-size:14px">Open in admin inbox</a>
        <a href="${escapeHtml(loginUrl)}" style="display:inline-block;margin-left:10px;padding:12px 16px;color:#a63806;text-decoration:underline;font-weight:700;font-size:14px">Admin login</a>
      </p>
      <h2 style="margin:0 0 8px;font-size:14px;text-transform:uppercase;letter-spacing:.06em;color:#64656d">Contact details</h2>
      <table style="width:100%;border-collapse:collapse;font-size:14px;margin-bottom:20px">
        ${detailRow('Name', enquiry.name)}
        ${detailRow('Phone', enquiry.phone, `tel:${enquiry.phone}`)}
        ${detailRow('WhatsApp', 'Open WhatsApp chat', whatsapp)}
        ${detailRow('Email', enquiry.email, `mailto:${enquiry.email}`)}
      </table>
      <h2 style="margin:0 0 8px;font-size:14px;text-transform:uppercase;letter-spacing:.06em;color:#64656d">Details</h2>
      <pre style="margin:0;font-size:14px;line-height:1.6;white-space:pre-wrap;font-family:Arial,Helvetica,sans-serif">${escapeHtml(enquiry.details)}</pre>
    </div>
    <div style="padding:16px 28px;border-top:1px solid #deddd9;font-size:12px;color:#64656d">202One Studio · Mbarara, Uganda · ${STUDIO_ADMIN_EMAIL}</div>
  </div></body></html>`

  return { subject: `New ${enquiry.kind.toLowerCase()} · ${enquiry.name}`, html, text }
}

function buildAdminBookingEmail(booking: Booking, extra: AdminBookingExtra) {
  const siteUrl = extra.siteUrl || (process.env.SITE_URL?.trim() || 'http://127.0.0.1:3000').replace(/\/$/, '')
  const bookingUrl = `${siteUrl}/admin/bookings/${booking.id}`
  const loginUrl = `${siteUrl}/admin/login`
  const when = studioDate(booking.starts_at, 'full') + ' · ' + studioHours(booking) + ' EAT'
  const phone = booking.phone?.trim() || null
  const whatsapp = phone ? whatsAppUrl(phone) : null
  const paymentStatus = booking.full_paid ? 'Fully paid'
    : booking.deposit_paid ? 'Deposit paid'
      : extra.paymentState || 'Unpaid'

  const textLines = [
    'NEW BOOKING REQUEST — 202One Studio',
    '',
    'A new booking was created. To confirm, decline, or change the status of this booking,',
    'log in to the admin dashboard and open the booking:',
    bookingUrl,
    'Admin login: ' + loginUrl,
    'Replying to this email does not change the booking status.',
    '',
    '— Client details —',
    'Name: ' + booking.artist_name,
    'Phone / WhatsApp: ' + (phone || 'Not provided'),
    ...(whatsapp ? ['WhatsApp chat: ' + whatsapp] : []),
    ...(extra.whatsappOptIn ? ['WhatsApp confirmation: opted in'] : []),
    'Email: ' + booking.email,
    '',
    '— Booking details —',
    'Booking code: ' + booking.booking_code,
    'Status: ' + booking.status,
    'Service: ' + booking.type,
    'Date & time: ' + when,
    'Duration: ' + Number(booking.duration_hours) + ' h',
    ...(booking.items.length ? ['Items:', ...booking.items.map((item) => `  - ${item.title}: ${ugx(item.amount)}`)] : []),
    'Total: ' + ugx(booking.total_amount),
    'Deposit: ' + ugx(booking.deposit_amount),
    'Payment status: ' + paymentStatus,
    ...(billable(booking) ? ['Outstanding balance: ' + ugx(balance(booking))] : []),
    ...(booking.payment_ref ? ['Payment reference: ' + booking.payment_ref] : []),
    ...(extra.checkoutReference ? ['Checkout reference: ' + extra.checkoutReference] : []),
    ...(booking.notes ? ['', 'Client notes:', booking.notes] : []),
    ...(booking.admin_notes ? ['', 'Admin notes:', booking.admin_notes] : []),
    '',
    'Requested: ' + studioDate(booking.created_at) + ' EAT',
    '',
    '202One Studio · Mbarara, Uganda · ' + STUDIO_ADMIN_EMAIL,
  ]

  const html = `<!doctype html><html><body style="margin:0;padding:24px;background:#f7f6f3;font-family:Arial,Helvetica,sans-serif;color:#0c0d13">
  <div style="max-width:620px;margin:0 auto;background:#fff;border:1px solid #deddd9">
    <div style="padding:22px 28px;background:#0c0d13;color:#fff">
      <div style="font-size:22px;font-weight:700;letter-spacing:-.04em">202<span style="color:#ff7133">One</span> Studio</div>
      <div style="margin-top:8px;font-size:15px">New booking request · ${escapeHtml(booking.booking_code)}</div>
    </div>
    <div style="padding:24px 28px">
      <p style="margin:0 0 14px;font-size:15px">A new booking was made. <strong>Status: ${escapeHtml(booking.status)}</strong></p>
      <p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:#393a43">To confirm, decline, or change the status of this booking, log in to the admin dashboard and open this booking. Replying to this email does not change the booking status.</p>
      <p style="margin:0 0 24px">
        <a href="${escapeHtml(bookingUrl)}" style="display:inline-block;padding:12px 20px;background:#ff7133;color:#fff;text-decoration:none;font-weight:700;font-size:14px">Open booking in admin</a>
        <a href="${escapeHtml(loginUrl)}" style="display:inline-block;margin-left:10px;padding:12px 16px;color:#a63806;text-decoration:underline;font-weight:700;font-size:14px">Admin login</a>
      </p>
      <h2 style="margin:0 0 8px;font-size:14px;text-transform:uppercase;letter-spacing:.06em;color:#64656d">Client details</h2>
      <table style="width:100%;border-collapse:collapse;font-size:14px;margin-bottom:20px">
        ${detailRow('Name', booking.artist_name)}
        ${phone ? detailRow('Phone', phone, `tel:${phone}`) : ''}
        ${whatsapp ? detailRow('WhatsApp', 'Open WhatsApp chat', whatsapp) : ''}
        ${extra.whatsappOptIn ? detailRow('WhatsApp confirmation', 'Opted in') : ''}
        ${detailRow('Email', booking.email, `mailto:${booking.email}`)}
      </table>
      <h2 style="margin:0 0 8px;font-size:14px;text-transform:uppercase;letter-spacing:.06em;color:#64656d">Booking details</h2>
      <table style="width:100%;border-collapse:collapse;font-size:14px">
        ${detailRow('Booking code', booking.booking_code)}
        ${detailRow('Status', booking.status)}
        ${detailRow('Service', booking.type)}
        ${detailRow('Date & time', when)}
        ${detailRow('Duration', Number(booking.duration_hours) + ' h')}
        ${booking.items.map((item) => detailRow(item.title, ugx(item.amount))).join('')}
        ${detailRow('Total', ugx(booking.total_amount))}
        ${detailRow('Deposit', ugx(booking.deposit_amount))}
        ${detailRow('Payment status', paymentStatus)}
        ${billable(booking) ? detailRow('Outstanding balance', ugx(balance(booking))) : ''}
        ${booking.payment_ref ? detailRow('Payment reference', booking.payment_ref) : ''}
        ${extra.checkoutReference ? detailRow('Checkout reference', extra.checkoutReference) : ''}
        ${detailRow('Requested', studioDate(booking.created_at) + ' EAT')}
      </table>
      ${booking.notes ? `<h2 style="margin:20px 0 8px;font-size:14px;text-transform:uppercase;letter-spacing:.06em;color:#64656d">Client notes</h2><p style="margin:0;font-size:14px;white-space:pre-wrap">${escapeHtml(booking.notes)}</p>` : ''}
      ${booking.admin_notes ? `<h2 style="margin:20px 0 8px;font-size:14px;text-transform:uppercase;letter-spacing:.06em;color:#64656d">Admin notes</h2><p style="margin:0;font-size:14px;white-space:pre-wrap">${escapeHtml(booking.admin_notes)}</p>` : ''}
    </div>
    <div style="padding:16px 28px;border-top:1px solid #deddd9;font-size:12px;color:#64656d">202One Studio · Mbarara, Uganda · ${STUDIO_ADMIN_EMAIL}</div>
  </div></body></html>`

  return { subject: `New booking · ${booking.booking_code} · ${booking.artist_name}`, html, text: textLines.join('\n') }
}

async function send(config: NonNullable<ReturnType<typeof resendEmailConfig>>, payload: {
  to: string
  subject: string
  html: string
  text: string
  replyTo?: string
}) {
  const resend = new Resend(config.apiKey)
  const { error } = await resend.emails.send({ from: config.from, ...payload })
  if (error) throw new Error(error.message)
}

export const resendEmail: EmailAdapter = {
  async sendAdminNewBooking(booking: Booking, extra?: AdminBookingExtra) {
    const config = resendEmailConfig()
    if (!config) {
      console.warn('[EMAIL] RESEND_API_KEY is not set; admin booking notification was not sent')
      return
    }
    const content = buildAdminBookingEmail(booking, extra || {})
    await send(config, {
      to: config.to,
      replyTo: booking.email,
      ...content,
    })
  },

  async sendAdminEnquiry(enquiry: AdminEnquiry) {
    const config = resendEmailConfig()
    if (!config) {
      console.warn('[EMAIL] RESEND_API_KEY is not set; admin enquiry notification was not sent')
      return
    }
    const content = buildAdminEnquiryEmail(enquiry)
    await send(config, {
      to: config.to,
      replyTo: enquiry.email,
      ...content,
    })
  },

  async sendBookingReceived(booking: Booking) {
    const config = resendEmailConfig()
    if (!config) return
    await send(config, {
      to: booking.email,
      subject: `Booking request received · ${booking.booking_code}`,
      text: `Hi ${booking.artist_name},\n\nWe received your booking request (${booking.booking_code}) for ${studioDate(booking.starts_at, 'full')} at ${studioHours(booking)} EAT. We will call or WhatsApp you to confirm availability.\n\n202One Studio`,
      html: `<p>Hi ${escapeHtml(booking.artist_name)},</p><p>We received your booking request (${escapeHtml(booking.booking_code)}) for ${escapeHtml(studioDate(booking.starts_at, 'full') + ' · ' + studioHours(booking))} EAT. We will call or WhatsApp you to confirm availability.</p><p>202One Studio</p>`,
    })
  },

  async sendBookingConfirmed(booking: Booking) {
    const config = resendEmailConfig()
    if (!config) return
    await send(config, {
      to: booking.email,
      subject: `Booking confirmed · ${booking.booking_code}`,
      text: `Hi ${booking.artist_name},\n\nYour booking ${booking.booking_code} is confirmed for ${studioDate(booking.starts_at, 'full')} at ${studioHours(booking)} EAT.\n\n202One Studio`,
      html: `<p>Hi ${escapeHtml(booking.artist_name)},</p><p>Your booking ${escapeHtml(booking.booking_code)} is confirmed for ${escapeHtml(studioDate(booking.starts_at, 'full') + ' · ' + studioHours(booking))} EAT.</p><p>202One Studio</p>`,
    })
  },

  async sendBookingCancelled(booking: Booking) {
    const config = resendEmailConfig()
    if (!config) return
    await send(config, {
      to: booking.email,
      subject: `Booking cancelled · ${booking.booking_code}`,
      text: `Hi ${booking.artist_name},\n\nYour booking ${booking.booking_code} has been cancelled.\n\n202One Studio`,
      html: `<p>Hi ${escapeHtml(booking.artist_name)},</p><p>Your booking ${escapeHtml(booking.booking_code)} has been cancelled.</p><p>202One Studio</p>`,
    })
  },
}
