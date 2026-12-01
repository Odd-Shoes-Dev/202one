import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { bookingHref, plans, ugx } from '@/lib/studio-quote'
import StudioPlanIcon from './StudioPlanIcon'
import styles from './Site.module.css'

const studioOptions = ['space', 'session', 'production'] as const

export default function StudioBookingCards() {
  return (
    <div className={styles.studioRateCards}>
      {studioOptions.map((tier) => {
        const { title, description, hourly } = plans[tier]
        const titleId = `studio-plan-${tier}`

        return (
          <article key={tier} className={styles.studioRateCard} aria-labelledby={titleId}>
            <div className={styles.studioCardIntro}>
              <h3 id={titleId}>
                <StudioPlanIcon plan={tier} />
                <span>{title}</span>
              </h3>
              <p>{description}</p>
            </div>
            <div className={styles.studioCardBooking}>
              <p className={styles.studioCardPrice}>
                <strong>{ugx(hourly)}</strong> <span>/ hour</span>
              </p>
              <Link
                href={bookingHref({ tier, hours: 1, extras: [] })}
                className={styles.studioBookButton}
                aria-label={`Book now — ${title}`}
              >
                Book now <ArrowRight aria-hidden="true" />
              </Link>
            </div>
          </article>
        )
      })}
    </div>
  )
}
