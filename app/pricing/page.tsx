import { studioCatalog } from '@/lib/studio-catalog'
import type { Metadata } from 'next'
import Link from 'next/link'
import SitePage from '@/app/components/SitePage'
import StudioPriceBuilder from '@/app/components/StudioPriceBuilder'
import styles from '@/app/components/Site.module.css'

export const metadata: Metadata = {
  title: 'Build Your Price | 202One Studio',
  description: 'Build a custom package for studio time, creative services, and event coverage in Mbarara.',
}

export default async function PricingPage() {
  return (
    <SitePage
      title="Build Your Price"
      image="pricing"
      description="Choose your studio time and the creative services you need. See the total before you book."
      actions={<Link href="#booking-flow" className={styles.primaryButton}>Build a package</Link>}
    >
      <StudioPriceBuilder catalog={await studioCatalog()} />
    </SitePage>
  )
}
