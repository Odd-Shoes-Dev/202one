import { eventPackages } from './event-quote'

type TrainingPackage = {
  slug: string
  title: string
  description: string
  image: string
  imageAlt: string
  overview: string
  topics: string[]
  audience: string
  outcomes: string[]
  duration?: string
  estimatedFee?: number
}

export const trainingPackages: TrainingPackage[] = [
  {
    slug: 'music-learning',
    title: 'Music Learning',
    description: 'Develop musical skills through rhythm, instruments, listening and practical sessions.',
    image: '/images/training/music-learning.webp',
    imageAlt: 'A musician’s hands playing an acoustic guitar',
    overview: 'Build confidence with an instrument through guided exercises in timing, listening and playing. Bring a piece you want to practise or start with a simple musical pattern.',
    topics: ['Keeping time and recognising rhythmic patterns', 'Listening for melody, phrasing and changes in a piece', 'Basic instrument technique and structured practice'],
    audience: 'Beginners and returning musicians who want to build confidence and develop a regular practice routine.',
    outcomes: ['Play a short musical pattern in time.', 'Use listening exercises and a simple routine to guide your practice.'],
    duration: 'One hour',
    estimatedFee: eventPackages[0].items[0].price,
  },
  {
    slug: 'music-production',
    title: 'Music Production',
    description: 'Learn beat making, audio recording, mixing, mastering and music production software.',
    image: '/images/studio/audio.webp',
    imageAlt: 'A producer working at an audio mixing console',
    overview: 'Work through the stages of making a track, from arranging a beat and recording a take to balancing the mix and preparing it for export.',
    topics: ['Beat making, arrangement and music production software', 'Microphone setup, recording levels and editing takes', 'Mixing with EQ and compression, plus mastering fundamentals'],
    audience: 'Artists, recording beginners and aspiring producers who want to develop their own tracks.',
    outcomes: ['Arrange a short track and record or import audio into a project.', 'Balance a basic mix and export a listening copy.'],
  },
  {
    slug: 'coding-software-development',
    title: 'Coding & Software Development',
    description: 'Learn programming fundamentals, website development, mobile applications and practical software development.',
    image: '/images/training/software-development.webp',
    imageAlt: 'A laptop showing source code in a text editor',
    overview: 'Learn how to break an idea into small, testable parts. Practise writing code and apply it to a small web project while exploring how mobile apps are built.',
    topics: ['Variables, functions, conditional logic and debugging', 'Web page structure, styling and interaction', 'Mobile app structure, testing and the steps in building a software project'],
    audience: 'Students, first-time programmers and self-taught learners who want hands-on practice with a small project.',
    outcomes: ['Build a simple interactive web page and explain how it works.', 'Find and fix a basic bug and outline the screens for a simple mobile app.'],
  },
  {
    slug: 'photography-videography',
    title: 'Photography & Videography',
    description: 'Master camera operation, lighting, composition, filming and visual storytelling.',
    image: '/images/home/film.webp',
    imageAlt: 'A camera operator adjusting a cinema camera',
    overview: 'Plan and shoot a short visual story. Use practical camera and lighting exercises to see how framing, movement and exposure change what the audience notices.',
    topics: ['Camera settings, exposure and focus', 'Composition, framing and practical lighting setups', 'Shot planning, filming and sequencing for visual storytelling'],
    audience: 'New photographers, filmmakers and creators who want more control over the images they capture.',
    outcomes: ['Expose and light a subject for a still or moving image.', 'Plan a shot list and capture material for a short visual sequence.'],
  },
  {
    slug: 'graphic-design',
    title: 'Graphic Design',
    description: 'Explore visual communication, branding, typography, poster design and digital design tools.',
    image: '/images/home/design.webp',
    imageAlt: 'A designer working on a colourful digital layout',
    overview: 'Turn a short brief into a finished design. Explore how type, colour and layout can communicate a message and give a brand a recognisable visual identity.',
    topics: ['Typography, colour and visual hierarchy', 'Brand references, layout and poster design', 'Digital design tools and exporting for screen or print'],
    audience: 'Aspiring designers, students and creators who make visuals for projects, events or small businesses.',
    outcomes: ['Develop a poster or digital graphic from a brief.', 'Explain your type and layout choices and prepare the file for its intended use.'],
  },
  {
    slug: 'video-editing-content-creation',
    title: 'Video Editing & Content Creation',
    description: 'Develop practical skills in video editing, motion graphics, storytelling and digital content creation.',
    image: '/images/studio/work.webp',
    imageAlt: 'A video editing workstation with a timeline on screen',
    overview: 'Take a short video from raw footage to a finished cut. Practise organising clips, shaping a story and adapting the edit for a digital audience.',
    topics: ['Editing timelines, pacing and basic audio cleanup', 'Titles, captions and introductory motion graphics', 'Story structure, platform formats and export settings'],
    audience: 'Beginner editors, independent creators and teams producing videos for online platforms.',
    outcomes: ['Edit and finish a short video with clear audio and titles.', 'Export versions suited to different screen formats.'],
  },
]

export function findTrainingPackage(slug: unknown) {
  return trainingPackages.find((training) => training.slug === slug)
}

export type TrainingCard = Pick<TrainingPackage, 'slug' | 'title' | 'description' | 'image' | 'imageAlt'>

export const trainingGroups = [
  {
    slug: 'music-sound-engineering',
    title: 'Music & Sound Engineering',
    description: 'Build practical skills in music, recording, mixing and sound production.',
    image: '/images/studio/audio.webp',
    imageAlt: 'A producer working at an audio mixing console',
    courses: ['music-learning', 'music-production'],
  },
  {
    slug: 'digital-media-production',
    title: 'Digital Media Production',
    description: 'Learn photography, filming, video editing and digital storytelling.',
    image: '/images/home/film.webp',
    imageAlt: 'A camera operator adjusting a cinema camera',
    courses: ['photography-videography', 'video-editing-content-creation'],
  },
] satisfies Array<TrainingCard & { courses: string[] }>

export const trainingCatalog: TrainingCard[] = [
  ...trainingGroups,
  ...trainingPackages.filter(({ slug }) => slug === 'coding-software-development' || slug === 'graphic-design'),
]

export function findTrainingGroup(slug: string) {
  return trainingGroups.find((group) => group.slug === slug)
}
