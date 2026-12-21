import Link from 'next/link'
import { ArrowRight, ArrowUpRight, CalendarDays, CalendarCheck, ChevronLeft, ChevronRight, Clock3, FileText, Inbox, Plus } from 'lucide-react'
import { requireAdmin } from '@/app/actions/auth'
import { db } from '@/lib/adapters/db'
import { studioToday } from '@/lib/studio-schedule'
import { balance, billable, studioDate, studioHours } from '@/lib/booking-summary'
import { ugx } from '@/lib/studio-quote'
import s from './admin.module.css'

const day = 86400000
export default async function Dashboard({ searchParams }: { searchParams: Promise<{ date?: string }> }) {
  await requireAdmin()
  const [bookings, feedback, { date }] = await Promise.all([db.listBookings(), db.listFeedback(), searchParams])
  const now = new Date()
  const today = studioToday(now.getTime())
  const selected = date && /^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(Date.parse(date)) ? date : today
  const stamp = Date.parse(selected)
  const monday = stamp - ((new Date(stamp).getUTCDay() + 6) % 7) * day
  const active = bookings.filter(b => ['pending', 'confirmed', 'blocked'].includes(b.status))
  const onDate = (key: string) => active.filter(b => studioToday(new Date(b.starts_at).getTime()) === key)
  const pending = active.filter(b => b.status === 'pending').reverse()
  const due = bookings.filter(b => billable(b) && balance(b) > 0)
  const cards = [
    { title: 'Today', value: onDate(today).length, caption: 'Scheduled & requested', icon: CalendarDays, href: '/admin?date=' + today },
    { title: 'Pending', value: pending.length, caption: 'Awaiting approval', icon: Clock3, href: '/admin/bookings?status=pending' },
    { title: 'Confirmed', value: active.filter(b => b.status === 'confirmed' && new Date(b.ends_at).getTime() > now.getTime()).length, caption: 'Upcoming bookings', icon: CalendarCheck, href: '/admin/bookings?status=confirmed' },
    { title: 'Outstanding', value: due.reduce((sum, b) => sum + balance(b), 0).toLocaleString('en-GB'), caption: 'UGX · unpaid balances', icon: FileText, href: '/admin/invoices' },
  ]
  const schedule = onDate(selected).reverse()
  return <>
    <header className={s.heading}>
      <div><div className={s.pageEyebrow}>Dashboard</div><h1 className={s.pageTitle}>Studio overview</h1>
        <p className={s.pageSub}>{studioDate(now, 'full')} · Mbarara, EAT</p></div>
      <Link className={s.primary} href="/admin/bookings/new"><Plus size={18} /> New booking</Link>
    </header>
    <div className={s.statsRow}>
      {cards.map(({ title, value, caption, icon: Icon, href }) => <Link key={title} href={href} className={s.statCard}>
        <div><Icon size={18} />{title}<ArrowUpRight size={16} /></div>
        <strong>{value}</strong><small>{caption}</small>
      </Link>)}
    </div>
    <div className={s.columns}>
      <section className={s.panel}>
        <header><h2>Schedule</h2>
          <div className={s.week}>
            <Link aria-label="Previous week" href={'/admin?date=' + studioToday(stamp - 7 * day)}><ChevronLeft size={18} /></Link>
            <Link href="/admin" title="Go to today">{new Date(stamp).toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' })}</Link>
            <Link aria-label="Next week" href={'/admin?date=' + studioToday(stamp + 7 * day)}><ChevronRight size={18} /></Link>
          </div>
        </header>
        <div className={s.days}>
          {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((name, i) => {
            const key = studioToday(monday + i * day)
            return <Link key={key} href={'/admin?date=' + key} aria-current={key === selected ? 'date' : undefined} data-busy={onDate(key).length > 0}>
              {name}<strong>{Number(key.slice(-2))}</strong>
            </Link>
          })}
        </div>
        {schedule.map(b => <Link className={s.row} key={b.id} href={'/admin/bookings/' + b.id}>
          <span>{studioHours(b)}</span><strong>{b.artist_name}</strong><span className={s.badge}>{b.status}</span>
        </Link>)}
        {!schedule.length && <div className={s.empty}><CalendarDays /><b>No bookings {selected === today ? 'today' : 'on ' + studioDate(new Date(stamp))}</b><Link href="/admin/bookings/new">Add a booking <ArrowRight size={15} /></Link></div>}
      </section>
      <section className={s.panel}>
        <header><h2>Studio inbox</h2><Link href="/admin/feedback">View all <ArrowRight size={16} /></Link></header>
        {feedback.slice(0, 4).map(f => <Link key={f.id} className={s.row} href={'/admin/feedback#' + f.id}>
          <div><strong>{f.sender_name || 'Visitor feedback'}</strong><small>{f.message.split('\n')[0].slice(0, 54)}</small></div><small>{studioDate(f.created_at)}</small>
        </Link>)}
        {!feedback.length && <div className={s.empty}><Inbox /><b>No messages yet</b><small>Enquiries and feedback will appear here.</small></div>}
      </section>
    </div>
    <section className={s.panel}>
      <header><h2>Pending requests</h2><Link href="/admin/bookings?status=pending">View all <ArrowRight size={16} /></Link></header>
      {pending.slice(0, 5).map(b => <Link key={b.id} href={'/admin/bookings/' + b.id} className={s.row}>
        <strong>{b.artist_name}</strong><span>{b.booking_code}</span><span>{studioDate(b.starts_at)} · {studioHours(b)}</span><b>{ugx(b.total_amount)}</b><ArrowUpRight size={18} />
      </Link>)}
      {!pending.length && <p className={s.quiet}>No requests awaiting approval.</p>}
    </section>
  </>
}
