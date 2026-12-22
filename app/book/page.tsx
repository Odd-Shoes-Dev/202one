import { studioCatalog } from '@/lib/studio-catalog'
import Link from 'next/link'
import type { Metadata } from 'next'
import EventPackages from '@/app/components/EventPackages'
import SitePage from '@/app/components/SitePage'
import StudioCheckout from '@/app/components/StudioCheckout'
import styles from '@/app/components/Site.module.css'
import { pesapalConfig } from '@/lib/pesapal'
import { bookingWhatsAppConfig } from '@/lib/booking-whatsapp'
import { readEventItems } from '@/lib/event-quote'
import { readQuote } from '@/lib/studio-quote'

export const metadata: Metadata = { title: 'Book the Studio | 202One Studio' }

export default async function BookPage({
  searchParams,
}: { searchParams: Promise<{ tier?: string | string[]; hours?: string | string[]; extras?: string | string[]; event?: string | string[] }> }) {
  const params = await searchParams
  const initial = readQuote(params)
  const eventItems = readEventItems(params.event).map(({ id }) => id)
  const paymentMode = pesapalConfig()?.environment
  const whatsappAvailable = paymentMode === 'live' && Boolean(bookingWhatsAppConfig())
  const servicesOnly = initial.tier === 'services'

  return (
    <SitePage
      title={servicesOnly ? 'Studio Services' : 'Studio Space'}
      image="booking"
      description={paymentMode
        ? 'Build your package, choose a time in Mbarara, and continue to checkout.'
        : 'Build your package and request a preferred time in Mbarara. We’ll call or WhatsApp you to confirm availability.'}
      actions={<>
        <Link href="#booking-flow" className={styles.primaryButton}>{paymentMode ? 'Start booking' : 'Request a booking'}</Link>
        {!servicesOnly && <Link href="#events" className={styles.outlineButton}>View event packages</Link>}
      </>}
    >
      <StudioCheckout catalog={await studioCatalog()} key={JSON.stringify(initial)} initial={initial} paymentMode={paymentMode} whatsappAvailable={whatsappAvailable} />
      {!servicesOnly && <EventPackages key={eventItems.join(',')} initialItems={eventItems} />}
    </SitePage>
  )
}
