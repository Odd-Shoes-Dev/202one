import { notFound } from 'next/navigation'
import Link from 'next/link'
import { requireAdmin } from '@/app/actions/auth'
import { db } from '@/lib/adapters/db'
import { balance, billable, studioDate, studioHours } from '@/lib/booking-summary'
import { whatsAppUrl } from '@/lib/phone'
import { ugx } from '@/lib/studio-quote'
import brand from '@/app/components/Nav.module.css'
import ManualEmail from '../../ManualEmail'
import PrintButton from './PrintButton'
import s from '../../admin.module.css'

export default async function Invoice({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin()
  const { id } = await params
  if (!/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id)) notFound()
  const b = await db.getBooking(id)
  if (!b || !billable(b)) notFound()
  const mailbox = process.env.STUDIO_EMAIL?.trim()
  const number = 'INV-' + b.booking_code
  const when = studioDate(b.starts_at) + ' · ' + studioHours(b) + ' EAT'
  const items = b.items.length ? b.items : [{ title: b.type, amount: b.total_amount }]
  const totals = [['Total', b.total_amount], ['Paid', b.total_amount - balance(b)], ['Balance due', balance(b)]] as const
  const message = ['Hi ' + b.artist_name + ',', '', '202One Studio · Invoice ' + number, studioDate(b.created_at),
    'Booking ' + b.booking_code + ' · ' + b.status, when, '',
    ...items.map(item => item.title + ' · ' + ugx(item.amount)), '', ...totals.map(([label,n]) => label + ' · ' + ugx(n)),
    '', 'Please quote your booking code when replying.', '202One Studio · Mbarara, Uganda', mailbox].join('\n')
  return <div style={{maxWidth:840, margin:'auto'}}>
    <div className={s.heading + ' ' + s.noPrint}>
      <Link href={'/admin/bookings/' + id}>← View booking</Link><PrintButton />
    </div>
    <article className={s.panel}>
      <header>
        <div><div className={brand.logo}>202<span>One</span><small style={{color:'#555'}}>STUDIO</small></div>
          <p>Mbarara, Uganda</p>{mailbox && <p>{mailbox}</p>}</div>
        <div><h1 className={s.pageTitle}>Invoice</h1><strong>{number}</strong><p>{studioDate(b.created_at)}</p></div>
      </header>
      <div className={s.row}>
        <div><small>Bill to</small><strong>{b.artist_name}</strong>{b.phone && <p>{b.phone}</p>}<p>{b.email}</p></div>
        <div><small>Booking · {b.status}</small><strong>{b.booking_code}</strong><p>{when}</p></div>
      </div>
      {items.map((item,i) => <div key={i} className={s.row}><span>{item.title}</span><span>{ugx(item.amount)}</span></div>)}
      {totals.map(([label,n]) => <div className={s.row} key={label}><b>{label}</b><b>{ugx(n)}</b></div>)}
      <p className={s.quiet}>Please quote your booking code when replying.</p>
    </article>
    <div className={s.noPrint + ' ' + s.padded}>
      {b.phone && <div className={s.actions} style={{marginBottom:18}}>
        <a className={s.primary} href={`tel:${b.phone}`}>Call {b.phone}</a>
        <a className={s.button} href={whatsAppUrl(b.phone)} target="_blank" rel="noreferrer">WhatsApp</a>
      </div>}
      <ManualEmail label="Email invoice" subject={'202One Studio · Invoice ' + number} body={message} mailbox={mailbox} to={b.email} />
    </div>
  </div>
}
