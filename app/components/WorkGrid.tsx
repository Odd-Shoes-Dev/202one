import { ArrowRight, AudioLines, Camera, Clapperboard, Palette, type LucideIcon } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { categories, type CategorySlug } from '@/lib/portfolio'
import { studioImage } from './SitePage'
import styles from './Site.module.css'

const categoryIcons = {
  'videography-photography': Camera,
  graphics: Palette,
  audio: AudioLines,
  'audio-video-services': Clapperboard,
} satisfies Record<CategorySlug, LucideIcon>

export default function WorkGrid({ exclude, showExploreAction = false }: { exclude?: CategorySlug; showExploreAction?: boolean }) {
  return (
    <div className={showExploreAction ? styles.creativeServicesGrid : styles.workGrid}>
      {Object.entries(categories).filter(([slug]) => slug !== exclude).map(([slug, category]) => {
        const Icon = categoryIcons[slug as CategorySlug]
        const href = `/work/${slug}`
        const image = <Image src={studioImage(category.image)} alt="" fill unoptimized />

        if (showExploreAction) {
          const descriptionId = `creative-service-${slug}-description`

          return (
            <Link
              href={href}
              key={slug}
              className={styles.creativeServicesCard}
              aria-label={`Explore service — ${category.title}`}
              aria-describedby={descriptionId}
            >
              <div className={styles.creativeServicesImage}>{image}</div>
              <h3 className={styles.creativeServicesTitle}>
                <Icon aria-hidden="true" />
                <span>{category.title}</span>
              </h3>
              <p id={descriptionId}>{category.description}</p>
              <span className={styles.creativeServicesAction}>
                Explore service <ArrowRight aria-hidden="true" />
              </span>
            </Link>
          )
        }

        return (
          <Link href={href} key={slug} className={styles.workCard}>
            <div className={styles.workImage}>
              {image}
            </div>
            <div className={styles.workCardContent}>
              <h3 className={styles.iconLabel}>
                <Icon aria-hidden="true" /> {category.title}
              </h3>
              <p>{category.description}</p>
            </div>
          </Link>
        )
      })}
    </div>
  )
}
