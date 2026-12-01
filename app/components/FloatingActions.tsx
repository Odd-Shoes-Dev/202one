'use client'

import { CalendarCheck, MessageSquare } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useActionState, useEffect, useRef, useState } from 'react'
import { submitFeedback, type FeedbackState } from '@/app/actions/feedback'
import styles from './FloatingActions.module.css'
import site from './Site.module.css'

const initialState: FeedbackState = { status: 'idle', message: '' }

const shortcutObstacles = [
  '[data-booking-bar]',
  'main :is(a[href], button, input:not([type="hidden"]), select, textarea, iframe, summary)',
  'footer :is(a[href], button)',
].join(', ')

function BookingShortcut({ pathname }: { pathname: string }) {
  const shortcut = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = shortcut.current
    const site = element?.parentElement
    if (!element || !site) return

    const viewport = window.visualViewport
    const clearance = 6
    let frame = 0
    let lift = 0

    function position() {
      frame = 0
      if (!element || !site) return

      const bounds = element.getBoundingClientRect()
      const baseline = bounds.bottom
      const viewportTop = viewport?.offsetTop ?? 0
      const minimum = viewportTop + bounds.height + clearance
      const viewportBottom = viewportTop + (viewport?.height || window.innerHeight)
      const maximum = Math.min(baseline, viewportBottom - clearance)
      if (maximum < minimum) return
      let bottom = maximum

      const obstacles = Array.from(site.querySelectorAll(shortcutObstacles), node => node.getBoundingClientRect())
        .filter(rect => rect.width > 0 && rect.height > 0 && rect.left < bounds.right + clearance && rect.right > bounds.left - clearance)
        .sort((a, b) => b.bottom - a.bottom)

      for (const obstacle of obstacles) {
        if (obstacle.top < bottom + clearance && obstacle.bottom > bottom - bounds.height - clearance) {
          bottom = obstacle.top - clearance
        }
      }

      const nextLift = Math.max(0, Math.ceil(baseline - (bottom >= minimum ? bottom : maximum)))
      if (nextLift !== lift) {
        element.style.setProperty('--booking-shortcut-lift', `${nextLift}px`)
        lift = nextLift
      }
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(position)
    }

    const resizeObserver = new ResizeObserver(schedule)
    resizeObserver.observe(site)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    viewport?.addEventListener('resize', schedule)
    viewport?.addEventListener('scroll', schedule)
    site.addEventListener('focusin', schedule)
    position()

    return () => {
      cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      viewport?.removeEventListener('resize', schedule)
      viewport?.removeEventListener('scroll', schedule)
      site.removeEventListener('focusin', schedule)
      element.style.removeProperty('--booking-shortcut-lift')
    }
  }, [pathname])

  return (
    <div ref={shortcut} className={styles.actions} role="group" aria-label="Booking shortcut">
      <Link className={styles.booking} href="/book#booking-flow" aria-label="Book the Studio">
        <CalendarCheck className={styles.icon} strokeWidth={1.8} aria-hidden="true" />
        <span className={styles.actionLabel} aria-hidden="true">Book the Studio</span>
      </Link>
    </div>
  )
}

function FeedbackForm({ submissionId }: { submissionId: string }) {
  const [state, action, pending] = useActionState(submitFeedback, initialState)
  const [message, setMessage] = useState('')

  if (state.status === 'success') {
    return <p className={styles.status} role="status">{state.message}</p>
  }

  return (
    <form action={action} className={styles.form}>
      <input type="hidden" name="submissionId" value={submissionId} />
      <label htmlFor="feedback-message">Your feedback</label>
      <textarea
        id="feedback-message"
        name="message"
        rows={5}
        required
        maxLength={2000}
        value={message}
        onChange={(event) => setMessage(event.target.value)}
      />
      {state.status === 'error' && <p className={styles.error} role="alert">{state.message}</p>}
      <button className={styles.booking} type="submit" disabled={pending || !message.trim()}>
        {pending ? 'Sending…' : 'Send feedback'}
      </button>
    </form>
  )
}

export function FeedbackButton() {
  const dialog = useRef<HTMLDialogElement>(null)
  const [submissionId, setSubmissionId] = useState<string | null>(null)

  function openFeedback() {
    setSubmissionId(crypto.randomUUID())
    dialog.current?.showModal()
  }

  return (
    <>
      <button
        className={`${styles.feedback} ${site.iconLabel}`}
        type="button"
        aria-haspopup="dialog"
        aria-controls="feedback-dialog"
        onClick={openFeedback}
      >
        <MessageSquare aria-hidden="true" /> Feedback
      </button>
      <dialog
        ref={dialog}
        id="feedback-dialog"
        className={styles.dialog}
        aria-labelledby="feedback-heading"
        onClose={() => setSubmissionId(null)}
      >
        <div className={styles.heading}>
          <h2 id="feedback-heading">Share feedback</h2>
          <button type="button" className={styles.close} onClick={() => dialog.current?.close()}>Close</button>
        </div>
        <p className={styles.intro}>Tell us what worked or what we could improve.</p>
        {submissionId && <FeedbackForm submissionId={submissionId} />}
      </dialog>
    </>
  )
}

export default function FloatingActions() {
  const pathname = usePathname()
  if (pathname === '/book' || pathname.startsWith('/book/')) return null
  return <BookingShortcut pathname={pathname} />
}
