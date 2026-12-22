'use client'

import { useActionState, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { submitEnquiry } from '@/app/actions/enquiry'
import { addons, durationOptions, quoteLines, ugx, type StudioCatalog, type StudioPlan, type StudioAddon } from '@/lib/studio-quote'
import { studioToday, studioTime } from '@/lib/studio-schedule'
import s from '../../admin.module.css'

export default function NewBooking({ catalog }: { catalog: StudioCatalog }) {
  const router = useRouter()
  const [tier, setTier] = useState<StudioPlan>('space')
  const [hours, setHours] = useState(1)
  const [extras, setExtras] = useState<StudioAddon[]>([])
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [date, setDate] = useState('')
  const [start, setStart] = useState('9')
  const [notes, setNotes] = useState('')
  const id = useRef('')
  const items = quoteLines({ tier, hours, extras }, catalog)
  const total = items.reduce((sum, item) => sum + item.amount, 0)
  const [error, action, pending] = useActionState(async (_: string, data: FormData) => {
    id.current ||= crypto.randomUUID()
    data.set('submissionId', id.current)
    data.set('kind', 'booking')
    data.set('extras', extras.join(','))
    data.set('quotedTotal', String(total))
    const result = await submitEnquiry({ status: 'idle', message: '' }, data)
    if (result.status === 'success') router.push('/admin/bookings?q=' + result.bookingCode)
    return result.status === 'error' ? result.message : ''
  }, '')
  return <form className={s.columns} action={action}>
    <section className={s.panel + ' ' + s.padded + ' ' + s.form}>
      <label>Client name<input name="name" required maxLength={100} value={name} onChange={e => setName(e.target.value)} /></label>
      <label>Phone<input name="phone" type="tel" autoComplete="tel" placeholder="+256 7XX XXX XXX" required maxLength={40} /></label>
      <label>Email<input name="email" type="email" required maxLength={200} value={email} onChange={e => setEmail(e.target.value)} /></label>
      <label>Package<select name="tier" value={tier} onChange={e => setTier(e.target.value as StudioPlan)}>
        {Object.entries(catalog.plans).map(([key, plan]) => <option key={key} value={key}>{plan.title}</option>)}
      </select></label>
      <div className={s.actions}>
        <label>Date<input name="date" type="date" min={studioToday()} required value={date} onChange={e => setDate(e.target.value)} /></label>
        <label>Start<select name="start" value={start} onChange={e => setStart(e.target.value)}>
          {Array.from({length: 11 - hours}, (_,i) => <option key={i} value={i + 9}>{studioTime(i + 9)}</option>)}
        </select></label>
        <label>Hours<select name="hours" value={hours} onChange={e => { setHours(Number(e.target.value)); setStart('9') }}>
          {durationOptions.map(n => <option key={n}>{n}</option>)}
        </select></label>
      </div>
      <details open={tier === 'services'}><summary>Creative services</summary>
        {Object.entries(addons).map(([key, addon]) => {
          const code = key as StudioAddon
          return <label key={key} style={{display:'flex', paddingBlock:4}}>
            <input type="checkbox" checked={extras.includes(code)} onChange={e => setExtras(e.target.checked ? [...extras, code] : extras.filter(id => id !== code))} />
            {addon.title} · {ugx(addon.price)}
          </label>
        })}
      </details>
      <label>Client notes<textarea rows={3} name="message" maxLength={1000} value={notes} onChange={e => setNotes(e.target.value)} /></label>
    </section>
    <section className={s.panel} style={{alignSelf:'start'}}>
      <header><h2>Booking summary</h2></header>
      {items.map((item,i) => <div className={s.row} key={i}><span>{item.title}</span><b>{ugx(item.amount)}</b></div>)}
      <div className={s.row}><strong>Total</strong><strong>{ugx(total)}</strong></div>
      <div className={s.form + ' ' + s.padded}>
        {error && <p role="alert">{error}</p>}
        <button className={s.primary} disabled={!items.length || pending}>{pending ? 'Saving…' : 'Create booking'}</button>
        <Link className={s.button} href="/admin/bookings">Cancel</Link>
      </div>
    </section>
  </form>
}
