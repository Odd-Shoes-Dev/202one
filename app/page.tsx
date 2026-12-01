import Image from 'next/image'
import Link from 'next/link'
import BookMenu from './components/BookMenu'
import FeaturedSession from './components/FeaturedSession'
import HomeIntro from './components/HomeIntro'
import SitePage, { studioImage } from './components/SitePage'
import StudioBookingCards from './components/StudioBookingCards'
import StudioLocation from './components/StudioLocation'
import WorkGrid from './components/WorkGrid'
import styles from './components/Site.module.css'

export const revalidate = 300

export default function Home() {
  return (
    <SitePage
      home
      title="Make it here."
      highlight="Finish it here."
      description="Book space to rehearse or record. Work with our team on film, photography, design, or event coverage."
      image="welcome"
      actions={<BookMenu />}
    >
      <HomeIntro />
      <section id="events" className={`${styles.container} ${styles.section}`} aria-labelledby="home-events-heading">
        <div className={styles.homeEvents}>
          <div className={styles.homeEventsCopy}>
            <h2 id="home-events-heading">Event coverage</h2>
            <p>Photography, videography, drone coverage and live sound for introductions, weddings, performances and other events.</p>
            <Link href="/events" className={styles.primaryButton}>Explore event packages</Link>
          </div>
          <div className={styles.homeEventsImage}>
            <Image src={studioImage('events')} alt="" fill unoptimized sizes="(max-width: 704px) 94vw, 52vw" />
          </div>
        </div>
      </section>
      <section className={`${styles.container} ${styles.studioRates}`} id="studio-time" aria-labelledby="home-studio-rates">
        <div className={styles.studioRatesHeading}>
          <h2 id="home-studio-rates">Book studio time</h2>
          <p>Choose a room for rehearsal or bring in an engineer or producer.</p>
        </div>
        <StudioBookingCards />
      </section>
      <FeaturedSession home />
      <section id="work" className={`${styles.container} ${styles.creativeServices}`} aria-labelledby="home-work">
        <div className={styles.creativeServicesHeading}>
          <div>
            <h2 id="home-work">Creative services</h2>
            <p>Find the right people and services for each part of your project.</p>
          </div>
          <Link href="/work" className={styles.textLink}>View all services</Link>
        </div>
        <WorkGrid showExploreAction />
      </section>
      <StudioLocation compact />
    </SitePage>
  )
}
