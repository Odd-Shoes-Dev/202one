import { Armchair, ArrowRight, Guitar, Lightbulb, MapPin, MicVocal, SlidersHorizontal, Video } from 'lucide-react'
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

const facilities = [
  { name: 'Vocal booth', icon: MicVocal },
  { name: 'Recording console', icon: SlidersHorizontal },
  { name: 'Instrument backline', icon: Guitar },
  { name: 'Multi-camera setup', icon: Video },
  { name: 'Creative lighting rig', icon: Lightbulb },
  { name: 'Lounge and community space', icon: Armchair },
]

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
      <section className={`${styles.container} ${styles.studioFacilities}`} aria-labelledby="studio-equipment">
        <div className={styles.studioFacilitiesHeading}>
          <h2 id="studio-equipment">Inside the studio</h2>
          <p>Explore the spaces and equipment available for your next creative project.</p>
        </div>
        <ul className={styles.studioFacilityList} role="list">
          {facilities.map(({ name, icon: Icon }) => (
            <li key={name}><Icon aria-hidden="true" /><span>{name}</span></li>
          ))}
        </ul>
        <Link href="/contact" className={styles.studioVisitButton}>
          <MapPin aria-hidden="true" /> Plan a visit <ArrowRight aria-hidden="true" />
        </Link>
      </section>
    </SitePage>
  )
}
