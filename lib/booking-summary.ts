import type { Booking } from './types'

export function studioDate(date: Date, size: 'medium' | 'full' | 'short' = 'medium') {
  return new Date(date).toLocaleDateString('en-GB', { timeZone: 'Africa/Kampala', dateStyle: size })
}

export function studioHours(booking: Booking) {
  const time = (date: Date) => new Date(date).toLocaleTimeString('en-GB', { timeZone: 'Africa/Kampala', timeStyle: 'short' })
  return time(booking.starts_at) + ' – ' + time(booking.ends_at)
}

export function balance(booking: Booking) {
  return booking.full_paid ? 0 : Math.max(0, booking.total_amount - (booking.deposit_paid ? booking.deposit_amount : 0))
}

export function billable(booking: Booking) {
  return ['pending', 'confirmed', 'completed'].includes(booking.status)
}
