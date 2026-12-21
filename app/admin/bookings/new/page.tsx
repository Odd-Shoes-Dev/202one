import { requireAdmin } from '@/app/actions/auth'
import { studioCatalog } from '@/lib/studio-catalog'
import NewBooking from './NewBooking'
import s from '../../admin.module.css'

export default async function NewBookingPage() {
  await requireAdmin()
  return <>
    <div className={s.pageHeader}>
      <div className={s.pageEyebrow}>Bookings</div>
      <h1 className={s.pageTitle}>New booking</h1>
      <p className={s.pageSub}>Create a pending request, then review it before confirming. All times are EAT.</p>
    </div>
    <NewBooking catalog={await studioCatalog()} />
  </>
}
