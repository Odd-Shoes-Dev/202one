'use client'

import { useState } from 'react'
import { Copy, Mail } from 'lucide-react'
import s from './admin.module.css'

type Props = { to: string; mailbox?: string; subject: string; body: string; label: string }

export default function ManualEmail({ to, mailbox, subject, body, label }: Props) {
  const [open, setOpen] = useState(false)
  const [message, setMessage] = useState(body)
  const [feedback, setFeedback] = useState('')
  const recipient = encodeURIComponent(to).replace('%40', '@')
  const href = 'mailto:' + recipient + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(message)
  async function copy() {
    try {
      await navigator.clipboard.writeText([to, subject, '', message].join('\n'))
      setFeedback('Draft copied')
    } catch {
      setFeedback('Select and copy the text above.')
    }
  }
  return <div className={s.form}>
    <button type="button" className={s.button} aria-expanded={open} onClick={() => setOpen(!open)}><Mail size={16} /> {label}</button>
    {open && <div className={s.form}>
        <p>To <b>{to}</b><br />{subject}</p>
        <label>Message<textarea rows={9} value={message} onChange={e => { setMessage(e.target.value); setFeedback('') }} /></label>
        <small>{mailbox ? 'Choose ' + mailbox + ' as the sender in your mail app. Replies go to that account.' : 'Studio mailbox pending. Check the sender in your mail app before sending.'}</small>
        <div className={s.actions}>
          <a className={s.primary} href={href}><Mail size={16} /> Open mail app</a>
          <button type="button" className={s.button} onClick={copy}><Copy size={16} /> Copy draft</button>
          <span role="status">{feedback}</span>
        </div>
    </div>}
  </div>
}
