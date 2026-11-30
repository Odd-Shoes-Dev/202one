import Image from 'next/image'
import type { ReactNode } from 'react'
import { serviceImages, type ServiceImage } from '@/lib/service-images'
import styles from './Services.module.css'

export default function ServiceCard({ image, children }: { image: ServiceImage; children: ReactNode }) {
  return (
    <article className={styles.card}>
      <div className={styles.cardImage}>
        <Image
          src={serviceImages[image]}
          alt=""
          fill
          unoptimized
          sizes="(max-width: 560px) 93vw, (max-width: 896px) 46vw, 31vw"
        />
      </div>
      <div className={styles.cardContent}>{children}</div>
    </article>
  )
}
