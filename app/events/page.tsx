import type { Metadata } from 'next'
import Link from 'next/link'
import EventPackages from '@/app/components/EventPackages'
import PhotographyPackages from '@/app/components/PhotographyPackages'
import SitePage from '@/app/components/SitePage'
import styles from '@/app/components/Site.module.css'
import { readEventItems } from '@/lib/event-quote'

export const metadata: Metadata = {
  title: 'Events | 202One Studio',
  description: 'Explore photography, videography, drone coverage and live sound for events in Mbarara.',
}

export default async function EventsPage({ searchParams }: { searchParams: Promise<{ event?: string | string[] }> }) {
  const { event } = await searchParams
  const selected = readEventItems(event).map(({ id }) => id)

  return (
    <SitePage
      title="Events"
      image="events"
      description="Plan coverage for an introduction, wedding, performance or other event with 202One Studio."
      actions={<>
        <Link href="#photography-packages" className={styles.primaryButton}>View coverage packages</Link>
        <Link href="#event-quote" className={styles.outlineButton}>Build an event quote</Link>
      </>}
    >
      <PhotographyPackages />
      <EventPackages key={selected.join(',')} initialItems={selected} sectionId="event-quote" photographyHref="#photography-packages" />
    </SitePage>
  )
}
