import type { Metadata } from 'next'
import SitePage from '@/app/components/SitePage'
import { trainingCatalog } from '@/lib/training'
import TrainingGrid from './TrainingGrid'
import styles from './page.module.css'

const description = 'Develop practical skills in music, technology, design and digital media.'

export const metadata: Metadata = { title: 'Learn from Us | 202One Studio', description }

export default function LearnPage() {
  return (
    <SitePage title="Learn from Us" image="training" description={description}>
      <section id="training-packages" className={styles.container} aria-labelledby="training-heading">
        <header className={styles.intro}>
          <h2 id="training-heading">Training packages</h2>
          <p>Develop your creative and technical skills through practical, hands-on training. Choose a training package and tell us when you would like to get started.</p>
        </header>
        <TrainingGrid items={trainingCatalog} heading="h3" />
        <p className={styles.photoCredit}>
          <a href="https://commons.wikimedia.org/wiki/File:Copyright_and_Creative_Commons_Training_at_Art%2BFeminism_Uganda_2025_01.jpg">Hero photograph by Martinkagweri at an Art+Feminism Uganda workshop</a>
          {' · '}
          <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>
          {' · Resized and adjusted for display'}
        </p>
      </section>
    </SitePage>
  )
}
