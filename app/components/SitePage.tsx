import Image from 'next/image'
import Link from 'next/link'
import { CalendarCheck } from 'lucide-react'
import type { ReactNode } from 'react'
import Nav from './Nav'
import Footer from './Footer'
import styles from './Site.module.css'

export type StudioImage = 'studio' | 'welcome' | 'film' | 'graphics' | 'audio' | 'events' | 'sessions' | 'community' | 'booking' | 'work' | 'rehearsal' | 'pricing' | 'about' | 'training'

export function studioImage(image: StudioImage) {
  return `/images/studio/${image}.webp`
}

interface SitePageProps {
  title: string
  highlight?: string
  description: string
  image: StudioImage
  home?: boolean
  heroClassName?: string
  actions?: ReactNode
  children: ReactNode
}

export default function SitePage({
  title, highlight, description, image, home, heroClassName, actions, children,
}: SitePageProps) {
  return (
    <SiteLayout>
      <section className={[styles.hero, home && styles.heroHome, heroClassName].filter(Boolean).join(' ')}>
        <Image className={styles.heroImage} src={studioImage(image)} alt="" fill preload unoptimized />
        <div className={styles.heroContent}>
          {home && <p className={styles.heroLocation}>202One Studio <span aria-hidden="true">·</span> Mbarara, Uganda</p>}
          <h1>
            <span className={styles.heroTitleLine}><span>{title}</span></span>
            {highlight && (
              <>
                {' '}
                <span className={`${styles.heroTitleLine} ${styles.heroAccent}`}><span>{highlight}</span></span>
              </>
            )}
          </h1>
          <p className={styles.heroDescription}>{description}</p>
          {actions && <div className={styles.actions}>{actions}</div>}
        </div>
      </section>
      {children}
    </SiteLayout>
  )
}

export function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className={styles.site}>
      <a className={styles.skipLink} href="#main-content">Skip to content</a>
      <Nav />
      <main id="main-content" tabIndex={-1}>
        {children}
      </main>
      <Footer />
      <Link href="/book#booking-flow" className={styles.bookingShortcut} aria-label="Book the Studio">
        <CalendarCheck strokeWidth={1.8} aria-hidden="true" />
      </Link>
    </div>
  )
}
