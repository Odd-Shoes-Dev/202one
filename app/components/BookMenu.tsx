'use client'

import { CalendarDays, ChevronDown } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useRef } from 'react'
import styles from './Site.module.css'

const options = [
  { href: '/book', label: 'Studio Space' },
  { href: '/work', label: 'Studio Services' },
  { href: '/events', label: 'Events' },
  { href: '/learn', label: 'Learn from Us' },
]

export default function BookMenu() {
  const menu = useRef<HTMLDetailsElement>(null)
  const trigger = useRef<HTMLElement>(null)

  useEffect(() => {
    function closeOutside(event: PointerEvent) {
      if (menu.current && event.target instanceof Node && !menu.current.contains(event.target)) {
        menu.current.open = false
      }
    }

    document.addEventListener('pointerdown', closeOutside)
    return () => document.removeEventListener('pointerdown', closeOutside)
  }, [])

  return (
    <details
      ref={menu}
      className={styles.bookDropdown}
      onBlur={(event) => {
        if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget)) {
          event.currentTarget.open = false
        }
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && event.currentTarget.open) {
          event.currentTarget.open = false
          trigger.current?.focus()
        }
      }}
    >
      <summary ref={trigger} className={`${styles.primaryButton} ${styles.iconLabel}`}>
        <CalendarDays aria-hidden="true" /> Book <ChevronDown aria-hidden="true" />
      </summary>
      <ul>
        {options.map(({ href, label }) => (
          <li key={href}>
            <Link href={href} onClick={() => { if (menu.current) menu.current.open = false }}>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </details>
  )
}
