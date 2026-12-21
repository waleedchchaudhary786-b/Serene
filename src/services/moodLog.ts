/* A private record of the arrival check-ins: one answer per day, kept only on this device (erased with "Erase everything").
   It lets the companion say welcome back with a little context, and lets Your space show the last week. */
import { local } from './store'

export type MoodEntry = { day: string; level: number; label: string }
const KEY = 'mood-log'
// the local calendar day, so a late-night answer counts for that night, not for UTC's day
const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

export function logMood(level: number, label: string) {
  const all = local.get<MoodEntry[]>(KEY, []).filter((e) => e.day !== dayKey())
  all.push({ day: dayKey(), level, label })
  local.set(KEY, all.slice(-400)) // about a year, so the mirror and monthly recaps have something to look back on
}

/** The last n days, oldest first, with null for days without an answer. */
export function lastDays(n = 7): { day: Date; entry: MoodEntry | null }[] {
  const all = local.get<MoodEntry[]>(KEY, [])
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (n - 1 - i))
    return { day: d, entry: all.find((e) => e.day === dayKey(d)) ?? null }
  })
}

/** What they said the last time they answered, before today. */
export function lastAnswer(): MoodEntry | null {
  const all = local.get<MoodEntry[]>(KEY, []).filter((e) => e.day !== dayKey())
  return all.length ? all[all.length - 1] : null
}

/** The face that matches an answer, for small faces in the week view. */
export const faceFor = (level: number) => (level <= 2 ? 'joy' : level <= 4 ? 'happy' : level <= 6 ? 'calm' : level <= 8 ? 'sad' : 'caring') as 'joy' | 'happy' | 'calm' | 'sad' | 'caring'
