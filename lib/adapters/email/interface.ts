import type { Booking } from '@/lib/types'
import type { AdminBookingExtra, AdminEnquiry } from './resend'

export interface EmailAdapter {
  sendBookingReceived(booking: Booking): Promise<void>   // to artist
  sendBookingConfirmed(booking: Booking): Promise<void>  // to artist
  sendBookingCancelled(booking: Booking): Promise<void>  // to artist
  sendAdminNewBooking(booking: Booking, extra?: AdminBookingExtra): Promise<void>   // to studio admin
  sendAdminEnquiry(enquiry: AdminEnquiry): Promise<void> // to studio admin
}
