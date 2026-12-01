import { ArrowUpRight } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import site from '@/app/components/Site.module.css'
import type { TrainingCard } from '@/lib/training'
import styles from './page.module.css'

export default function TrainingGrid({ items, heading: Heading }: { items: TrainingCard[]; heading: 'h2' | 'h3' }) {
  return (
    <div className={styles.grid}>
      {items.map(({ slug, title, description, image, imageAlt }) => (
        <article key={slug} className={styles.package}>
          <div className={styles.photo}>
            <Image
              src={image}
              alt={imageAlt}
              fill
              sizes="(min-width: 82rem) 612px, (min-width: 43rem) 48vw, 94vw"
            />
          </div>
          <div className={styles.packageCopy}>
            <Heading className={styles.packageTitle}>{title}</Heading>
            <p>{description}</p>
            <Link
              href={`/learn/${slug}`}
              className={`${site.primaryButton} ${styles.explore}`}
              aria-label={`Explore training: ${title}`}
            >
              Explore training <ArrowUpRight aria-hidden="true" />
            </Link>
          </div>
        </article>
      ))}
    </div>
  )
}
