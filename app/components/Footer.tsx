import Link from 'next/link'
import { categories } from '@/lib/portfolio'
import FeedbackButton from './FeedbackButton'
import styles from './Footer.module.css'

export default function Footer() {
  const phone = (process.env.STUDIO_CONTACT_PHONE || '+256200913432').trim()
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.top}>
          <div className={styles.identity}>
            <Link href="/" className={styles.logo} aria-label="202One Studio home">202<span>One</span></Link>
            <p>Raised here. Sent everywhere.</p>
            <p>Mbarara, Uganda</p>
            <a className={styles.email} href={`tel:${phone.replace(/[^+\d]/g, '')}`}>{phone}</a>
            <a className={styles.email} href="mailto:info@blueoxkampus.com">info@blueoxkampus.com</a>
          </div>
          <nav className={styles.links} aria-label="Services and studio links">
            <div>
              <h2>Services</h2>
              {Object.entries(categories).map(([slug, category]) => (
                <Link key={slug} href={`/work/${slug}`}>{category.title}</Link>
              ))}
            </div>
            <div>
              <h2>Studio</h2>
              <Link href="/studio">The Space</Link>
              <Link href="/live-sessions">Live Sessions</Link>
              <Link href="/events">Events</Link>
              <Link href="/pricing">Pricing</Link>
              <Link href="/learn">Learn from Us</Link>
              <Link href="/book">Book the Studio</Link>
            </div>
            <div>
              <h2>202One</h2>
              <Link href="/about">About</Link>
              <Link href="/community">Community</Link>
              <Link href="/contact">Contact</Link>
              <Link href="/contact#location">Find the studio</Link>
              <FeedbackButton />
            </div>
          </nav>
        </div>
        <p className={styles.copyright}>© 202One Studio</p>
      </div>
    </footer>
  )
}
