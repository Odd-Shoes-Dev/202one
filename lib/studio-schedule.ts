type StudioSlot = {
  date: string
  start: number
  hours: number
}

export function studioToday(now = Date.now()) {
  return new Date(now + 3 * 60 * 60 * 1000).toISOString().slice(0, 10)
}

export function studioTime(hour: number) {
  return `${String(hour).padStart(2, '0')}:00`
}

export function isBookableTime(slot: StudioSlot, now = Date.now()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(slot.date) || !Number.isInteger(slot.start) || !Number.isInteger(slot.hours)) return false
  if (slot.start < 9 || slot.hours < 1 || slot.hours > 8 || slot.start + slot.hours > 19) return false
  const timestamp = Date.parse(`${slot.date}T${studioTime(slot.start)}:00+03:00`)
  return Number.isFinite(timestamp) && studioToday(timestamp) === slot.date && timestamp > now
}
