import { ArrowRight, Camera, Clapperboard, Film, MicVocal, Music, Palette, SlidersHorizontal, Video, Waves, type LucideIcon } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { categories, projects, type CategorySlug, type PortfolioProject } from '@/lib/portfolio'
import { bookingHref, type StudioAddon } from '@/lib/studio-quote'
import SitePage from './SitePage'
import WorkGrid from './WorkGrid'
import WorkSectionNav from './WorkSectionNav'
import site from './Site.module.css'
import styles from './WorkCategory.module.css'

const sectionIcons = {
  'visual-arts': Camera,
  production: Video,
  'post-production': Clapperboard,
  'still-motion': Palette,
  'motion-graphics': Film,
  'sound-engineering': SlidersHorizontal,
  'sound-design': Waves,
  'music-production': Music,
  'audio-production': MicVocal,
  'event-videography': Video,
  'event-photography': Camera,
} satisfies Record<StudioAddon, LucideIcon>

function Project({ project }: { project: PortfolioProject }) {
  const { media, title } = project
  return (
    <article className={styles.project}>
      <h3>{title}</h3>
      <p>{project.description}</p>
      {media.type === 'gallery' && (
        <div className={styles.gallery}>
          {media.images.map((image) => <Image key={image.src} {...image} alt={image.alt} sizes="(max-width: 640px) 100vw, 35vw" />)}
        </div>
      )}
      {media.type === 'video' && (
        <video controls playsInline preload="none" src={media.src} poster={media.poster} aria-label={title}>
          <track kind="captions" srcLang="en" label="English" src={media.captions} />
          <a href={media.src}>Open video</a>
        </video>
      )}
      {media.type === 'audio' && (
        <>
          <audio controls preload="none" src={media.src} aria-label={title}>
            <a href={media.src}>Open audio</a>
          </audio>
          {media.transcript && (
            <details>
              <summary>Transcript</summary>
              <p>{media.transcript}</p>
            </details>
          )}
        </>
      )}
    </article>
  )
}

export default function WorkCategory({ slug }: { slug: CategorySlug }) {
  const category = categories[slug]
  const sections = category.sections.map((section) => ({
    ...section,
    projects: projects.filter((project) => project.sections.includes(section.id)),
  }))

  return (
    <SitePage title={category.title} description={category.description} image={category.image}
      actions={slug === 'videography-photography' || slug === 'audio-video-services'
        ? <Link href="/events#photography-packages" className={site.primaryButton}>View coverage packages</Link>
        : undefined}
    >
      <WorkSectionNav sections={sections.map(({ id, title }) => ({ id, title }))} />
      <div className={styles.services}>
        {sections.map(({ id, title, description, projects }) => {
          const Icon = sectionIcons[id]

          return (
            <section className={styles.service} id={id} key={id} aria-labelledby={`${id}-heading`}>
              <h2 id={`${id}-heading`}><Icon aria-hidden="true" /><span>{title}</span></h2>
              <p>{description}</p>
              <Link className={styles.customize} href={bookingHref({ tier: 'services', hours: 1, extras: [id] })}>
                <span>Customize {title}</span><ArrowRight aria-hidden="true" />
              </Link>
              {projects.length > 0 && (
                <div className={styles.projects}>
                  {projects.map((project) => <Project key={project.id} project={project} />)}
                </div>
              )}
            </section>
          )
        })}
      </div>
      <section className={`${site.altSection} ${site.section}`} aria-labelledby="related-work">
        <div className={site.container}>
          <div className={site.sectionHeading}>
            <h2 id="related-work">Explore more sections</h2>
          </div>
          <WorkGrid exclude={slug} />
        </div>
      </section>
    </SitePage>
  )
}
