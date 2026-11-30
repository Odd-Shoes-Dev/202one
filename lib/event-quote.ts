import { addons } from './studio-quote'

export const eventPackages = [
  {
    title: 'Basic',
    description: 'Start with a music lesson or simple coverage of a small event.',
    items: [
      { id: 'music-learning', title: 'Music learning', description: 'A one-hour session on rhythm, listening and practice.', price: 50000 },
      { id: 'event-photography', title: addons['event-photography'].title, description: 'Photos of guests, details and key moments.', price: addons['event-photography'].price },
    ],
  },
  {
    title: 'Standard',
    description: 'Capture the main moments and keep the sound clear.',
    items: [
      { id: 'event-videography', title: addons['event-videography'].title, description: 'Ground-level video coverage of the main moments.', price: addons['event-videography'].price },
      { id: 'live-sound', title: 'Live sound support', description: 'Microphone setup and sound mixing for the event.', price: 180000 },
    ],
  },
  {
    title: 'Premium',
    description: 'Add aerial views and a short edit to share after the event.',
    items: [
      { id: 'drone-coverage', title: 'Drone coverage', description: 'Aerial video, subject to venue clearance, weather and safe flying conditions.', price: 350000 },
      { id: 'highlight-film', title: 'Highlight film', description: 'An edited recap for social media and sharing.', price: 250000 },
    ],
  },
  {
    title: 'Enterprise',
    description: 'Plan coverage for conferences, performances and larger productions.',
    items: [
      { id: 'multi-camera', title: 'Multi-camera coverage', description: 'Multiple angles for stage programmes and key moments.', price: 650000 },
      { id: 'livestream', title: 'Livestream production', description: 'A live feed for remote viewers, subject to venue connectivity.', price: 500000 },
    ],
  },
] as const

const eventItems = eventPackages.flatMap(({ items }) => Array.from<EventItem>(items))

export type EventItem = typeof eventPackages[number]['items'][number]
export type EventItemId = EventItem['id']

export function readEventItems(value: unknown): EventItem[] {
  if (typeof value !== 'string') return []
  const ids = new Set(value.split(','))
  return eventItems.filter(({ id }) => ids.has(id))
}
