import 'server-only'

import { after } from 'next/server'
import { headers } from 'next/headers'
import { email } from '@/lib/adapters/email'
import type { AdminBookingExtra } from '@/lib/adapters/email/resend'
import type { Booking } from '@/lib/types'

export async function scheduleAdminBookingEmail(booking: Booking, extra?: AdminBookingExtra) {
  let siteUrl: string | undefined
  try {
    const requestHeaders = await headers()
    const host = requestHeaders.get('x-forwarded-host') || requestHeaders.get('host')
    const proto = requestHeaders.get('x-forwarded-proto') || 'http'
    if (host) siteUrl = `${proto}://${host}`
  } catch {
    // Falls back to SITE_URL or the local origin in the email template.
  }

  after(async () => {
    try {
      await email.sendAdminNewBooking(booking, { ...extra, siteUrl })
    } catch (error) {
      console.error('[EMAIL] Could not send admin booking notification', error instanceof Error ? error.message : '')
    }
  })
}
