'use client'

import { ArrowRight, ClipboardList, Minus, Plus } from 'lucide-react'
import Link from 'next/link'
import { useState, useSyncExternalStore } from 'react'
import { addons, bookingHref, durationOptions, type StudioCatalog, quoteLines, readQuote, ugx, type StudioAddon, type StudioPlan } from '@/lib/studio-quote'
import StudioPlanIcon from './StudioPlanIcon'
import site from './Site.module.css'
import styles from './StudioPriceBuilder.module.css'

const subscribeToHydration = () => () => {}

export default function StudioPriceBuilder({ catalog }: { catalog: StudioCatalog }) {
  // The browser can change native radios before React can update their price.
  const ready = useSyncExternalStore(subscribeToHydration, () => true, () => false)
  const [quote, setQuote] = useState(() => readQuote({}))
  const lines = quoteLines(quote, catalog)
  const total = lines.reduce((sum, line) => sum + line.amount, 0)
  const hoursLabel = `${quote.hours} ${quote.hours === 1 ? 'hour' : 'hours'}`
  const durationIndex = durationOptions.indexOf(quote.hours)
  const href = quote.tier && lines.length > 0 ? bookingHref({ ...quote, tier: quote.tier }) : null

  function changeDuration(offset: -1 | 1) {
    setQuote((previous) => {
      const hours = durationOptions[durationOptions.indexOf(previous.hours) + offset]
      return previous.tier && hours ? { ...previous, hours } : previous
    })
  }

  function toggleAddon(id: StudioAddon) {
    setQuote((previous) => ({
      ...previous,
      extras: previous.extras.includes(id) ? previous.extras.filter((item) => item !== id) : [...previous.extras, id],
    }))
  }

  const continueLabel = (
    <>
      <span>Continue<span className={styles.bookingLabel}> to booking</span></span>
      <ArrowRight aria-hidden="true" />
    </>
  )

  return (
    <section id="booking-flow" className={styles.builder} aria-labelledby="price-builder-heading">
      <h2 id="price-builder-heading">Build your price</h2>

      <fieldset className={styles.selection} disabled={!ready} aria-busy={!ready}>
        <legend>Choose a starting point</legend>
        <div className={styles.planGrid}>
          {Object.entries(catalog.plans).map(([id, plan]) => (
            <label className={styles.plan} key={id}>
              <input
                type="radio"
                name="studio-tier"
                value={id}
                checked={quote.tier === id}
                aria-labelledby={`price-plan-${id}`}
                aria-describedby={`price-plan-${id}-description price-plan-${id}-rate`}
                onChange={() => setQuote((previous) => ({ ...previous, tier: id as StudioPlan }))}
              />
              <span className={styles.planTitle}>
                <StudioPlanIcon plan={id as StudioPlan} />
                <strong id={`price-plan-${id}`}>{plan.title}</strong>
              </span>
              <span className={styles.planDescription} id={`price-plan-${id}-description`}>{plan.description}</span>
              <span className={styles.planRate} id={`price-plan-${id}-rate`}>
                {plan.hourly ? <>{ugx(plan.hourly)} <small>/ hour</small></> : 'Priced by service'}
              </span>
            </label>
          ))}
        </div>
        <div className={styles.duration} role="group" aria-labelledby="package-duration">
          <span id="package-duration">{quote.tier === 'services' ? 'Booking window' : 'Studio duration'}</span>
          <div className={styles.durationControls}>
            <button type="button" aria-label="Decrease duration" disabled={!quote.tier || durationIndex === 0} onClick={() => changeDuration(-1)}>
              <Minus aria-hidden="true" />
            </button>
            <output>{hoursLabel}</output>
            <button type="button" aria-label="Increase duration" disabled={!quote.tier || durationIndex === durationOptions.length - 1} onClick={() => changeDuration(1)}>
              <Plus aria-hidden="true" />
            </button>
          </div>
        </div>
      </fieldset>

      <fieldset className={styles.selection} disabled={!quote.tier}>
        <legend>Add creative services</legend>
        <div className={styles.serviceGrid}>
          {Object.entries(addons).map(([id, addon]) => (
            <label className={styles.service} key={id}>
              <input type="checkbox" checked={quote.extras.includes(id as StudioAddon)} onChange={() => toggleAddon(id as StudioAddon)} />
              <span>{addon.title}</span>
              <b>{ugx(addon.price)}</b>
            </label>
          ))}
        </div>
      </fieldset>

      <section className={styles.summary} aria-labelledby="price-package-heading">
        <h3 id="price-package-heading"><ClipboardList aria-hidden="true" /> Your package</h3>
        {(quote.tier === 'services' || lines.length > 0) && (
          <dl className={styles.lines}>
            {quote.tier === 'services' && <div><dt>Booking window</dt><dd>{hoursLabel}</dd></div>}
            {lines.map(({ title, amount }) => <div key={title}><dt>{title}</dt><dd>{ugx(amount)}</dd></div>)}
          </dl>
        )}
        {!quote.tier && <p>Choose a package to see the price.</p>}
        {quote.tier === 'services' && total === 0 && <p>Choose at least one service to continue.</p>}
      </section>

      <div className={styles.bookingBar}>
        <dl>
          <dt>Estimated total</dt>
          <dd aria-live="polite" aria-atomic="true">{ugx(total)}</dd>
        </dl>
        {href ? (
          <Link href={href} className={`${site.primaryButton} ${styles.continue}`}>{continueLabel}</Link>
        ) : (
          <button type="button" className={`${site.primaryButton} ${styles.continue}`} disabled>{continueLabel}</button>
        )}
      </div>
    </section>
  )
}
