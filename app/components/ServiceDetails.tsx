'use client'

import { X } from 'lucide-react'
import { useId, useRef, type ReactNode } from 'react'
import styles from './Services.module.css'

export default function ServiceDetails({ title, children, buttonLabel = 'View' }: { title: string; children: ReactNode; buttonLabel?: string }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const headingId = useId()

  return (
    <>
      <button
        ref={trigger}
        type="button"
        className={styles.view}
        aria-haspopup="dialog"
        aria-label={buttonLabel === 'View' ? `View ${title}` : buttonLabel}
        onClick={() => dialog.current?.showModal()}
      >
        {buttonLabel}
      </button>
      <dialog ref={dialog} className={styles.dialog} aria-labelledby={headingId} onClose={() => trigger.current?.focus()}>
        <div className={styles.dialogHeader}>
          <h3 id={headingId}>{title}</h3>
          <form method="dialog">
            <button type="submit" className={styles.close} aria-label="Close details">
              <X aria-hidden="true" />
            </button>
          </form>
        </div>
        <div className={styles.dialogBody}>{children}</div>
      </dialog>
    </>
  )
}
