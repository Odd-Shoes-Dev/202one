import type { Metadata } from 'next'
import Link from 'next/link'
import ServiceCard from '@/app/components/ServiceCard'
import ServiceDetails from '@/app/components/ServiceDetails'
import SitePage from '@/app/components/SitePage'
import styles from '@/app/components/Site.module.css'
import catalog from '@/app/components/Services.module.css'
import { eventPackages, type EventItem } from '@/lib/event-quote'
import { photographyPackages } from '@/lib/photography-packages'
import { categories } from '@/lib/portfolio'
import { addons, bookingHref, plans, ugx } from '@/lib/studio-quote'
import type { ServiceImage } from '@/lib/service-images'

export const metadata: Metadata = {
  title: 'Studio Services | 202One Studio',
  description: 'Explore studio hire, recording, film, photography, design and event coverage at 202One Studio in Mbarara.',
}

const studioPlans = ['space', 'session', 'production'] as const
const musicLesson = eventPackages[0].items[0]
const extraEventServices = eventPackages.flatMap(({ items }) => Array.from<EventItem>(items))
  .filter(({ id }) => id !== musicLesson.id && !Object.hasOwn(addons, id))
const coverageTiers = [...new Set(photographyPackages.flatMap(({ packages }) => packages.map(({ name }) => name)))]

export default function WorkPage() {
  return (
    <SitePage
      title="Studio Services"
      image="work"
      description="Book studio time, work with our creative team, or plan coverage for your event."
      actions={<Link href="#work-categories" className={styles.primaryButton}>Browse services</Link>}
    >
      <section className={`${styles.section} ${styles.container}`} aria-labelledby="work-categories">
        <div className={styles.sectionHeading}>
          <div>
            <h2 id="work-categories">Services offered</h2>
            <p>Photos are illustrative.</p>
          </div>
          <Link href="#photography-packages" className={styles.textLink}>Photography &amp; Videography Packages</Link>
        </div>
        <div className={catalog.catalog}>
          <section className={catalog.group} aria-labelledby="studio-time-services">
            <h3 className={catalog.groupTitle} id="studio-time-services">Studio time</h3>
            <div className={catalog.grid}>
              {studioPlans.map((tier) => {
                const plan = plans[tier]
                return (
                  <ServiceCard key={tier} image={tier === 'production' ? 'studio-production' : tier}>
                    <h4>{plan.title}</h4>
                    <p>{plan.description}</p>
                    <ServiceDetails title={plan.title}>
                      <p>{plan.description}</p>
                      <p className={catalog.price}>{ugx(plan.hourly)} <small>per hour</small></p>
                      <Link href={bookingHref({ tier, hours: 1, extras: [] })} className={styles.primaryButton}>Choose this service</Link>
                    </ServiceDetails>
                  </ServiceCard>
                )
              })}
            </div>
          </section>
          {Object.entries(categories).map(([slug, category]) => (
            <section key={slug} className={catalog.group} aria-labelledby={slug}>
              <h3 className={catalog.groupTitle} id={slug}>{category.title}</h3>
              <div className={catalog.grid}>
                {category.sections.map(({ id, description }) => {
                  const service = addons[id]
                  return (
                    <ServiceCard key={id} image={id}>
                      <h4>{service.title}</h4>
                      <p>{description}</p>
                      <ServiceDetails title={service.title}>
                        <p>{description}</p>
                        <p className={catalog.price}>{ugx(service.price)}</p>
                        <Link href={bookingHref({ tier: 'services', hours: 1, extras: [id] })} className={styles.primaryButton}>Choose this service</Link>
                        <Link href={`/work/${slug}#${id}`} className={styles.textLink}>Explore this service</Link>
                      </ServiceDetails>
                    </ServiceCard>
                  )
                })}
              </div>
            </section>
          ))}
          <section className={catalog.group} aria-labelledby="event-coverage-services">
            <h3 className={catalog.groupTitle} id="event-coverage-services">Event coverage</h3>
            <div className={catalog.grid}>
              {extraEventServices.map(({ id, title, description, price }) => (
                <ServiceCard key={id} image={id}>
                  <h4>{title}</h4>
                  <p>{description}</p>
                  <ServiceDetails title={title}>
                    <p>{description}</p>
                    <p className={catalog.price}>{ugx(price)} <small>estimated</small></p>
                    <Link href={`/book?event=${id}#events`} className={styles.primaryButton}>Add to event quote</Link>
                  </ServiceDetails>
                </ServiceCard>
              ))}
            </div>
          </section>
          <section className={catalog.group} aria-labelledby="training-services">
            <h3 className={catalog.groupTitle} id="training-services">Training</h3>
            <div className={catalog.grid}>
              <ServiceCard image={musicLesson.id}>
                <h4>{musicLesson.title}</h4>
                <p>{musicLesson.description}</p>
                <ServiceDetails title={musicLesson.title}>
                  <p>{musicLesson.description}</p>
                  <p className={catalog.price}>{ugx(musicLesson.price)} <small>estimated per session</small></p>
                  <Link href="/learn#training-packages" className={styles.primaryButton}>Explore training</Link>
                </ServiceDetails>
              </ServiceCard>
            </div>
          </section>
        </div>
      </section>
      <section id="photography-packages" className={`${styles.section} ${styles.container} ${styles.altSection}`} aria-labelledby="photography-heading">
        <div className={styles.sectionHeading}>
          <h2 id="photography-heading">Photography &amp; Videography Packages</h2>
          <ServiceDetails title="Package price summary" buttonLabel="Compare packages">
            <div className={catalog.tableScroll}>
              <table className={catalog.comparison}>
                <thead>
                  <tr>
                    <th scope="col">Package</th>
                    {photographyPackages.map(({ id, title }) => <th key={id} scope="col">{title.replace(' Packages', '')}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {coverageTiers.map((tier) => (
                    <tr key={tier}>
                      <th scope="row">{tier}</th>
                      {photographyPackages.map(({ id, packages }) => {
                        const item = packages.find(({ name }) => name === tier)
                        return <td key={id}>{item ? ugx(item.price) : '—'}</td>
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </ServiceDetails>
        </div>
        <div className={catalog.catalog}>
          {photographyPackages.map(({ id, title, packages }) => (
            <section key={id} className={catalog.group} aria-labelledby={id}>
              <h3 className={catalog.groupTitle} id={id}>{title}</h3>
              <div className={catalog.grid}>
                {packages.map((item) => (
                  <ServiceCard key={item.name} image={`${id}-${item.name.toLowerCase()}` as ServiceImage}>
                    <h4>{item.name} Package</h4>
                    <p>{item.summary}</p>
                    <ServiceDetails title={`${title.replace(' Packages', '')} · ${item.name}`}>
                      <p className={catalog.price}>{ugx(item.price)}</p>
                      <div className={catalog.included}>
                        <div>
                          <h4>Coverage</h4>
                          <ul>{item.coverage.map((entry) => <li key={entry}>{entry}</li>)}</ul>
                        </div>
                        <div>
                          <h4>Deliverables</h4>
                          <ul>{item.deliverables.map((entry) => <li key={entry}>{entry}</li>)}</ul>
                        </div>
                      </div>
                      <Link href={`/contact?package=${id}-${item.name.toLowerCase()}#contact-options`} className={styles.primaryButton}>Enquire about this package</Link>
                    </ServiceDetails>
                  </ServiceCard>
                ))}
              </div>
            </section>
          ))}
        </div>
      </section>
    </SitePage>
  )
}
