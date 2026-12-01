import { ArrowLeft, ArrowRight } from 'lucide-react'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { SiteLayout } from '@/app/components/SitePage'
import site from '@/app/components/Site.module.css'
import { ugx } from '@/lib/studio-quote'
import { findTrainingGroup, findTrainingPackage, trainingGroups, trainingPackages } from '@/lib/training'
import TrainingGrid from '../TrainingGrid'
import styles from '../page.module.css'

type Props = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return [...trainingPackages, ...trainingGroups].map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const training = findTrainingPackage(slug) ?? findTrainingGroup(slug)
  if (!training) notFound()
  return { title: `${training.title} Training | 202One Studio`, description: training.description }
}

export default async function TrainingDetailPage({ params }: Props) {
  const { slug } = await params
  const training = findTrainingPackage(slug)
  if (!training) {
    const group = findTrainingGroup(slug)
    if (!group) notFound()

    return (
      <SiteLayout>
        <section className={styles.container} aria-labelledby="training-group-heading">
          <Link href="/learn#training-packages" className={styles.back}>
            <ArrowLeft aria-hidden="true" /> All training packages
          </Link>
          <header className={styles.intro}>
            <h1 id="training-group-heading">{group.title}</h1>
            <p>{group.description}</p>
          </header>
          <TrainingGrid items={trainingPackages.filter((course) => group.courses.includes(course.slug))} heading="h2" />
        </section>
      </SiteLayout>
    )
  }

  return (
    <SiteLayout>
      <article className={styles.container}>
        <Link href="/learn#training-packages" className={styles.back}>
          <ArrowLeft aria-hidden="true" /> All training packages
        </Link>
        <header className={styles.detailHeader}>
          <div className={styles.intro}>
            <h1>{training.title}</h1>
            <p>{training.description}</p>
            <Link href={`/learn/book?package=${training.slug}`} className={site.primaryButton}>
              Book a training session <ArrowRight aria-hidden="true" />
            </Link>
          </div>
          <div className={styles.photo}>
            <Image
              src={training.image}
              alt={training.imageAlt}
              fill
              preload
              sizes="(min-width: 82rem) 675px, (min-width: 54rem) 52vw, 94vw"
            />
          </div>
        </header>
        <div className={styles.detailContent}>
          <div className={styles.details}>
            <section>
              <h2>Training overview</h2>
              <p>{training.overview}</p>
            </section>
            <section>
              <h2>What you’ll learn</h2>
              <ul>{training.topics.map((topic) => <li key={topic}>{topic}</li>)}</ul>
            </section>
            <section>
              <h2>Who it’s for</h2>
              <p>{training.audience}</p>
            </section>
            <section>
              <h2>Learning outcomes</h2>
              <ul>{training.outcomes.map((outcome) => <li key={outcome}>{outcome}</li>)}</ul>
            </section>
          </div>
          <aside className={styles.session} aria-labelledby="session-heading">
            <h2 id="session-heading">Session details</h2>
            <dl>
              <div>
                <dt>Duration</dt>
                <dd>{training.duration ?? 'Confirmed by the studio when you enquire.'}</dd>
              </div>
              <div>
                <dt>Availability</dt>
                <dd>Sessions take place by arrangement in Mbarara. Request a date and time and the studio will confirm availability.</dd>
              </div>
              <div>
                <dt>Training fee</dt>
                <dd>{training.estimatedFee !== undefined ? `${ugx(training.estimatedFee)} per session (estimate).` : 'The studio will confirm the fee when you enquire.'}</dd>
              </div>
            </dl>
          </aside>
        </div>
      </article>
    </SiteLayout>
  )
}
