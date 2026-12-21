import { sql } from './local'
import type { DbAdapter } from './interface'
import type {
  Booking, BookingInput, BookingFilter,
  PricingTier, PricingUpdate,
  Promotion, PromotionInput,
  Event, EventInput,
  StudioSession, StudioSessionInput, StudioFeedback,
} from '@/lib/types'

export const postgresDb: DbAdapter = {
  async saveFeedback(id: string, message: string, email?: string, name?: string): Promise<void> {
    await sql`
      INSERT INTO studio_feedback (id, message, reply_email, sender_name)
      VALUES (${id}, ${message}, ${email ?? null}, ${name ?? null})
      ON CONFLICT (id) DO NOTHING
    `
  },

  async listFeedback(): Promise<StudioFeedback[]> {
    const rows = await sql`
      SELECT id, message, created_at, reply_email, sender_name
      FROM studio_feedback
      ORDER BY created_at DESC, id DESC
    `
    return rows as StudioFeedback[]
  },

  // ── Bookings ───────────────────────────────────────────────────────────────

  async createBooking(data: BookingInput): Promise<Booking> {
    const rows = await sql`
      INSERT INTO bookings (
        submission_id, items, type, artist_name, email, phone, notes,
        starts_at, ends_at,
        rate_per_hour, duration_hours, total_amount, deposit_amount
      ) VALUES (
        ${data.submission_id ?? null}, ${JSON.stringify(data.items ?? [])}::jsonb,
        ${data.type}, ${data.artist_name}, ${data.email},
        ${data.phone ?? null}, ${data.notes ?? null},
        ${data.starts_at.toISOString()}, ${data.ends_at.toISOString()},
        ${data.rate_per_hour}, ${data.duration_hours}, ${data.total_amount},
        ${data.deposit_amount ?? 10000}
      )
      ON CONFLICT (submission_id) DO UPDATE SET submission_id = EXCLUDED.submission_id
      WHERE bookings.email = EXCLUDED.email AND bookings.artist_name = EXCLUDED.artist_name
        AND bookings.starts_at = EXCLUDED.starts_at AND bookings.ends_at = EXCLUDED.ends_at
        AND bookings.type = EXCLUDED.type AND bookings.items = EXCLUDED.items
        AND bookings.notes IS NOT DISTINCT FROM EXCLUDED.notes
      RETURNING *
    `
    if (!rows.length) throw new Error('Duplicate request')
    return rows[0] as Booking
  },

  async getBooking(id: string): Promise<Booking | null> {
    const rows = await sql`SELECT * FROM bookings WHERE id = ${id}`
    return (rows[0] as Booking) ?? null
  },

  async listBookings(filter?: BookingFilter): Promise<Booking[]> {
    const rows = await sql`
      SELECT * FROM bookings
      WHERE
        (${filter?.status ?? null}::text IS NULL OR status = ${filter?.status ?? null}::booking_status)
        AND (${filter?.type ?? null}::text IS NULL OR type = ${filter?.type ?? null}::booking_type)
        AND (${filter?.email ?? null}::text IS NULL OR email = ${filter?.email ?? null})
        AND (${filter?.from?.toISOString() ?? null}::text IS NULL OR starts_at >= ${filter?.from?.toISOString() ?? null})
        AND (${filter?.to?.toISOString() ?? null}::text IS NULL OR starts_at <= ${filter?.to?.toISOString() ?? null})
      ORDER BY starts_at DESC
    `
    return rows as Booking[]
  },

  async updateBookingStatus(id: string, status: Booking['status'], adminNotes?: string): Promise<Booking> {
    const rows = await sql`
      UPDATE bookings
      SET status = ${status}::booking_status,
          admin_notes = COALESCE(${adminNotes ?? null}, admin_notes),
          updated_at = NOW()
      WHERE id = ${id} AND (
        (status = 'pending' AND ${status}::text IN ('confirmed', 'cancelled')) OR
        (status = 'confirmed' AND ${status}::text IN ('completed', 'cancelled'))
      )
      RETURNING *
    `
    if (!rows.length) throw new Error('Booking status changed')
    return rows[0] as Booking
  },

  async updateBookingPayment(id: string, fields: { deposit_paid?: boolean; full_paid?: boolean; payment_ref?: string }): Promise<Booking> {
    const rows = await sql`
      UPDATE bookings
      SET deposit_paid = COALESCE(${fields.deposit_paid ?? null}, deposit_paid),
          full_paid    = COALESCE(${fields.full_paid ?? null}, full_paid),
          payment_ref  = COALESCE(${fields.payment_ref ?? null}, payment_ref),
          updated_at   = NOW()
      WHERE id = ${id} AND status IN ('pending', 'confirmed', 'completed') AND NOT full_paid
      RETURNING *
    `
    if (!rows.length) throw new Error('Booking payment changed')
    return rows[0] as Booking
  },

  // ── Pricing ────────────────────────────────────────────────────────────────

  async listPricing(): Promise<PricingTier[]> {
    const rows = await sql`SELECT * FROM pricing ORDER BY id`
    return rows as PricingTier[]
  },

  async updatePricing(tier: string, data: PricingUpdate): Promise<PricingTier> {
    const rows = await sql`
      UPDATE pricing
      SET rate        = COALESCE(${data.rate ?? null}, rate),
          note        = COALESCE(${data.note ?? null}, note),
          tagline     = COALESCE(${data.tagline ?? null}, tagline),
          description = COALESCE(${data.description ?? null}, description),
          cta_label   = COALESCE(${data.cta_label ?? null}, cta_label),
          is_featured = COALESCE(${data.is_featured ?? null}, is_featured),
          updated_at  = NOW()
      WHERE tier = ${tier}
      RETURNING *
    `
    return rows[0] as PricingTier
  },

  // ── Promotions ─────────────────────────────────────────────────────────────

  async listActivePromotions(): Promise<Promotion[]> {
    const rows = await sql`
      SELECT * FROM promotions
      WHERE is_active = TRUE
        AND starts_at <= NOW()
        AND (ends_at IS NULL OR ends_at >= NOW())
      ORDER BY created_at DESC
    `
    return rows as Promotion[]
  },

  async listAllPromotions(): Promise<Promotion[]> {
    const rows = await sql`SELECT * FROM promotions ORDER BY created_at DESC`
    return rows as Promotion[]
  },

  async createPromotion(data: PromotionInput): Promise<Promotion> {
    const rows = await sql`
      INSERT INTO promotions (
        name, description, discount_type, discount_value,
        applies_to, badge_label, starts_at, ends_at
      ) VALUES (
        ${data.name}, ${data.description ?? null},
        ${data.discount_type}::discount_type, ${data.discount_value},
        ${data.applies_to ?? null}, ${data.badge_label ?? null},
        ${data.starts_at?.toISOString() ?? new Date().toISOString()},
        ${data.ends_at?.toISOString() ?? null}
      )
      RETURNING *
    `
    return rows[0] as Promotion
  },

  async deactivatePromotion(id: number): Promise<void> {
    await sql`UPDATE promotions SET is_active = FALSE WHERE id = ${id}`
  },

  // ── Events ─────────────────────────────────────────────────────────────────

  async listVisibleEvents(): Promise<Event[]> {
    const rows = await sql`
      SELECT * FROM events
      WHERE is_visible = TRUE AND event_date >= NOW()
      ORDER BY event_date ASC
    `
    return rows as Event[]
  },

  async listAllEvents(): Promise<Event[]> {
    const rows = await sql`SELECT * FROM events ORDER BY event_date ASC`
    return rows as Event[]
  },

  async createEvent(data: EventInput): Promise<Event> {
    const rows = await sql`
      INSERT INTO events (name, description, event_date, is_free, rsvp_link, is_visible)
      VALUES (
        ${data.name}, ${data.description}, ${data.event_date.toISOString()},
        ${data.is_free ?? true}, ${data.rsvp_link ?? null}, ${data.is_visible ?? true}
      )
      RETURNING *
    `
    return rows[0] as Event
  },

  async updateEvent(id: number, data: Partial<EventInput>): Promise<Event> {
    const rows = await sql`
      UPDATE events
      SET name        = COALESCE(${data.name ?? null}, name),
          description = COALESCE(${data.description ?? null}, description),
          event_date  = COALESCE(${data.event_date?.toISOString() ?? null}, event_date),
          is_free     = COALESCE(${data.is_free ?? null}, is_free),
          rsvp_link   = COALESCE(${data.rsvp_link ?? null}, rsvp_link),
          is_visible  = COALESCE(${data.is_visible ?? null}, is_visible),
          updated_at  = NOW()
      WHERE id = ${id}
      RETURNING *
    `
    return rows[0] as Event
  },

  async deleteEvent(id: number): Promise<void> {
    await sql`DELETE FROM events WHERE id = ${id}`
  },

  // ── Studio Sessions ────────────────────────────────────────────────────────

  async getFeaturedSession(): Promise<StudioSession | null> {
    const rows = await sql`
      SELECT * FROM studio_sessions
      WHERE is_featured = TRUE AND is_visible = TRUE
      LIMIT 1
    `
    return (rows[0] as StudioSession) ?? null
  },

  async listAllSessions(): Promise<StudioSession[]> {
    const rows = await sql`SELECT * FROM studio_sessions ORDER BY created_at DESC`
    return rows as StudioSession[]
  },

  async createSession(data: StudioSessionInput): Promise<StudioSession> {
    const rows = await sql`
      INSERT INTO studio_sessions (title, artist_name, description, video_url, recorded_at, is_featured, is_visible)
      VALUES (
        ${data.title}, ${data.artist_name}, ${data.description},
        ${data.video_url ?? null}, ${data.recorded_at?.toISOString() ?? null},
        ${data.is_featured ?? false}, ${data.is_visible ?? true}
      )
      RETURNING *
    `
    return rows[0] as StudioSession
  },

  async setFeaturedSession(id: number): Promise<void> {
    await sql`UPDATE studio_sessions SET is_featured = (id = ${id}) WHERE EXISTS (SELECT 1 FROM studio_sessions WHERE id = ${id})`
  },

  async updateSession(id: number, data: Partial<StudioSessionInput>): Promise<StudioSession> {
    const rows = await sql`
      UPDATE studio_sessions
      SET title       = COALESCE(${data.title ?? null}, title),
          artist_name = COALESCE(${data.artist_name ?? null}, artist_name),
          description = COALESCE(${data.description ?? null}, description),
          video_url   = COALESCE(${data.video_url ?? null}, video_url),
          recorded_at = COALESCE(${data.recorded_at?.toISOString() ?? null}, recorded_at),
          is_featured = COALESCE(${data.is_featured ?? null}, is_featured),
          is_visible  = COALESCE(${data.is_visible ?? null}, is_visible),
          updated_at  = NOW()
      WHERE id = ${id}
      RETURNING *
    `
    return rows[0] as StudioSession
  },
}
