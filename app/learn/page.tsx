import { ArrowUpRight } from 'lucide-react'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { SiteLayout } from '@/app/components/SitePage'
import site from '@/app/components/Site.module.css'
import { trainingPackages } from '@/lib/training'
import styles from './page.module.css'

const description = 'Develop your creative and technical skills through practical, hands-on training. Choose a training package and tell us when you would like to get started.'

export const metadata: Metadata = { title: 'Learn from Us | 202One Studio', description }

export default function LearnPage() {
  return (
    <SiteLayout>
      <section id="training-packages" className={styles.container} aria-labelledby="training-heading">
        <header className={styles.intro}>
          <h1 id="training-heading">Training packages</h1>
          <p>{description}</p>
        </header>
        <div className={styles.grid}>
          {trainingPackages.map((training) => (
            <article key={training.slug} className={styles.package}>
              <div className={styles.photo}>
                <Image
                  src={training.image}
                  alt={training.imageAlt}
                  fill
                  sizes="(min-width: 82rem) 409px, (min-width: 66rem) 32vw, (min-width: 43rem) 48vw, 94vw"
                />
              </div>
              <div className={styles.packageCopy}>
                <h2>{training.title}</h2>
                <p>{training.description}</p>
                <Link
                  href={`/learn/${training.slug}`}
                  className={`${site.primaryButton} ${styles.explore}`}
                  aria-label={`Explore training: ${training.title}`}
                >
                  Explore training <ArrowUpRight aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </SiteLayout>
  )
}
