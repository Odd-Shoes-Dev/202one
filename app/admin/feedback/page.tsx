import { requireAdmin } from '@/app/actions/auth'
import { db } from '@/lib/adapters/db'
import ManualEmail from '../ManualEmail'
import s from '../admin.module.css'

export default async function FeedbackPage() {
  await requireAdmin()
  const feedback = await db.listFeedback()
  const mailbox = process.env.STUDIO_EMAIL?.trim()
  return <>
    <div className={s.pageHeader}>
      <div className={s.pageEyebrow}>Enquiries & feedback</div>
      <h1 className={s.pageTitle}>Studio inbox</h1>
      <p className={s.pageSub}>Website messages · {mailbox ? 'Send and receive replies manually in ' + mailbox : 'Studio mailbox pending'}</p>
    </div>
    {!feedback.length && <p className={s.quiet}>No messages yet.</p>}
    <ul className={s.feedbackList}>
      {feedback.map(f => <li key={f.id} id={f.id}>
        <time dateTime={new Date(f.created_at).toISOString()}>{new Date(f.created_at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Kampala' })} EAT</time>
        <p>{f.message}</p>
        {f.reply_email && <ManualEmail to={f.reply_email} mailbox={mailbox} label="Reply by email"
          subject={'202One Studio · ' + f.message.split('\n')[0]}
          body={'Hi ' + f.sender_name + ',\n\nThank you for contacting 202One Studio.\n\n\nBest,\n202One Studio'} />}
      </li>)}
    </ul>
  </>
}
