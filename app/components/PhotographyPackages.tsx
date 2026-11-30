import Link from 'next/link'
import ServiceCard from './ServiceCard'
import ServiceDetails from './ServiceDetails'
import styles from './Site.module.css'
import catalog from './Services.module.css'
import { photographyPackages } from '@/lib/photography-packages'
import { ugx } from '@/lib/studio-quote'
import type { ServiceImage } from '@/lib/service-images'

const coverageTiers = [...new Set(photographyPackages.flatMap(({ packages }) => packages.map(({ name }) => name)))]

export default function PhotographyPackages() {
  return (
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
  )
}
