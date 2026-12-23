import { createHash, createHmac, timingSafeEqual } from 'node:crypto'
import { getSql } from '@/lib/adapters/db/client'
import { bookingWhatsAppConfig, normalizeWhatsAppNumber, scheduleBookingWhatsApp } from '@/lib/booking-whatsapp'
import { scheduleAdminBookingEmail } from '@/lib/booking-notifications'
import { normalizePhone } from '@/lib/phone'
import { isBookableTime, studioTime } from '@/lib/studio-schedule'
import { cancelPesapalCheckout, checkoutMinutes, createPesapalCheckout, PesapalCheckoutRejected, verifyPesapalPayment, type PesapalConfig, type PesapalEnvironment } from '@/lib/pesapal'
import { addons, studioDeposit, durationOptions, plans, quoteLines, type QuoteOptions } from '@/lib/studio-quote'

type PaymentState = 'pending' | 'paid' | 'review'
type Payment = {
  state: PaymentState
  amount: number
  items: ReturnType<typeof quoteLines>
  expired: boolean
  total_amount: number
  starts_at: string
  ends_at: string
  booking_status: string
  pesapal_environment: PesapalEnvironment | null
  pesapal_tracking_id: string | null
}

type CheckoutInput = {
  id: string
  quote: QuoteOptions
  date: string
  start: number
  deposit: boolean
  name: string
  email: string
  phone: string
  whatsappNumber?: string
}

export type StudioPaymentWindow = {
  url: string
  reference: string
  statusHref: string
  expiresAt: number
  cancelToken: string
}

type CheckoutResult = { paymentWindow: StudioPaymentWindow } | { url: string } | { error: string; changeTime?: boolean; retry?: boolean; statusHref?: string }

const idPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/

export function paymentBookingId(reference: string) {
  const id = reference.slice('202ONE-'.length)
  return reference.startsWith('202ONE-') && idPattern.test(id) ? id : null
}

function checkoutCancelToken(config: PesapalConfig, reference: string) {
  return createHmac('sha256', config.consumerSecret).update(`202one-cancel:${config.environment}:${reference}`).digest('hex')
}

async function failStudioCheckout(id: string, trackingId: string | null = null) {
  const sql = getSql()
  const [, failed] = await sql.transaction([
    sql`SELECT pg_advisory_xact_lock(hashtext('202one-studio-schedule'))`,
    sql`WITH failed AS (
      UPDATE studio_checkout_payments AS p SET
        hold_until = LEAST(p.hold_until, now()),
        pesapal_tracking_id = COALESCE(p.pesapal_tracking_id, ${trackingId}::uuid)
      FROM bookings AS b WHERE p.booking_id = ${id} AND b.id = p.booking_id
        AND p.state = 'pending' AND b.status = 'pending'
        AND (p.pesapal_tracking_id IS NULL OR p.pesapal_tracking_id = ${trackingId}::uuid)
      RETURNING p.booking_id
    )
    UPDATE bookings AS b SET status = 'failed', updated_at = now()
    FROM failed WHERE b.id = failed.booking_id RETURNING b.id`,
  ])
  return failed.length > 0
}

export async function startStudioPayment(config: PesapalConfig, input: CheckoutInput): Promise<CheckoutResult> {
  const { id, quote, date, start, deposit } = input ?? {}
  if (typeof id !== 'string' || !idPattern.test(id) || !quote || typeof quote.tier !== 'string'
    || !Object.hasOwn(plans, quote.tier) || !durationOptions.includes(quote.hours)
    || !Array.isArray(quote.extras) || quote.extras.length > Object.keys(addons).length
    || quote.extras.some((item) => typeof item !== 'string' || !Object.hasOwn(addons, item))
    || typeof date !== 'string' || typeof deposit !== 'boolean') {
    return { error: 'Review your package and booking details, then try again.' }
  }

  const name = typeof input.name === 'string' ? input.name.trim() : ''
  const email = typeof input.email === 'string' ? input.email.trim() : ''
  const phone = normalizePhone(input.phone)
  if (!name || name.length > 100 || !phone || email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: 'Enter your name, a valid phone number, and a valid email address.' }
  }

  const wantsWhatsApp = input.whatsappNumber !== undefined
  const whatsappNumber = wantsWhatsApp ? normalizeWhatsAppNumber(input.whatsappNumber) : null
  if (wantsWhatsApp && (config.environment !== 'live' || !bookingWhatsAppConfig())) {
    return { error: 'WhatsApp confirmations are currently unavailable. You can continue by unchecking the WhatsApp option.' }
  }
  if (wantsWhatsApp && !whatsappNumber) {
    return { error: 'Enter a valid WhatsApp number, including the country code for numbers outside Uganda.' }
  }

  if (!isBookableTime({ date, start, hours: quote.hours })) {
    return { error: 'Choose a future time within the studio’s booking hours.', changeTime: true }
  }

  const items = quoteLines({ ...quote, extras: [...new Set(quote.extras)].sort() })
  const total = items.reduce((sum, item) => sum + item.amount, 0)
  if (!total) return { error: 'Choose at least one service to continue.' }
  const depositAmount = Math.min(studioDeposit, total)
  const amount = deposit ? depositAmount : total
  const type = quote.tier === 'services' ? 'event' : quote.tier
  const startsAt = `${date}T${studioTime(start)}:00+03:00`
  const endsAt = `${date}T${studioTime(start + quote.hours)}:00+03:00`
  const checkoutDetails = [type, startsAt, endsAt, amount, items, name, email, phone]
  if (whatsappNumber) checkoutDetails.push(whatsappNumber)
  const hash = createHash('sha256').update(JSON.stringify(checkoutDetails)).digest('hex')
  const reference = `202ONE-${id}`
  const statusHref = `/book/payment?${new URLSearchParams({ tx_ref: reference })}`
  const cancelToken = checkoutCancelToken(config, reference)
  const sql = getSql()

  // Serialize holds and confirmations so overlapping requests see the latest committed schedule.
  const [, created] = await sql.transaction([
    sql`SELECT pg_advisory_xact_lock(hashtext('202one-studio-schedule'))`,
    sql`WITH reservation AS (
      INSERT INTO bookings (id, type, artist_name, email, phone, starts_at, ends_at, rate_per_hour, duration_hours, total_amount, deposit_amount, admin_notes)
      SELECT ${id}::uuid, ${type}::booking_type, ${name}, ${email}, ${phone}, ${startsAt}::timestamptz, ${endsAt}::timestamptz,
        ${plans[quote.tier].hourly}, ${quote.hours}, ${total}, ${depositAmount},
        ${config.environment === 'sandbox' ? 'Pesapal sandbox booking' : null}
      WHERE ${startsAt}::timestamptz > now() AND NOT EXISTS (
        SELECT 1 FROM bookings AS b
        LEFT JOIN studio_checkout_payments AS p ON p.booking_id = b.id
        WHERE b.starts_at < ${endsAt}::timestamptz AND b.ends_at > ${startsAt}::timestamptz
          AND (b.type = 'event') = (${type}::booking_type = 'event')
          AND (b.status IN ('confirmed', 'completed', 'blocked')
            OR (b.status = 'pending' AND (p.booking_id IS NULL OR (p.state = 'pending' AND p.hold_until > now()))))
      )
      ON CONFLICT (id) DO NOTHING
      RETURNING id
    )
    INSERT INTO studio_checkout_payments (booking_id, request_hash, amount, items, pesapal_environment, hold_until)
    SELECT id, ${hash}, ${amount}, ${JSON.stringify(items)}::jsonb,
      ${config.environment}, LEAST(${startsAt}::timestamptz, now() + (${checkoutMinutes}::integer * interval '1 minute'))
    FROM reservation RETURNING booking_id`,
    ...(whatsappNumber ? [sql`UPDATE studio_checkout_payments
      SET whatsapp_number = ${whatsappNumber}, whatsapp_opted_in_at = now(), whatsapp_state = 'pending'
      WHERE booking_id = ${id} AND request_hash = ${hash} AND whatsapp_opted_in_at IS NULL`] : []),
  ])

  if (!created.length) {
    const [existing] = await sql`SELECT p.request_hash, p.checkout_url, p.state, p.pesapal_environment,
      floor(extract(epoch from p.hold_until) * 1000)::double precision AS expires_at_ms,
      b.status AS booking_status, p.hold_until <= now() AS expired
      FROM studio_checkout_payments p JOIN bookings b ON b.id = p.booking_id WHERE p.booking_id = ${id}`
    if (!existing) return { error: 'That time is unavailable. Choose another slot.', changeTime: true }
    if (existing.request_hash !== hash || existing.pesapal_environment !== config.environment) {
      return { error: 'Start a new checkout for these booking details.', retry: true }
    }
    if (existing.state !== 'pending') return { url: statusHref }
    if (existing.expired || existing.booking_status !== 'pending') return { error: 'This checkout has expired. Choose a time to try again.', changeTime: true }
    if (existing.checkout_url) return {
      paymentWindow: { url: existing.checkout_url, reference, statusHref, expiresAt: existing.expires_at_ms, cancelToken },
    }
    return { error: 'The checkout link is still pending. Try again shortly or check the payment status.', statusHref }
  }

  await scheduleAdminBookingEmail({
    id,
    booking_code: `202ONE-${id}`,
    type,
    status: 'pending',
    artist_name: name,
    email,
    phone,
    notes: config.environment === 'sandbox' ? 'Pesapal sandbox booking' : null,
    starts_at: new Date(startsAt),
    ends_at: new Date(endsAt),
    rate_per_hour: plans[quote.tier].hourly,
    duration_hours: quote.hours,
    total_amount: total,
    deposit_amount: depositAmount,
    deposit_paid: false,
    full_paid: false,
    payment_ref: null,
    admin_notes: config.environment === 'sandbox' ? 'Pesapal sandbox booking' : null,
    items,
    created_at: new Date(),
    updated_at: new Date(),
  }, {
    whatsappOptIn: Boolean(whatsappNumber),
    paymentState: 'Pending (Pesapal checkout started, not paid yet)',
    checkoutReference: reference,
  })

  try {
    const checkout = await createPesapalCheckout(config, reference, amount, { name, email }, amount < total)
    const [saved] = await sql`UPDATE studio_checkout_payments AS p SET
      checkout_url = ${checkout.url}, pesapal_tracking_id = ${checkout.trackingId},
      hold_until = CASE WHEN p.state = 'pending' AND b.status = 'pending' AND p.hold_until > now()
        THEN LEAST(b.starts_at, now() + (${checkoutMinutes}::integer * interval '1 minute')) ELSE p.hold_until END
      FROM bookings AS b WHERE p.booking_id = ${id} AND b.id = p.booking_id
        AND (p.pesapal_tracking_id IS NULL OR p.pesapal_tracking_id = ${checkout.trackingId})
      RETURNING p.state, p.hold_until <= now() AS expired, b.status AS booking_status,
        floor(extract(epoch from p.hold_until) * 1000)::double precision AS expires_at_ms`
    if (!saved) throw new Error('Pesapal checkout details could not be saved')
    if (saved.state !== 'pending' || saved.booking_status !== 'pending' || saved.expired) return { url: statusHref }
    return { paymentWindow: { url: checkout.url, reference, statusHref, expiresAt: saved.expires_at_ms, cancelToken } }
  } catch (error) {
    if (error instanceof PesapalCheckoutRejected) {
      await failStudioCheckout(id)
      console.error(error.message)
      return { error: 'Could not open the payment window. Please try again.', retry: true }
    }
    console.error('Pesapal checkout response could not be confirmed')
    return { error: 'We could not confirm the checkout link. Check the payment status before trying another booking.', statusHref }
  }
}

export async function cancelStudioPayment(config: PesapalConfig, reference: string, cancelToken: string, reason: 'customer' | 'timeout') {
  const id = paymentBookingId(reference)
  if (!id || !/^[0-9a-f]{64}$/.test(cancelToken)
    || !timingSafeEqual(Buffer.from(cancelToken, 'hex'), Buffer.from(checkoutCancelToken(config, reference), 'hex'))) {
    return { status: 'unavailable' } as const
  }
  const sql = getSql()
  const [, claimed] = await sql.transaction([
    sql`SELECT pg_advisory_xact_lock(hashtext('202one-studio-schedule'))`,
    sql`WITH released AS (
      UPDATE studio_checkout_payments AS p SET hold_until = LEAST(p.hold_until, now())
      FROM bookings AS b WHERE p.booking_id = ${id} AND b.id = p.booking_id
        AND p.state = 'pending' AND b.status = 'pending'
        AND p.pesapal_environment = ${config.environment} AND p.pesapal_tracking_id IS NOT NULL
        AND (${reason === 'customer'} OR p.hold_until <= now())
      RETURNING p.booking_id, p.pesapal_tracking_id
    )
    UPDATE bookings AS b SET status = 'cancelled', updated_at = now()
    FROM released WHERE b.id = released.booking_id
    RETURNING released.pesapal_tracking_id`,
  ])

  if (!claimed.length) {
    const current = await readStudioPayment(id)
    if (!current || current.pesapal_environment !== config.environment) return { status: 'unavailable' } as const
    if (current.state !== 'pending' || current.booking_status !== 'pending') return { status: 'settled' } as const
    return { status: 'waiting' } as const
  }

  try {
    await cancelPesapalCheckout(config, claimed[0].pesapal_tracking_id)
    return { status: 'cancelled' } as const
  } catch {
    // Pesapal may have completed the payment while the cancellation was in progress.
    const current = await reconcileStudioPayment(config, reference).catch(() => null)
    if (current && current.state !== 'pending') return { status: 'settled' } as const
    await sql`UPDATE bookings SET admin_notes = concat_ws(E'\n', admin_notes,
      '202One released this checkout, but Pesapal did not confirm cancellation.')
      WHERE id = ${id} AND status = 'cancelled'`
    return { status: 'unconfirmed' } as const
  }
}

export async function readStudioPayment(id: string) {
  const sql = getSql()
  const [payment] = await sql`SELECT p.state, p.amount, p.items, p.hold_until <= now() AS expired,
    p.pesapal_environment, p.pesapal_tracking_id,
    b.total_amount, b.starts_at, b.ends_at, b.status AS booking_status
    FROM studio_checkout_payments p JOIN bookings b ON b.id = p.booking_id WHERE p.booking_id = ${id}`
  return (payment as Payment | undefined) ?? null
}

export async function reconcileStudioPayment(config: PesapalConfig, reference: string, notificationTrackingId?: string) {
  const id = paymentBookingId(reference)
  if (!id) return null
  const payment = await readStudioPayment(id)
  if (!payment || payment.pesapal_environment !== config.environment) return null
  if (payment.pesapal_tracking_id && notificationTrackingId && payment.pesapal_tracking_id !== notificationTrackingId) return null

  const trackingId = payment.pesapal_tracking_id ?? notificationTrackingId
  if (!trackingId || payment.state === 'review') return payment

  const outcome = await verifyPesapalPayment(config, trackingId, reference, payment.amount)
  if (!outcome) return null
  if (outcome === 'unpaid' || (payment.state === 'paid' && outcome !== 'reversed')) {
    if (config.environment === 'live' && payment.state === 'paid' && outcome === 'completed') scheduleBookingWhatsApp(id)
    return payment
  }
  if (outcome === 'failed') {
    if (await failStudioCheckout(id, trackingId)) {
      await cancelPesapalCheckout(config, trackingId).catch(() => {
        console.error('Pesapal did not confirm closing the failed checkout')
      })
    }
    return readStudioPayment(id)
  }

  const reviewNote = {
    completed: 'Pesapal payment arrived after the checkout hold ended or the booking status changed. Review before confirming.',
    mismatch: 'Pesapal payment amount or currency differs from the booking. Review before confirming.',
    reversed: 'Pesapal reported a payment reversal. Review this booking and its payment flags.',
  }[outcome]

  const sql = getSql()
  await sql.transaction([
    sql`SELECT pg_advisory_xact_lock(hashtext('202one-studio-schedule'))`,
    sql`WITH settled AS (
      UPDATE studio_checkout_payments AS p SET
        state = CASE WHEN ${outcome === 'completed'} AND p.hold_until > now() AND b.status = 'pending' THEN 'paid' ELSE 'review' END,
        pesapal_tracking_id = ${trackingId}, verified_at = now()
      FROM bookings AS b WHERE p.booking_id = ${id} AND b.id = p.booking_id
        AND (p.pesapal_tracking_id IS NULL OR p.pesapal_tracking_id = ${trackingId})
        AND (p.state = 'pending' OR (${outcome === 'reversed'} AND p.state = 'paid'))
      RETURNING p.booking_id, p.state, p.amount
    )
    UPDATE bookings AS b SET
      status = CASE WHEN settled.state = 'paid' THEN 'confirmed'::booking_status ELSE b.status END,
      deposit_paid = b.deposit_paid OR settled.state = 'paid',
      full_paid = b.full_paid OR (settled.state = 'paid' AND settled.amount = b.total_amount),
      payment_ref = ${reference}, updated_at = now(),
      admin_notes = CASE WHEN settled.state = 'review' THEN concat_ws(E'\n', b.admin_notes, ${reviewNote}::text) ELSE b.admin_notes END
    FROM settled WHERE b.id = settled.booking_id`,
  ])
  if (config.environment === 'live' && outcome === 'completed') scheduleBookingWhatsApp(id)
  return readStudioPayment(id)
}
