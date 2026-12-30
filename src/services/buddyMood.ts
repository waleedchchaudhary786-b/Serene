/* One mood for every copy of the companion's face: the full chat, the corner button, the popup and the small faces
   beside replies all change colour and expression together.
   Three things feed it:
   - the room you are in: each page gives the face its own colour and a greeting expression when you arrive
   - how heavy things feel: the check-in level and any sign of crisis (these win over everything else)
   - moments: a new reply (surprise), finishing a tool (joy), a hover (a wink). */
import { useSyncExternalStore } from 'react'

export type Expression =
  | 'happy' | 'calm' | 'sad' | 'thinking'      // the everyday four
  | 'curious' | 'sleepy' | 'caring' | 'joy'    // set by rooms, time of day and finishing things
  | 'surprised' | 'wink' | 'listening'         // short moments
  | 'inhale' | 'exhale'                        // breathing along in the toolkit

export type Mood = { level: number | null; crisis: boolean; page: string; arrived: number; flash: { e: Expression; until: number } | null }
const KEY = 'sukoon-buddy-mood'
const subs = new Set<() => void>()
const saved = (() => { try { return JSON.parse(sessionStorage.getItem(KEY) || '{}') as Partial<Mood> } catch { return {} } })()
let mood: Mood = { level: saved.level ?? null, crisis: saved.crisis ?? false, page: '/', arrived: 0, flash: null }
const emit = () => subs.forEach((f) => f())

export function setMood(patch: Partial<Pick<Mood, 'level' | 'crisis'>>) {
  mood = { ...mood, ...patch }
  try { sessionStorage.setItem(KEY, JSON.stringify({ level: mood.level, crisis: mood.crisis })) } catch { /* private mode */ }
  emit()
}
/** Moving to a new page: the face takes on that room's colour and greets it. */
export function arriveAt(page: string) {
  mood = { ...mood, page, arrived: performance.now() }
  emit()
  setTimeout(() => { mood = { ...mood }; emit() }, ARRIVAL_MS + 30) // settle back once the greeting is over
}
/** A short expression for a moment: a reply arriving, a tool finished. */
export function flashFace(e: Expression, ms = 1400) {
  mood = { ...mood, flash: { e, until: performance.now() + ms } }
  emit()
  setTimeout(() => { if (mood.flash && performance.now() >= mood.flash.until) { mood = { ...mood, flash: null }; emit() } }, ms + 20)
}
export function useMood() {
  return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => mood, () => mood)
}
export const ARRIVAL_MS = 1800

/* Each room's colour for the face (deep enough to read against the page), and the face it makes when you arrive. */
const ROOM: Record<string, { c: string; e: Expression }> = {
  '/': { c: '#e8955a', e: 'happy' },
  '/understand': { c: '#2f5d50', e: 'curious' },
  '/loop': { c: '#b04a2e', e: 'thinking' },
  '/toolkit': { c: '#e9a46e', e: 'calm' },
  '/lifestyle': { c: '#87a08a', e: 'happy' },
  '/community': { c: '#1f3a33', e: 'joy' },
  '/companion': { c: '#d49a4a', e: 'listening' },
  '/helplines': { c: '#c98b6b', e: 'caring' },
  '/safe': { c: '#e8955a', e: 'caring' },
  '/someone': { c: '#c98b6b', e: 'caring' },
  '/about': { c: '#6f8fae', e: 'curious' },
  '/evidence': { c: '#6f8fae', e: 'thinking' },
  '/privacy': { c: '#2f5d50', e: 'calm' },
  '/check': { c: '#6f8fae', e: 'listening' },
  '/care': { c: '#c98b6b', e: 'caring' },
  '/topics': { c: '#6f8fae', e: 'listening' },
  '/family': { c: '#c98b6b', e: 'caring' },
}
export const roomFor = (page: string) => ROOM[page] ?? (page.startsWith('/topics/') ? ROOM['/topics'] : page.startsWith('/understand/') ? ROOM['/understand'] : page === '/questions' || page.startsWith('/articles') ? ROOM['/evidence'] : ROOM['/'])

/** The face's colour for a check-in level: sage when light, amber in the middle, clay and brick when heavy. */
export const tintFor = (level: number | null) => level === null ? null : level <= 3 ? '#7fb5a3' : level <= 6 ? '#d49a4a' : level <= 8 ? '#c98b6b' : '#b04a2e'

/** Late at night the resting face grows a little sleepy, like the rest of the house. */
export const isLate = () => { const h = new Date().getHours(); return h >= 23 || h < 5 }

// lets the pilot tests show each face on demand
if (typeof window !== 'undefined') (window as unknown as { __serenFace: object }).__serenFace = { flashFace, arriveAt, setMood }
