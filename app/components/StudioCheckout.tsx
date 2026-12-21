'use client'

import { CalendarDays, ClipboardList } from 'lucide-react'
import Link from 'next/link'
import { useRef, useState, type FormEvent } from 'react'
import { openStudioCheckout } from '@/app/book/payment-action'
import type { PesapalEnvironment } from '@/lib/pesapal'
import type { StudioPaymentWindow } from '@/lib/studio-payments'
import { addons, durationOptions, type StudioCatalog, quoteLines, studioDeposit, ugx, type QuoteSelection, type StudioAddon, type StudioPlan } from '@/lib/studio-quote'
import { isBookableTime, studioTime, studioToday } from '@/lib/studio-schedule'
import ContactForm from './ContactForm'
import StudioPaymentDialog from './StudioPaymentDialog'
import StudioPlanIcon from './StudioPlanIcon'
import site from './Site.module.css'
import styles from './StudioCheckout.module.css'

const startHours = [9, 10, 11, 12, 13, 14, 15, 16, 17, 18]

export default function StudioCheckout({
  catalog, initial, paymentMode, whatsappAvailable,
}: { catalog: StudioCatalog; initial: QuoteSelection; paymentMode?: PesapalEnvironment; whatsappAvailable: boolean }) {
  const [quote, setQuote] = useState(initial)
  const [step, setStep] = useState(0)
  const [date, setDate] = useState('')
  const [start, setStart] = useState('')
  const [deposit, setDeposit] = useState(false)
  const [whatsappOptIn, setWhatsAppOptIn] = useState(false)
  const [whatsappNumber, setWhatsAppNumber] = useState('')
  const [error, setError] = useState('')
  const [paymentStatusHref, setPaymentStatusHref] = useState('')
  const [paying, setPaying] = useState(false)
  const [paymentWindow, setPaymentWindow] = useState<StudioPaymentWindow | null>(null)
  const checkoutLock = useRef(false)
  const attempt = useRef<{ id: string; details: string } | null>(null)
  const heading = useRef<HTMLDivElement>(null)
  const checkoutAvailable = Boolean(paymentMode)
  const steps = ['Build package', checkoutAvailable ? 'Choose time' : 'Preferred time', checkoutAvailable ? 'Checkout' : 'Request booking']
  const lines = quoteLines(quote, catalog)
  const selectedQuote = quote.tier ? { ...quote, tier: quote.tier } : null
  const total = lines.reduce((sum, line) => sum + line.amount, 0)
  const slot = { date, start: Number(start), hours: quote.hours }
  const chosenTimeAvailable = isBookableTime(slot)

  function toggleAddon(id: StudioAddon) {
    setQuote((previous) => ({
      ...previous,
      extras: previous.extras.includes(id) ? previous.extras.filter((item) => item !== id) : [...previous.extras, id],
    }))
  }

  function changeStep(next: number) {
    setError('')
    setPaymentStatusHref('')
    setStep(next)
    heading.current?.focus()
  }

  function chooseTime(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!chosenTimeAvailable) {
      setError('Choose an available date and time to continue.')
      return
    }
    changeStep(2)
  }

  async function checkout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (checkoutLock.current || paymentWindow || !selectedQuote || !total || !checkoutAvailable) return
    checkoutLock.current = true
    setPaying(true)
    setError('')
    setPaymentStatusHref('')

    try {
      const form = new FormData(event.currentTarget)
      const name = String(form.get('customer') ?? '').trim()
      const email = String(form.get('email') ?? '').trim()
      const phone = whatsappAvailable && whatsappOptIn ? whatsappNumber : undefined
      const details = JSON.stringify({ quote, date, start, deposit, name, email, phone })
      if (attempt.current?.details !== details) {
        attempt.current = { id: crypto.randomUUID(), details }
      }
      const result = await openStudioCheckout({
        id: attempt.current.id, quote: selectedQuote, date, start: slot.start, deposit, name, email, whatsappNumber: phone,
      })
      if ('paymentWindow' in result) {
        setPaymentWindow(result.paymentWindow)
        return
      }
      if ('url' in result) {
        window.location.assign(result.url)
        return
      }
      setError(result.error)
      if (result.statusHref) setPaymentStatusHref(result.statusHref)
      if (result.retry || result.changeTime) attempt.current = null
      if (result.changeTime) {
        setStep(1)
        setStart('')
        heading.current?.focus()
      }
    } catch {
      setError('Could not open the payment window. Please try again.')
    } finally {
      checkoutLock.current = false
      setPaying(false)
    }
  }

  const nextAction = (
    <button type="button" className={`${styles.primary} ${site.iconLabel}`} disabled={!lines.length} onClick={() => changeStep(1)}>
      <CalendarDays aria-hidden="true" /> Choose date and time
    </button>
  )

  return (
    <section id="booking-flow" className={styles.checkout} aria-labelledby="checkout-heading">
      <header ref={heading} tabIndex={-1} className={styles.heading}>
        {paymentMode === 'sandbox' && <p className={styles.notice}>Test checkout · Sample rates</p>}
        {!checkoutAvailable && <p className={styles.notice}>Request a booking and the studio will confirm availability by email.</p>}
        <h2 id="checkout-heading">{steps[step]}</h2>
        <ol className={styles.steps} aria-label="Booking progress">
          {steps.map((label, index) => <li key={label} aria-current={step === index ? 'step' : undefined}>{label}</li>)}
        </ol>
      </header>

      <div className={styles.columns}>
        <div className={styles.panel}>
          {step === 0 && (
            <>
              <fieldset className={styles.fieldset}>
                <legend>Choose a starting point</legend>
                <div className={styles.planGrid}>
                  {Object.entries(catalog.plans).map(([id, plan]) => (
                    <label className={styles.option} key={id}>
                      <input type="radio" name="studio-tier" value={id} checked={quote.tier === id} onChange={() => setQuote({ ...quote, tier: id as StudioPlan })} />
                      <span>
                        <strong className={site.iconLabel}>
                          <StudioPlanIcon plan={id as StudioPlan} /> {plan.title}
                        </strong>
                        <span>{plan.description}</span>
                        <b>{plan.hourly ? `${ugx(plan.hourly)} / hour` : 'Priced by service'}</b>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <label className={styles.duration}>
                <span>{quote.tier === 'services' ? 'Booking window' : 'Studio time'}</span>
                <select disabled={!selectedQuote} value={quote.hours} onChange={(event) => { setQuote({ ...quote, hours: Number(event.target.value) }); setStart('') }}>
                  {durationOptions.map((hours) => <option key={hours} value={hours}>{hours} {hours === 1 ? 'hour' : 'hours'}</option>)}
                </select>
              </label>
              <fieldset className={styles.fieldset} disabled={!selectedQuote}>
                <legend>{quote.tier === 'services' ? 'Choose your services' : 'Add creative services'}</legend>
                <div className={styles.addonGrid}>
                  {Object.entries(addons).map(([id, addon]) => (
                    <label className={styles.addon} key={id}>
                      <input type="checkbox" checked={quote.extras.includes(id as StudioAddon)} onChange={() => toggleAddon(id as StudioAddon)} />
                      <span><strong>{addon.title}</strong><span>{ugx(addon.price)}</span></span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </>
          )}

          {step === 1 && (
            <form onSubmit={chooseTime} className={styles.form}>
              <h3>{checkoutAvailable ? 'Choose your booking window' : 'Choose a preferred booking time'}</h3>
              <p>Mbarara time (EAT). {checkoutAvailable ? 'We check availability and hold your time when you open checkout.' : 'The studio will confirm your time after receiving your request.'}</p>
              <div className={styles.formGrid}>
                <label><span>Date</span><input type="date" required min={studioToday()} defaultValue={date} onInput={(event) => { setDate(event.currentTarget.value); setStart(''); setError('') }} /></label>
                <label>
                  <span>Start time</span>
                  <select required value={start} disabled={!date} onChange={(event) => { setStart(event.target.value); setError('') }}>
                    <option value="">Choose a time</option>
                    {startHours.map((hour) => (
                      <option key={hour} value={hour} disabled={!isBookableTime({ ...slot, start: hour })}>
                        {studioTime(hour)}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              {date && startHours.every((hour) => !isBookableTime({ ...slot, start: hour })) && (
                <p role="status">No times fit this date and duration. Choose another date or shorten your package.</p>
              )}
              {error && <p className={styles.error} role="alert">{error}</p>}
              <div className={styles.buttons}>
                <button type="button" className={styles.secondary} onClick={() => changeStep(0)}>Back</button>
                <button type="submit" className={styles.primary} disabled={!chosenTimeAvailable}>{checkoutAvailable ? 'Continue to checkout' : 'Request a booking'}</button>
              </div>
            </form>
          )}

          {step === 2 && selectedQuote && !checkoutAvailable && (
            <div className={styles.form}>
              <p>{date} · {studioTime(slot.start)}–{studioTime(slot.start + slot.hours)} EAT</p>
              <ContactForm booking={{ quote: selectedQuote, date, start: slot.start, total }} />
              <div className={styles.buttons}>
                <button type="button" className={styles.secondary} onClick={() => changeStep(1)}>Change time</button>
              </div>
            </div>
          )}

          {step === 2 && checkoutAvailable && (
            <form className={styles.form} onSubmit={checkout}>
              <h3>Review and pay</h3>
              <p>{date} · {studioTime(slot.start)}–{studioTime(slot.start + slot.hours)} EAT</p>
              <div className={styles.formGrid}>
                <label><span>Customer name</span><input name="customer" autoComplete="name" required maxLength={100} placeholder={paymentMode === 'live' ? 'Your name' : 'Demo customer'} /></label>
                <label><span>Email</span><input name="email" type="email" autoComplete="email" required maxLength={200} placeholder={paymentMode === 'live' ? 'you@example.com' : 'demo@example.com'} /></label>
              </div>
              {whatsappAvailable && (
                <div className={styles.whatsapp}>
                  <label className={styles.whatsappConsent}>
                    <input type="checkbox" checked={whatsappOptIn} onChange={(event) => setWhatsAppOptIn(event.target.checked)} />
                    <span>Send my booking confirmation on WhatsApp</span>
                  </label>
                  {whatsappOptIn && (
                    <label>
                      <span>WhatsApp number</span>
                      <input type="tel" autoComplete="tel" required maxLength={40} placeholder="+256 7XX XXX XXX" value={whatsappNumber} onChange={(event) => setWhatsAppNumber(event.target.value)} />
                    </label>
                  )}
                </div>
              )}
              {paymentMode === 'sandbox' && <p>Use sample details for this test checkout.</p>}
              <label>
                <span>Amount to pay</span>
                <select value={deposit ? 'deposit' : 'full'} onChange={(event) => setDeposit(event.target.value === 'deposit')}>
                  <option value="full">Full amount · {ugx(total)}</option>
                  {total > studioDeposit && <option value="deposit">Deposit · {ugx(studioDeposit)}</option>}
                </select>
              </label>
              {error && <p className={styles.error} role="alert">{error}</p>}
              {paymentStatusHref && <Link className={styles.receiptLink} href={paymentStatusHref}>Check payment status</Link>}
              <div className={styles.buttons}>
                <button type="button" className={styles.secondary} disabled={paying} onClick={() => changeStep(1)}>Back</button>
                <button type="submit" className={styles.primary} disabled={paying || !chosenTimeAvailable}>
                  {paying ? 'Opening payment…' : 'Continue to payment'}
                </button>
              </div>
              {!chosenTimeAvailable && <p role="status">This time is no longer available. Go back to choose another slot.</p>}
            </form>
          )}
        </div>

        <aside className={styles.summary} aria-label="Package summary">
          <h3 className={site.iconLabel}><ClipboardList aria-hidden="true" /> Your package</h3>
          {quote.tier === 'services' && <p>{quote.hours} {quote.hours === 1 ? 'hour' : 'hours'} reserved for scheduling</p>}
          {selectedQuote && <dl aria-live="polite">
            {lines.map(({ title, amount }) => <div key={title}><dt>{title}</dt><dd>{ugx(amount)}</dd></div>)}
            <div className={styles.total}><dt>{checkoutAvailable ? 'Package total' : 'Estimated total'}</dt><dd>{ugx(total)}</dd></div>
            {step === 2 && deposit && <div><dt>Balance after deposit</dt><dd>{ugx(total - Math.min(studioDeposit, total))}</dd></div>}
          </dl>}
          {!selectedQuote && <p>Choose a package to see the price.</p>}
          {selectedQuote && !lines.length && <p>Choose at least one service to continue.</p>}
          {step === 0 && <div className={styles.desktopAction}>{nextAction}</div>}
        </aside>
        {step === 0 && (
          <div className={styles.mobileSummary}>
            {selectedQuote ? <p>Estimated total <strong>{ugx(total)}</strong></p> : <p>Choose a package to see the price.</p>}
            {nextAction}
          </div>
        )}
      </div>
      {paymentWindow && <StudioPaymentDialog payment={paymentWindow} />}
    </section>
  )
}
