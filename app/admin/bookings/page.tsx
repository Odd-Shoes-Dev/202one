import Link from 'next/link'
import { Plus } from 'lucide-react'
import { requireAdmin } from '@/app/actions/auth'
import { db } from '@/lib/adapters/db'
import { studioDate, studioHours, balance } from '@/lib/booking-summary'
import { ugx } from '@/lib/studio-quote'
import s from '../admin.module.css'

const statuses = ['pending','confirmed','completed','cancelled','failed','blocked']
export default async function BookingsPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  await requireAdmin()
  const { status, q } = await searchParams
  const current = status && statuses.includes(status) ? status : ''
  const search = typeof q === 'string' ? q.trim().toLowerCase() : ''
  const bookings = (await db.listBookings()).filter(b =>
    (!current || b.status === current) && (!search || [b.artist_name, b.phone, b.email, b.booking_code, b.type].some(value => value?.toLowerCase().includes(search))))
  return <>
    <header className={s.heading}>
      <div><div className={s.pageEyebrow}>Schedule · EAT</div><h1 className={s.pageTitle}>Bookings</h1></div>
      <Link className={s.primary} href="/admin/bookings/new"><Plus size={18} /> New booking</Link>
    </header>
    <form key={current + search} className={s.toolbar}>
      <input type="search" name="q" defaultValue={q} placeholder="Name, phone, email, code or service" aria-label="Search bookings" />
      <select name="status" defaultValue={current} aria-label="Booking status">
        <option value="">All statuses</option>
        {statuses.map(st => <option value={st} key={st}>{st}</option>)}
      </select>
      <button className={s.button}>Filter</button>
      <Link className={s.textLink} href="/admin/bookings">Reset</Link>
    </form>
    <div className={s.tableWrap}>
      {!bookings.length ? <p className={s.quiet}>No bookings found.</p> : <table className={s.table}>
        <thead><tr><th>Client</th><th>Booking</th><th>Date & time</th><th>Status</th><th>Total</th><th>Balance</th></tr></thead>
        <tbody>{bookings.map(b => <tr key={b.id}>
          <td><Link className={s.textLink} href={'/admin/bookings/' + b.id}>{b.artist_name}</Link><small>{[b.phone, b.email].filter(Boolean).join(' · ')}</small></td>
          <td><Link href={'/admin/bookings/' + b.id}>{b.booking_code}</Link><small>{b.type}</small></td>
          <td>{studioDate(b.starts_at)}<small>{studioHours(b)}</small></td>
          <td><span className={s.badge + ' ' + s['badge-' + b.status]}>{b.status}</span></td>
          <td>{ugx(b.total_amount)}</td><td>{b.status === 'cancelled' ? '—' : ugx(balance(b))}</td>
        </tr>)}</tbody>
      </table>}
    </div>
  </>
}
