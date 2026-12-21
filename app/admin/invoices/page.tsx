import Link from 'next/link'
import { requireAdmin } from '@/app/actions/auth'
import { db } from '@/lib/adapters/db'
import { balance, billable, studioDate } from '@/lib/booking-summary'
import { ugx } from '@/lib/studio-quote'
import s from '../admin.module.css'

export default async function Invoices() {
  await requireAdmin()
  const bookings = (await db.listBookings()).filter(billable)
  return <>
    <header className={s.pageHeader}>
      <div className={s.pageEyebrow}>Manual billing</div>
      <h1 className={s.pageTitle}>Invoices</h1>
      <p className={s.pageSub}>Open an invoice to print, save as PDF or prepare an email.</p>
    </header>
    <div className={s.tableWrap}>
      {!bookings.length ? <p className={s.quiet}>Invoices will appear here when bookings are created.</p> :
        <table className={s.table}>
          <thead><tr><th>Invoice</th><th>Client</th><th>Date</th><th>Total</th><th>Balance</th><th>Payment</th></tr></thead>
          <tbody>{bookings.map(b => <tr key={b.id}>
            <td><Link className={s.textLink} href={'/admin/invoices/' + b.id}>INV-{b.booking_code}</Link></td>
            <td>{b.artist_name}</td><td>{studioDate(b.created_at)}</td>
            <td>{ugx(b.total_amount)}</td><td>{ugx(balance(b))}</td>
            <td>{balance(b) === 0 ? 'Paid' : b.deposit_paid ? 'Deposit paid' : 'Unpaid'}</td>
          </tr>)}</tbody>
        </table>}
    </div>
  </>
}
