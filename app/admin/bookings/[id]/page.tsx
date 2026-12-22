import Link from 'next/link'
import { notFound } from 'next/navigation'
import { requireAdmin } from '@/app/actions/auth'
import { db } from '@/lib/adapters/db'
import { balance, billable, studioDate, studioHours } from '@/lib/booking-summary'
import { whatsAppUrl } from '@/lib/phone'
import { ugx } from '@/lib/studio-quote'
import BookingActions from './BookingActions'
import ManualEmail from '../../ManualEmail'
import s from '../../admin.module.css'

export default async function BookingPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin()
  const { id } = await params
  if (!/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id)) notFound()
  const b = await db.getBooking(id)
  if (!b) notFound()
  const when = studioDate(b.starts_at) + ' · ' + studioHours(b) + ' EAT'
  const whatsapp = b.phone ? whatsAppUrl(b.phone) : null
  const subject = '202One Studio · Booking ' + b.booking_code + ' · ' + b.status
  const status = b.status === 'pending' ? 'We received your request and will call or WhatsApp you to confirm availability.' : 'Your booking is ' + b.status + '.'
  const message = ['Hi ' + b.artist_name + ',', '', status, 'Booking code: ' + b.booking_code, when, 'Service: ' + b.type,
    ...(billable(b) ? ['Total: ' + ugx(b.total_amount), 'Balance: ' + ugx(balance(b))] : []), '', '202One Studio', 'Mbarara, Uganda'].join('\n')
  return <>
    <header className={s.heading}>
      <div><Link className={s.pageEyebrow} href="/admin/bookings">Bookings / {b.booking_code}</Link>
        <h1 className={s.pageTitle}>{b.artist_name}</h1><p className={s.pageSub}>{[b.phone, b.email, when].filter(Boolean).join(' · ')}</p></div>
      {billable(b) && <Link className={s.button} href={'/admin/invoices/' + id}>View invoice</Link>}
    </header>
    <div className={s.columns}>
      <section className={s.panel}>
        <header><h2>Booking details</h2><span className={s.badge + ' ' + s['badge-' + b.status]}>{b.status}</span></header>
        <div className={s.row}><strong>{b.type}</strong><span>{Number(b.duration_hours)} h · {when}</span></div>
        {b.phone && <div className={s.row}>Phone <span>
          <a className={s.textLink} href={`tel:${b.phone}`}>{b.phone}</a>
          {whatsapp && <> · <a className={s.textLink} href={whatsapp} target="_blank" rel="noreferrer">WhatsApp</a></>}
        </span></div>}
        {b.items.map((item,i) => <div className={s.row} key={i}><span>{item.title}</span><span>{ugx(item.amount)}</span></div>)}
        <div className={s.row}><strong>Total</strong><strong>{ugx(b.total_amount)}</strong></div>
        <div className={s.row}>Deposit · {ugx(b.deposit_amount)}<b>{b.full_paid ? 'Fully paid' : b.deposit_paid ? 'Deposit paid' : 'Unpaid'}</b></div>
        {billable(b) && <div className={s.row}>Outstanding <b>{ugx(balance(b))}</b></div>}
        {b.notes && <div className={s.row}><b>Client notes</b><p>{b.notes}</p></div>}
        <div className={s.quiet}>Requested {studioDate(b.created_at)} {b.payment_ref && '· Payment ref ' + b.payment_ref}</div>
      </section>
      <section className={s.panel}>
        <header><h2>Manage booking</h2></header>
        <div className={s.padded + ' ' + s.form}>
          {b.phone && <div className={s.actions}>
            <a className={s.primary} href={`tel:${b.phone}`}>Call {b.phone}</a>
            {whatsapp && <a className={s.button} href={whatsapp} target="_blank" rel="noreferrer">WhatsApp</a>}
          </div>}
          <BookingActions booking={b} />
          <ManualEmail key={message} label="Email booking code & status" subject={subject} body={message} to={b.email} mailbox={process.env.STUDIO_EMAIL} />
        </div>
      </section>
    </div>
  </>
}
