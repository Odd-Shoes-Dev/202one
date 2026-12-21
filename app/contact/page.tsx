import { CalendarDays, MapPin } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import ContactForm from '@/app/components/ContactForm'
import SitePage from '@/app/components/SitePage'
import StudioLocation from '@/app/components/StudioLocation'
import { photographyPackages } from '@/lib/photography-packages'
import styles from './page.module.css'

export const metadata: Metadata = {
  title: 'Contact | 202One Studio',
  description: 'Contact 202One Studio or get directions to our studio in Mbarara, Uganda.',
}

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ package?: string | string[] }> }) {
  const { package: packageId } = await searchParams
  const packageEnquiry = photographyPackages.flatMap(({ id, title, packages }) =>
    packages.map(({ name }) => ({ id: `${id}-${name.toLowerCase()}`, label: `${title.replace(' Packages', '')} ${name}` })),
  ).find(({ id }) => packageId === id)?.label
  const email = process.env.STUDIO_EMAIL?.trim() || process.env.STUDIO_CONTACT_EMAIL
  const phone = process.env.STUDIO_CONTACT_PHONE

  return (
    <SitePage title="Contact" image="about" description="Talk to us about your project, check booking options, or find the studio in Mbarara.">
      <div className={styles.columns}>
        <section aria-labelledby="contact-options">
          <header>
            <h2 id="contact-options">Talk to 202One</h2>
            <p>Ask about private rooms, student sessions, production, or event coverage.</p>
          </header>
          <div className={styles.enquiry}>
            {(email || phone) && (
              <div className={styles.contactDetails}>
                {email && <a href={`mailto:${email}`}>{email}</a>}
                {phone && <a href={`tel:${phone.replace(/[^+\d]/g, '')}`}>{phone}</a>}
              </div>
            )}
            <ContactForm key={packageEnquiry} packageEnquiry={packageEnquiry} />
            <nav className={styles.links} aria-label="Studio booking and location">
              <Link href="/book#booking-flow"><CalendarDays aria-hidden="true" /> Choose a studio package</Link>
              <a href="#location"><MapPin aria-hidden="true" /> Find the studio</a>
            </nav>
          </div>
        </section>
        <StudioLocation />
      </div>
    </SitePage>
  )
}
