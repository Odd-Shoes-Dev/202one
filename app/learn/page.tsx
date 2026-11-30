import type { Metadata } from 'next'
import Link from 'next/link'
import ServiceCard from '@/app/components/ServiceCard'
import ServiceDetails from '@/app/components/ServiceDetails'
import SitePage from '@/app/components/SitePage'
import styles from '@/app/components/Site.module.css'
import catalog from '@/app/components/Services.module.css'
import { eventPackages } from '@/lib/event-quote'
import { ugx } from '@/lib/studio-quote'

export const metadata: Metadata = { title: 'Learn from Us | 202One Studio' }

export default function LearnPage() {
  const lesson = eventPackages[0].items[0]
  const lessonLink = `/book?event=${lesson.id}#events`

  return (
    <SitePage
      title="Learn from Us"
      image="audio"
      description="Build practical music skills at 202One Studio in Mbarara."
      actions={<Link href="#training-packages" className={styles.primaryButton}>Browse training packages</Link>}
    >
      <section id="training-packages" className={`${styles.container} ${styles.section}`} aria-labelledby="training-heading">
        <div className={styles.sectionHeading}>
          <div>
            <h2 id="training-heading">Training packages</h2>
            <p>Choose a session and tell the studio when you’d like to come in.</p>
          </div>
        </div>
        <div className={catalog.grid}>
          <ServiceCard image={lesson.id}>
            <h3>{lesson.title}</h3>
            <p>{lesson.description}</p>
            <ServiceDetails title={lesson.title}>
              <p>{lesson.description} Let us know what you’d like to practise.</p>
              <p className={catalog.price}>{ugx(lesson.price)} <small>estimated per session</small></p>
              <Link href={lessonLink} className={styles.primaryButton}>Request this session</Link>
            </ServiceDetails>
          </ServiceCard>
        </div>
      </section>
    </SitePage>
  )
}
