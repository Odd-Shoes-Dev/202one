import 'server-only'

import { after } from 'next/server'
import { headers } from 'next/headers'
import { email } from '@/lib/adapters/email'
import type { AdminBookingExtra, AdminEnquiry } from '@/lib/adapters/email/resend'
import type { Booking } from '@/lib/types'

async function siteUrlFromHeaders() {
  try {
    const requestHeaders = await headers()
    const host = requestHeaders.get('x-forwarded-host') || requestHeaders.get('host')
    const proto = requestHeaders.get('x-forwarded-proto') || 'http'
    if (host) return `${proto}://${host}`
  } catch {
    // Falls back to SITE_URL or the local origin in the email template.
  }
  return undefined
}

export async function scheduleAdminBookingEmail(booking: Booking, extra?: AdminBookingExtra) {
  const siteUrl = await siteUrlFromHeaders()
  after(async () => {
    try {
      await email.sendAdminNewBooking(booking, { ...extra, siteUrl })
    } catch (error) {
      console.error('[EMAIL] Could not send admin booking notification', error instanceof Error ? error.message : '')
    }
  })
}

export async function scheduleAdminEnquiryEmail(enquiry: Omit<AdminEnquiry, 'siteUrl'>) {
  const siteUrl = await siteUrlFromHeaders()
  after(async () => {
    try {
      await email.sendAdminEnquiry({ ...enquiry, siteUrl })
    } catch (error) {
      console.error('[EMAIL] Could not send admin enquiry notification', error instanceof Error ? error.message : '')
    }
  })
}
