import { MapPin, SlidersHorizontal } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import SitePage from '@/app/components/SitePage'
import StudioBookingCards from '@/app/components/StudioBookingCards'
import WorkGrid from '@/app/components/WorkGrid'
import styles from '@/app/components/Site.module.css'

export const metadata: Metadata = {
  title: 'The Studio | 202One Studio',
  description: 'Book private space, recording sessions, and creative services at 202One Studio in Mbarara, Uganda.',
}

const equipment = ['Vocal booth', 'Recording console', 'Instrument backline', 'Multi-camera setup', 'Creative lighting rig', 'Lounge and community space']

export default function StudioPage() {
  return (
    <SitePage
      title="The Studio"
      image="rehearsal"
      description="Reserve a private room or book a team to help you record, film, design, and finish your project."
      actions={
        <Link href="/pricing#booking-flow" className={`${styles.primaryButton} ${styles.iconLabel}`}>
          <SlidersHorizontal aria-hidden="true" /> Build your studio package
        </Link>
      }
    >
      <section className={`${styles.container} ${styles.studioRates}`} aria-labelledby="studio-services">
        <div className={styles.studioRatesHeading}><h2 id="studio-services">Book space or a session</h2></div>
        <StudioBookingCards />
      </section>
      <section className={`${styles.container} ${styles.creativeServices}`} aria-labelledby="studio-sections">
        <div className={styles.creativeServicesHeading}>
          <div>
            <h2 id="studio-sections">Creative services</h2>
            <p>Combine videography, photography, graphics, and audio in the same booking, or book a service on its own.</p>
          </div>
        </div>
        <WorkGrid showExploreAction />
      </section>
      <section className={`${styles.container} ${styles.section} ${styles.copy}`} aria-labelledby="studio-equipment">
        <h2 id="studio-equipment">Inside the studio</h2>
        <ul className={styles.inlineList}>{equipment.map((item) => <li key={item}>{item}</li>)}</ul>
        <Link href="/contact" className={`${styles.textLink} ${styles.iconLabel}`}>
          <MapPin aria-hidden="true" /> Plan a visit
        </Link>
      </section>
    </SitePage>
  )
}
