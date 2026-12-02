/* One mood for every copy of the companion's face: the full chat, the corner button, the popup and the small faces
   beside replies all change colour and expression together. Kept for this visit only. */
import { useSyncExternalStore } from 'react'

export type Mood = { level: number | null; crisis: boolean }
const KEY = 'sukoon-buddy-mood'
const subs = new Set<() => void>()
let mood: Mood = (() => { try { return { level: null, crisis: false, ...JSON.parse(sessionStorage.getItem(KEY) || '{}') } } catch { return { level: null, crisis: false } } })()

export function setMood(patch: Partial<Mood>) {
  mood = { ...mood, ...patch }
  try { sessionStorage.setItem(KEY, JSON.stringify(mood)) } catch { /* private mode */ }
  subs.forEach((f) => f())
}
export function useMood() {
  return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => mood, () => mood)
}

/** The face's colour for a check-in level: sage when light, amber in the middle, clay and brick when heavy. */
export const tintFor = (level: number | null) => level === null ? null : level <= 3 ? '#7fb5a3' : level <= 6 ? '#d49a4a' : level <= 8 ? '#c98b6b' : '#b04a2e'
export type Expression = 'happy' | 'calm' | 'sad' | 'thinking'
