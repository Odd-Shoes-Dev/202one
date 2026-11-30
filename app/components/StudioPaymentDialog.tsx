'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { checkStudioCheckout, closeStudioCheckout } from '@/app/book/payment-action'
import type { StudioPaymentWindow } from '@/lib/studio-payments'
import styles from './StudioCheckout.module.css'

export default function StudioPaymentDialog({ payment }: { payment: StudioPaymentWindow }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const cancelling = useRef(false)
  const timeoutAttempts = useRef(0)
  const [seconds, setSeconds] = useState(120)
  const [closing, setClosing] = useState(false)
  const [notice, setNotice] = useState('')

  const cancel = useCallback(async (reason: 'customer' | 'timeout') => {
    if (cancelling.current) return
    cancelling.current = true
    setClosing(true)

    const result = await closeStudioCheckout(payment.reference, payment.cancelToken, reason).catch(() => ({ status: 'unavailable' }))
    if (result.status === 'waiting' && reason === 'timeout' && ++timeoutAttempts.current < 4) {
      cancelling.current = false
      return
    }
    if (result.status === 'cancelled' || result.status === 'settled') {
      const timeoutQuery = result.status === 'cancelled' && reason === 'timeout' ? '&closed=timeout' : ''
      window.location.assign(payment.statusHref + timeoutQuery)
      return
    }

    setNotice(result.status === 'unconfirmed'
      ? 'The booking hold was released. We could not confirm that the payment request was cancelled. Ignore any further PIN prompts for this attempt.'
      : 'We could not confirm cancellation. Check your payment status before starting another checkout.')
  }, [payment])

  useEffect(() => {
    dialog.current?.showModal()
  }, [])

  useEffect(() => {
    function tick() {
      const remaining = Math.max(0, Math.ceil((payment.expiresAt - Date.now()) / 1000))
      setSeconds(remaining)
      if (remaining === 0) void cancel('timeout')
    }
    tick()
    const timer = window.setInterval(tick, 1000)
    return () => window.clearInterval(timer)
  }, [cancel, payment.expiresAt])

  useEffect(() => {
    let active = true
    let timer: number
    async function poll() {
      if (cancelling.current) return
      const result = await checkStudioCheckout(payment.reference).catch(() => null)
      if (!active || cancelling.current) return
      if (result?.ended) {
        window.location.assign(payment.statusHref)
        return
      }
      timer = window.setTimeout(poll, 4000)
    }
    timer = window.setTimeout(poll, 4000)
    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [payment])

  const formattedTime = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

  return (
    <dialog ref={dialog} className={styles.paymentDialog} aria-labelledby="payment-dialog-title" onCancel={(event) => {
      event.preventDefault()
      void cancel('customer')
    }}>
      <div className={styles.paymentDialogHeader}>
        <div>
          <h2 id="payment-dialog-title">Complete your payment</h2>
          <p>For mobile money, approve the prompt on your phone. Enter your PIN on your phone.</p>
        </div>
        <div className={styles.paymentDialogActions}>
          <span role="timer" aria-label="Time remaining">{formattedTime}</span>
          <button type="button" className={styles.secondary} disabled={closing} onClick={() => void cancel('customer')}>
            {closing ? 'Closing checkout…' : 'Cancel payment'}
          </button>
        </div>
      </div>
      {notice ? (
        <div className={styles.paymentDialogNotice}>
          <p role="alert">{notice}</p>
          <Link href={payment.statusHref} className={styles.receiptLink}>Check payment status</Link>
        </div>
      ) : closing ? (
        <p className={styles.paymentDialogNotice} role="status">Checking payment status…</p>
      ) : (
        <iframe className={styles.paymentFrame} title="Secure payment checkout" src={payment.url} />
      )}
    </dialog>
  )
}
