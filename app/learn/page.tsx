import type { Metadata } from 'next'
import Link from 'next/link'
import SitePage from '@/app/components/SitePage'
import styles from '@/app/components/Site.module.css'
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
      actions={<Link href={lessonLink} className={styles.primaryButton}>Choose music learning</Link>}
    >
      <section className={`${styles.container} ${styles.section} ${styles.copy}`} aria-labelledby="music-learning">
        <h2 id="music-learning">{lesson.title}</h2>
        <p>{lesson.description} Tell the studio what you want to learn and when you’d like to come in.</p>
        <p><strong>Estimated price {ugx(lesson.price)} per session</strong></p>
      </section>
    </SitePage>
  )
}
