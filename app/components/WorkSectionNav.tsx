'use client'

import Link from 'next/link'
import { useEffect, useRef, useSyncExternalStore } from 'react'
import styles from './WorkCategory.module.css'

function subscribeToHash(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

export default function WorkSectionNav({ sections }: { sections: readonly { id: string; title: string }[] }) {
  const hash = useSyncExternalStore(subscribeToHash, () => window.location.hash, () => '')
  const active = sections.find(({ id }) => hash === `#${id}`)?.id
  const nav = useRef<HTMLElement>(null)

  useEffect(() => {
    const bar = nav.current
    const link = bar?.querySelector('[aria-current="location"]')
    if (!bar || !link) return

    const bounds = bar.getBoundingClientRect()
    const item = link.getBoundingClientRect()
    if (item.right > bounds.right || item.left < bounds.left) {
      bar.scrollLeft += item.left - bounds.left - parseFloat(getComputedStyle(bar).paddingInlineStart)
    }
  }, [active])

  return (
    <nav ref={nav} className={styles.sectionNav} aria-label="On this page">
      <Link href="/work" data-overview={!active ? '' : undefined}>All sections</Link>
      {sections.map(({ id, title }) => (
        <a key={id} href={`#${id}`} aria-current={active === id ? 'location' : undefined}>{title}</a>
      ))}
    </nav>
  )
}
