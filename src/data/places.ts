/* Every place on Serene that is worth finding, in the order the lanterns hang. The crisis page is left out on purpose:
   nobody should be nudged there. Which places someone has seen is kept on their own device. */
import { useSyncExternalStore } from 'react'
import { local } from '../services/store'

export type Place = { to: string; t: string; short?: string; s: string; bg: string; fg: string }
export const PLACES: Place[] = [
  { to: '/understand', t: 'Understand', s: 'Plain guides to heavy thoughts, low mood, anxiety and sleep.', bg: '#2f5d50', fg: '#f3ecdf' },
  { to: '/loop', t: 'The Loop', s: 'See how stress, worry and bad nights feed each other.', bg: '#b04a2e', fg: '#fff6ec' },
  { to: '/toolkit', t: 'Calm Toolkit', s: 'Six tools that work in minutes.', bg: '#e9b48c', fg: '#1d2320' },
  { to: '/lifestyle', t: 'Daily Shifts', s: 'Small habits for however much energy you have.', bg: '#c9d3c6', fg: '#1d2320' },
  { to: '/community', t: 'Community', s: 'Lanterns from people who get it.', bg: '#1f3a33', fg: '#eae5d8' },
  { to: '/companion', t: 'Companion', s: 'A quiet place to say what is on your mind.', bg: '#d49a4a', fg: '#1d2320' },
  { to: '/topics', t: 'Deeper guides', s: 'Grief, OCD, homesickness, addiction and more.', bg: '#5b3b46', fg: '#fbeee6' },
  { to: '/sitting', t: 'One sitting', s: 'Fifteen quiet minutes, and one small plan.', bg: '#c98b6b', fg: '#1d2320' },
  { to: '/programs', t: 'Programs', s: 'A small step each day for exams, Ramadan and results.', bg: '#1d2b45', fg: '#e8ecf4' },
  { to: '/check', t: 'Mood and worry check', short: 'Mood check', s: 'Two private minutes to see how you are doing.', bg: '#4e7565', fg: '#f3ecdf' },
  { to: '/family', t: 'Talking with family', short: 'Family', s: 'Words for Ammi and Abbu, myths and what is true.', bg: '#ebb78c', fg: '#1d2320' },
  { to: '/someone', t: 'Worried about someone', short: 'A friend', s: 'Five steps to help a friend or family member.', bg: '#2d4a63', fg: '#eef2ec' },
  { to: '/care', t: 'Your first visit', short: 'First visit', s: 'Who does what, questions to ask, and a note to take.', bg: '#7d6da3', fg: '#ffffff' },
  { to: '/helplines', t: 'Helplines and care', short: 'Helplines', s: 'Free, confidential people to call, and care near you.', bg: '#9c3f26', fg: '#fff6ec' },
  { to: '/mirror', t: 'Your mirror', s: 'Patterns in your days, and your hope box.', bg: '#3f3a34', fg: '#f5ecdc' },
  { to: '/progress', t: 'Your garden', s: 'It grows a little every day you come back.', bg: '#87a08a', fg: '#1d2320' },
]

const base = (path: string) => '/' + (path.split('/')[1] ?? '')
let seen: string[] = local.get<string[]>('seen-places', [])
let newest = ''
const subs = new Set<() => void>()
/** Lights the lantern of the page someone has just opened. */
export function lightPlace(path: string) {
  const b = base(path)
  if (seen.includes(b) || !PLACES.some((p) => p.to === b)) return
  seen = [...seen, b]; newest = b
  local.set('seen-places', seen); subs.forEach((f) => f())
}
export const useSeen = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => seen, () => seen)
export const getSeen = () => seen
/** The place lit most recently in this visit, so its lantern can be seen catching. */
export const justLit = () => newest

/** What to offer at the end of a page: the next place in order they have not opened, or simply the next one. */
export function nextPlace(from: string, have = seen): Place {
  const i = Math.max(0, PLACES.findIndex((p) => p.to === from)), order = [...PLACES.slice(i + 1), ...PLACES.slice(0, i)]
  return order.find((p) => !have.includes(p.to)) ?? order[0]
}
