import { db } from '@/lib/adapters/db'
import type { Booking, BookingInput, BookingFilter } from '@/lib/types'

export const bookingService = {

  async create(data: BookingInput) {
    return { booking: await db.createBooking(data) }
  },

  async confirm(id: string, adminNotes?: string) {
    return db.updateBookingStatus(id, 'confirmed', adminNotes)
  },

  async cancel(id: string, adminNotes?: string) {
    return db.updateBookingStatus(id, 'cancelled', adminNotes)
  },

  async markDepositPaid(id: string, paymentRef: string): Promise<Booking> {
    return db.updateBookingPayment(id, {
      deposit_paid: true,
      payment_ref: paymentRef,
    })
  },

  async markFullyPaid(id: string): Promise<Booking> {
    return db.updateBookingPayment(id, { full_paid: true, deposit_paid: true, payment_ref: 'manual' })
  },

  async complete(id: string, adminNotes?: string): Promise<Booking> {
    return db.updateBookingStatus(id, 'completed', adminNotes)
  },

  async get(id: string): Promise<Booking | null> {
    return db.getBooking(id)
  },

  async list(filter?: BookingFilter): Promise<Booking[]> {
    return db.listBookings(filter)
  },

  // Returns pricing for a given tier, including any active promotions applied
  async calculateTotal(tier: string, durationHours: number): Promise<{
    rate: number
    duration: number
    subtotal: number
    discount: number
    total: number
    deposit: number
    promoApplied: string | null
  }> {
    const [pricingList, activePromos] = await Promise.all([
      db.listPricing(),
      db.listActivePromotions(),
    ])

    const pricing = pricingList.find(p => p.tier === tier)
    if (!pricing) throw new Error(`Unknown pricing tier: ${tier}`)

    const subtotal = pricing.rate * durationHours

    // Find the best applicable promotion
    const promo = activePromos.find(p =>
      p.applies_to === null || p.applies_to.includes(tier)
    ) ?? null

    let discount = 0
    if (promo) {
      discount = promo.discount_type === 'percentage'
        ? Math.round(subtotal * promo.discount_value / 100)
        : promo.discount_value
    }

    const total = Math.max(0, subtotal - discount)

    return {
      rate: pricing.rate,
      duration: durationHours,
      subtotal,
      discount,
      total,
      deposit: 10000,
      promoApplied: promo?.name ?? null,
    }
  },
}
