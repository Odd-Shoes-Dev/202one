import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { getIronSession } from 'iron-session'
import { sessionOptions, type SessionData } from '@/lib/session'
import { db } from '@/lib/adapters/db'

export async function POST(req: NextRequest) {
  const session = await getIronSession<SessionData>(await cookies(), sessionOptions)
  if (!session.isAdmin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const data = await req.json()
  if (data.ends_at) data.ends_at = new Date(data.ends_at + 'T23:59:59.999+03:00')
  if (!Number.isInteger(data.discount_value) || data.discount_value < 1
    || !['percentage','fixed'].includes(data.discount_type)
    || data.discount_value > (data.discount_type === 'percentage' ? 100 : 2000000000)
    || (data.ends_at && !(data.ends_at.getTime() > Date.now()))) {
    return NextResponse.json({ error: 'Invalid discount or expiry.' }, { status: 400 })
  }
  const promo = await db.createPromotion(data)
  return NextResponse.json({ success: true, promo })
}
