'use client'

import s from '../../admin.module.css'

export default function PrintButton() {
  return <button type="button" className={s.button} onClick={() => window.print()}>Print / Save PDF</button>
}
