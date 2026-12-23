import { mockEmail } from './mock'
import { resendEmail, resendEmailConfig } from './resend'
import type { EmailAdapter } from './interface'

function provider(): EmailAdapter {
  return resendEmailConfig() ? resendEmail : mockEmail
}

// Uses Resend when RESEND_API_KEY is set; falls back to the console mock otherwise.
export const email: EmailAdapter = {
  sendBookingReceived: (booking) => provider().sendBookingReceived(booking),
  sendBookingConfirmed: (booking) => provider().sendBookingConfirmed(booking),
  sendBookingCancelled: (booking) => provider().sendBookingCancelled(booking),
  sendAdminNewBooking: (booking, extra) => provider().sendAdminNewBooking(booking, extra),
  sendAdminEnquiry: (enquiry) => provider().sendAdminEnquiry(enquiry),
}
