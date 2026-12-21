import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { getIronSession } from 'iron-session'
import { sessionOptions, type SessionData } from '@/lib/session'
import { sql } from '@/lib/adapters/db/local'
import { bookingService } from '@/lib/services/booking.service'

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getIronSession<SessionData>(await cookies(), sessionOptions)
  if (!session.isAdmin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const { status, adminNotes } = await req.json()

  if (!['confirmed','completed','cancelled','notes'].includes(status) ||
    (adminNotes !== undefined && (typeof adminNotes !== 'string' || adminNotes.length > 2000))) {
    return NextResponse.json({ error: 'Invalid booking update.' }, { status: 400 })
  }
  try {
    if (status === 'notes') {
      const rows = await sql`UPDATE bookings SET admin_notes = ${adminNotes ?? ''}, updated_at = now() WHERE id = ${id} RETURNING id`
      return NextResponse.json({ success: !!rows.length }, { status: rows.length ? 200 : 404 })
    }
    const booking = await bookingService[status === 'confirmed' ? 'confirm' : status === 'cancelled' ? 'cancel' : 'complete'](id, adminNotes)
    return NextResponse.json({ success: true, booking })
  } catch (err) {
    const conflict = (err as { code?: string }).code === '23P01'
    return NextResponse.json({ error: conflict ? 'Another session already reserves this time.' : 'Could not change the booking. Check its current status.' }, { status: 409 })
  }
}
