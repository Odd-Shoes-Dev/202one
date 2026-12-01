'use client'

import { ArrowUpRight, CalendarDays, ChevronDown, DoorOpen, GraduationCap, PartyPopper, SlidersHorizontal } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useId, useRef } from 'react'
import styles from './Site.module.css'

const options = [
  { href: '/book', label: 'Studio Space', description: 'Rehearse or record', icon: DoorOpen },
  { href: '/work', label: 'Studio Services', description: 'Explore creative services', icon: SlidersHorizontal },
  { href: '/events', label: 'Events', description: 'Find event coverage', icon: PartyPopper },
  { href: '/learn', label: 'Learn from Us', description: 'Browse training packages', icon: GraduationCap },
]

export default function BookMenu() {
  const menu = useRef<HTMLDetailsElement>(null)
  const trigger = useRef<HTMLElement>(null)
  const menuId = useId()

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
      <summary ref={trigger} className={`${styles.primaryButton} ${styles.iconLabel} ${styles.bookTrigger}`}>
        <CalendarDays aria-hidden="true" /> Book <ChevronDown className={styles.bookChevron} aria-hidden="true" />
      </summary>
      <ul className={styles.bookOptions}>
        {options.map(({ href, label, description, icon: Icon }, index) => (
          <li key={href}>
            <Link
              href={href}
              aria-labelledby={`${menuId}-label-${index}`}
              aria-describedby={`${menuId}-description-${index}`}
              onClick={() => { if (menu.current) menu.current.open = false }}
            >
              <span className={styles.bookOptionIcon}><Icon aria-hidden="true" /></span>
              <span className={styles.bookOptionCopy}>
                <strong id={`${menuId}-label-${index}`}>{label}</strong>
                <small id={`${menuId}-description-${index}`}>{description}</small>
              </span>
              <ArrowUpRight className={styles.bookOptionArrow} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </details>
  )
}
