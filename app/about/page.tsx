import { ArrowRight } from 'lucide-react'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import SitePage, { studioImage } from '@/app/components/SitePage'
import site from '@/app/components/Site.module.css'
import styles from './page.module.css'

export const metadata: Metadata = {
  title: 'About | 202One Studio',
  description: '202One Studio is a home for faith-driven creatives in Mbarara, Uganda.',
}

export default function AboutPage() {
  return (
    <SitePage title="About 202One" image="about" description="Raised here. Sent everywhere." heroClassName={styles.aboutHero}>
      <section className={styles.story} aria-labelledby="about-story">
        <div className={styles.storyCopy}>
          <p className={styles.storyLabel}>Our story</p>
          <h2 id="about-story">A home for faith-driven creatives</h2>
          <p>202One exists to give creatives a place to develop their craft, make excellent work and send it into the world. We believe creativity is part of our calling.</p>
          <p>Our Mbarara studio brings artists, producers, engineers and storytellers together for rehearsal, recording, live sessions and collaborative work.</p>
          <Link href="/work" className={site.primaryButton}>
            Explore the sections <ArrowRight aria-hidden="true" />
          </Link>
        </div>
        <div className={styles.storyPhoto}>
          <Image
            src={studioImage('studio')}
            alt="Microphones, drums and guitars in a warmly lit recording room"
            width={830}
            height={464}
            unoptimized
          />
        </div>
      </section>
    </SitePage>
  )
}
