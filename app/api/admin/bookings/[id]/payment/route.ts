import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { getIronSession } from 'iron-session'
import { sessionOptions, type SessionData } from '@/lib/session'
import { bookingService } from '@/lib/services/booking.service'

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getIronSession<SessionData>(await cookies(), sessionOptions)
  if (!session.isAdmin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const { field } = await req.json()

  if (!['deposit', 'full'].includes(field)) return NextResponse.json({ error: 'Invalid payment.' }, { status: 400 })
  try {
    const booking = field === 'deposit'
      ? await bookingService.markDepositPaid(id, 'manual')
      : await bookingService.markFullyPaid(id)
    return NextResponse.json({ success: true, booking })
  } catch {
    return NextResponse.json({ error: 'Could not record payment. Check the booking status.' }, { status: 409 })
  }
}
