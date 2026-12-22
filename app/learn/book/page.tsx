import { ArrowLeft } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import ContactForm from '@/app/components/ContactForm'
import { SiteLayout } from '@/app/components/SitePage'
import { studioToday } from '@/lib/studio-schedule'
import { findTrainingPackage, trainingPackages } from '@/lib/training'
import styles from '../page.module.css'

export const metadata: Metadata = {
  title: 'Book a Training Session | 202One Studio',
  description: 'Request a training package and a preferred date and time at 202One Studio in Mbarara.',
}

const options = trainingPackages.map(({ slug, title }) => ({ slug, title }))

export default async function TrainingBookingPage({
  searchParams,
}: { searchParams: Promise<{ package?: string | string[] }> }) {
  const selected = findTrainingPackage((await searchParams).package)
  return (
    <SiteLayout>
      <section className={`${styles.container} ${styles.booking}`} aria-labelledby="book-training">
        <Link href={selected ? `/learn/${selected.slug}` : '/learn#training-packages'} className={styles.back}>
          <ArrowLeft aria-hidden="true" /> {selected ? selected.title : 'All training packages'}
        </Link>
        <header className={styles.intro}>
          <h1 id="book-training">Book a training session</h1>
          <p>Choose a package and your preferred date and time. The studio will call or WhatsApp you to confirm availability and fees.</p>
        </header>
        <ContactForm key={selected?.slug} training={{ selected: selected?.slug, options, minDate: studioToday() }} />
      </section>
    </SiteLayout>
  )
}
