'use client'

import { useState } from 'react'
import Link from 'next/link'
import { eventPackages, readEventItems, type EventItemId } from '@/lib/event-quote'
import { ugx } from '@/lib/studio-quote'
import ContactForm from './ContactForm'
import styles from './EventPackages.module.css'
import site from './Site.module.css'

export default function EventPackages({
  initialItems, sectionId = 'events', photographyHref = '/events#photography-packages',
}: { initialItems: EventItemId[]; sectionId?: string; photographyHref?: string }) {
  const [selected, setSelected] = useState(initialItems)
  const [quoteOpen, setQuoteOpen] = useState(false)
  const items = readEventItems(selected.join(','))
  const total = items.reduce((sum, { price }) => sum + price, 0)

  function toggle(id: EventItemId) {
    setSelected((previous) => previous.includes(id) ? previous.filter((item) => item !== id) : [...previous, id])
  }

  return (
    <section id={sectionId} className={`${site.container} ${site.section} ${site.altSection}`} aria-labelledby="event-heading">
      <div className={site.sectionHeading}>
        <div>
          <h2 id="event-heading">Event packages</h2>
          <p>Choose individual items from any tier. Prices are estimates in Uganda shillings.</p>
        </div>
        <Link href={photographyHref} className={site.textLink}>Photography &amp; Videography Packages</Link>
      </div>
      <div className={styles.layout}>
        <div className={styles.grid}>
          {eventPackages.map(({ title, description, items }) => (
            <fieldset key={title} className={styles.package}>
              <legend>{title}</legend>
              <p className={styles.description}>{description}</p>
              <div>
                {items.map(({ id, title, description: itemDescription, price }) => (
                  <label key={id} className={styles.option}>
                    <input type="checkbox" checked={selected.includes(id)} onChange={() => toggle(id)} />
                    <span className={styles.item}>
                      <strong>{title}</strong>
                      <span>{itemDescription}</span>
                      <b>{ugx(price)}</b>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
        </div>
        <aside className={styles.summary} aria-labelledby="event-summary">
          <h3 id="event-summary">Your event quote</h3>
          {items.length > 0 ? (
            <ul>
              {items.map(({ id, title, price }) => <li key={id}><span>{title}</span><span>{ugx(price)}</span></li>)}
            </ul>
          ) : <p>Choose an item to start your quote.</p>}
          <div className={styles.total} aria-live="polite"><span>Estimated total</span><strong>{ugx(total)}</strong></div>
          <button
            type="button"
            className={`${site.primaryButton} ${styles.quoteButton}`}
            disabled={!quoteOpen && !items.length}
            aria-expanded={quoteOpen}
            aria-controls="event-enquiry-form"
            onClick={() => setQuoteOpen((open) => !open)}
          >
            {quoteOpen ? 'Close quote form' : 'Request a quote'}
          </button>
          <div id="event-enquiry-form" hidden={!quoteOpen}>
            {quoteOpen && <ContactForm eventItems={selected} />}
          </div>
        </aside>
      </div>
    </section>
  )
}
