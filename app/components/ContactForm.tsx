'use client'

import { Send } from 'lucide-react'
import { useActionState, useRef, useState } from 'react'
import { submitEnquiry } from '@/app/actions/enquiry'
import type { FeedbackState } from '@/app/actions/feedback'
import type { EventItemId } from '@/lib/event-quote'
import type { QuoteOptions } from '@/lib/studio-quote'
import styles from './ContactForm.module.css'
import site from './Site.module.css'

type Booking = { quote: QuoteOptions; date: string; start: number; total: number }
type Training = { selected?: string; options: { slug: string; title: string }[]; minDate: string }

const initialState: FeedbackState = { status: 'idle', message: '' }

type ContactFormProps =
  | { booking?: Booking; eventItems?: never; packageEnquiry?: string; training?: never }
  | { booking?: never; eventItems: EventItemId[]; packageEnquiry?: never; training?: never }
  | { booking?: never; eventItems?: never; packageEnquiry?: never; training: Training }

export default function ContactForm({ booking, eventItems, packageEnquiry, training }: ContactFormProps) {
  const isStudioEnquiry = !booking && !eventItems && !training
  const isPlainForm = isStudioEnquiry || Boolean(training)
  const submissionId = useRef<string | null>(null)
  const [subject, setSubject] = useState(packageEnquiry ? 'Creative services' : 'Studio booking')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState(packageEnquiry ? `I’d like to enquire about the ${packageEnquiry} package.\n\n` : '')
  const [trainingPackage, setTrainingPackage] = useState(training?.selected ?? '')
  const [trainingDate, setTrainingDate] = useState('')
  const [trainingTime, setTrainingTime] = useState('')

  const [state, action, pending] = useActionState(async (previous: FeedbackState, data: FormData) => {
    submissionId.current ??= crypto.randomUUID()
    data.set('submissionId', submissionId.current)
    if (booking) {
      data.set('kind', 'booking')
      data.set('quotedTotal', String(booking.total))
      data.set('tier', booking.quote.tier)
      data.set('hours', String(booking.quote.hours))
      data.set('extras', booking.quote.extras.join(','))
      data.set('date', booking.date)
      data.set('start', String(booking.start))
    }
    if (eventItems) {
      data.set('kind', 'event')
      data.set('eventItems', eventItems.join(','))
    }
    if (training) data.set('kind', 'training')
    return submitEnquiry(previous, data)
  }, initialState)

  if (state.status === 'success') {
    return <p className={isPlainForm ? styles.enquiryStatus : styles.status} role="status">{state.message}</p>
  }

  return (
    <form className={isPlainForm ? styles.enquiry : styles.form} action={action} aria-busy={isPlainForm ? pending : undefined}>
      {!training && (
        <>
          <h3>{booking ? 'Request your booking' : eventItems ? 'Request an event quote' : 'Send a studio enquiry'}</h3>
          <p>{booking
            ? 'Share your contact details so we can confirm availability and arrange payment.'
            : eventItems
              ? 'Share your date, venue or plans so we can confirm availability and pricing.'
              : 'Tell us what you’re planning. We’ll call or WhatsApp you to reply.'}</p>
        </>
      )}
      {isStudioEnquiry && (
        <label>
          <span>What can we help with?</span>
          <select name="subject" value={subject} onChange={(event) => setSubject(event.target.value)}>
            <option>Studio booking</option>
            <option>Student project</option>
            <option>Creative services</option>
            <option>Studio visit</option>
          </select>
        </label>
      )}
      {training && (
        <>
          <label>
            <span>Training package</span>
            <select name="trainingPackage" required value={trainingPackage} onChange={(event) => setTrainingPackage(event.target.value)}>
              <option value="" disabled>Choose a training package</option>
              {training.options.map(({ slug, title }) => <option key={slug} value={slug}>{title}</option>)}
            </select>
          </label>
          <div className={styles.trainingSchedule}>
            <label>
              <span>Preferred date</span>
              <input name="trainingDate" type="date" required min={training.minDate} value={trainingDate} onChange={(event) => setTrainingDate(event.target.value)} />
            </label>
            <label>
              <span>Preferred time (EAT)</span>
              <input name="trainingTime" type="time" required value={trainingTime} onChange={(event) => setTrainingTime(event.target.value)} />
            </label>
          </div>
        </>
      )}
      <label>
        <span>Your name</span>
        <input name="name" autoComplete="name" placeholder={isPlainForm ? 'Your full name' : undefined} required maxLength={100} value={name} onChange={(event) => setName(event.target.value)} />
      </label>
      <label>
        <span>Phone (for a quick call or WhatsApp)</span>
        <input name="phone" type="tel" autoComplete="tel" placeholder="+256 7XX XXX XXX" required maxLength={40} value={phone} onChange={(event) => setPhone(event.target.value)} />
      </label>
      <label>
        <span>Email</span>
        <input name="email" type="email" autoComplete="email" placeholder={isPlainForm ? 'you@example.com' : undefined} required maxLength={200} value={email} onChange={(event) => setEmail(event.target.value)} />
      </label>
      <label>
        <span>{training ? 'Learning goals (optional)' : eventItems ? 'Event details (optional)' : booking ? 'Project notes (optional)' : 'Message'}</span>
        <textarea name="message" rows={isPlainForm ? 3 : 4} placeholder={isStudioEnquiry ? 'Tell us about your project or preferred visit date.' : undefined} required={isStudioEnquiry} maxLength={1000} value={message} onChange={(event) => setMessage(event.target.value)} />
      </label>
      {state.status === 'error' && (!isPlainForm || !pending) && <p className={styles.error} role="alert">{state.message}</p>}
      <button className={isPlainForm ? site.primaryButton : site.iconLabel} type="submit" disabled={pending || eventItems?.length === 0}>
        <Send aria-hidden="true" /> {pending ? 'Sending…' : training ? 'Send training request' : booking ? 'Send booking request' : eventItems ? 'Send event enquiry' : 'Send enquiry'}
      </button>
    </form>
  )
}
