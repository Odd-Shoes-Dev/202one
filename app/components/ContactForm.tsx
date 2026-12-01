'use client'

import { Send } from 'lucide-react'
import { useActionState, useRef, useState } from 'react'
import { submitEnquiry } from '@/app/actions/enquiry'
import type { FeedbackState } from '@/app/actions/feedback'
import type { EventItemId } from '@/lib/event-quote'
import type { QuoteOptions } from '@/lib/studio-quote'
import styles from './ContactForm.module.css'
import site from './Site.module.css'

type Booking = { quote: QuoteOptions; date: string; start: number }

const initialState: FeedbackState = { status: 'idle', message: '' }

type ContactFormProps = { booking?: Booking; eventItems?: never; packageEnquiry?: string } | { booking?: never; eventItems: EventItemId[]; packageEnquiry?: never }

export default function ContactForm({ booking, eventItems, packageEnquiry }: ContactFormProps) {
  const isStudioEnquiry = !booking && !eventItems
  const submissionId = useRef<string | null>(null)
  const [subject, setSubject] = useState(packageEnquiry ? 'Creative services' : 'Studio booking')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState(packageEnquiry ? `I’d like to enquire about the ${packageEnquiry} package.\n\n` : '')

  const [state, action, pending] = useActionState(async (previous: FeedbackState, data: FormData) => {
    submissionId.current ??= crypto.randomUUID()
    data.set('submissionId', submissionId.current)
    if (booking) {
      data.set('kind', 'booking')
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
    return submitEnquiry(previous, data)
  }, initialState)

  if (state.status === 'success') {
    return <p className={isStudioEnquiry ? styles.enquiryStatus : styles.status} role="status">{state.message}</p>
  }

  return (
    <form className={isStudioEnquiry ? styles.enquiry : styles.form} action={action} aria-busy={isStudioEnquiry ? pending : undefined}>
      <h3>{booking ? 'Request your booking' : eventItems ? 'Request an event quote' : 'Send a studio enquiry'}</h3>
      <p>{booking
        ? 'Share your contact details so we can confirm availability and arrange payment.'
        : eventItems
          ? 'Share your date, venue or plans so we can confirm availability and pricing.'
          : 'Tell us what you’re planning. We’ll reply to the email you provide.'}</p>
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
      <label>
        <span>Your name</span>
        <input name="name" autoComplete="name" placeholder={isStudioEnquiry ? 'Your full name' : undefined} required maxLength={100} value={name} onChange={(event) => setName(event.target.value)} />
      </label>
      <label>
        <span>Reply email</span>
        <input name="email" type="email" autoComplete="email" placeholder={isStudioEnquiry ? 'you@example.com' : undefined} required maxLength={200} value={email} onChange={(event) => setEmail(event.target.value)} />
      </label>
      <label>
        <span>{eventItems ? 'Event details (optional)' : booking ? 'Project notes (optional)' : 'Message'}</span>
        <textarea name="message" rows={isStudioEnquiry ? 3 : 4} placeholder={isStudioEnquiry ? 'Tell us about your project or preferred visit date.' : undefined} required={isStudioEnquiry} maxLength={1000} value={message} onChange={(event) => setMessage(event.target.value)} />
      </label>
      {state.status === 'error' && (!isStudioEnquiry || !pending) && <p className={styles.error} role="alert">{state.message}</p>}
      <button className={isStudioEnquiry ? site.primaryButton : site.iconLabel} type="submit" disabled={pending || eventItems?.length === 0}>
        <Send aria-hidden="true" /> {pending ? 'Sending…' : booking ? 'Send booking request' : eventItems ? 'Send event enquiry' : 'Send enquiry'}
      </button>
    </form>
  )
}
