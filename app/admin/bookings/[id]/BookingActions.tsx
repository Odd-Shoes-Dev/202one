'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import type { Booking } from '@/lib/types'
import { balance, billable } from '@/lib/booking-summary'
import s from '../../admin.module.css'

export default function BookingActions({ booking: b }: { booking: Booking }) {
  const [notes, setNotes] = useState(b.admin_notes ?? '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()
  async function change(action: string) {
    const payment = action === 'deposit' || action === 'full'
    if (payment && !confirm('Record this ' + action + ' payment as received?')) return
    if (action === 'cancelled' && !confirm('Cancel this booking?')) return
    setBusy(true)
    setError('')
    try {
      const response = await fetch('/api/admin/bookings/' + b.id + (payment ? '/payment' : '/status'), {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payment ? { field: action } : { status: action, adminNotes: notes }),
      })
      if (!response.ok) setError((await response.json()).error)
      router.refresh()
    } catch {
      setError('Could not save changes. Please refresh and check this booking.')
    } finally { setBusy(false) }
  }
  const button = (action: string, title: string) => <button className={action === 'confirmed' ? s.primary : s.button}
    disabled={busy} onClick={() => change(action)}>{title}</button>
  return <div className={s.form}>
    <label>Internal notes<textarea rows={3} value={notes} onChange={e => setNotes(e.target.value)} maxLength={2000} /></label>
    <div className={s.actions}>
      {notes !== (b.admin_notes ?? '') && button('notes', 'Save notes')}
      {b.status === 'pending' && button('confirmed', 'Confirm booking')}
      {b.status === 'confirmed' && button('completed', 'Mark completed')}
      {['pending','confirmed'].includes(b.status) && button('cancelled', 'Cancel booking')}
    </div>
    {billable(b) && balance(b) > 0 && <div className={s.actions}>
      {!b.deposit_paid && b.deposit_amount < b.total_amount && button('deposit', 'Mark deposit paid')}
      {button('full', 'Mark fully paid')}
    </div>}
    {error && <p role="alert">{error}</p>}
  </div>
}
