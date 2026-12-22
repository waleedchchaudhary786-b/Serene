/* Pick up where you left off. The last room or guide someone was reading is kept on this phone only, so the home
   page can offer a way back the next time they come. Only reading rooms count: the crisis page, the staff room and
   the home page are never offered, and an offer goes away after two weeks or once it is dismissed. */

export type Spot = { to: string; state?: Record<string, string>; title: string; sub?: string; at: number }

const K = 'sukoon:resume'
const ROOMS: Record<string, string> = {
  '/understand': 'Understand', '/loop': 'The Loop', '/toolkit': 'Calm Toolkit', '/lifestyle': 'Daily Shifts',
  '/family': 'Talking with family', '/someone': 'Worried about someone', '/mirror': 'Your mirror', '/programs': 'Programs', '/care': 'Your first visit', '/topics': 'Deeper guides',
  '/community': 'Community', '/helplines': 'Helplines & care', '/check': 'Mood and worry check',
}
export const GUIDES: Record<string, string> = { thoughts: 'Suicidal thoughts', low: 'Low mood', anxiety: 'Anxiety', sleep: 'Insomnia' }

const read = (): Spot | null => { try { return JSON.parse(localStorage.getItem(K) || 'null') } catch { return null } }
const write = (s: Spot | null) => { try { if (s) localStorage.setItem(K, JSON.stringify(s)); else localStorage.removeItem(K) } catch { /* private mode */ } }

/** Note a visit to a page. Rooms not on the list are ignored. */
export function noteVisit(path: string) {
  const base = '/' + (path.split('/')[1] ?? '')
  if (!ROOMS[base]) return
  const prev = read()
  // a guide or program noted inside the room keeps its fuller name
  if (prev && prev.to === path && (prev.state || prev.sub)) { write({ ...prev, at: Date.now() }); return }
  write({ to: path, title: ROOMS[base], at: Date.now() })
}

/** A more precise spot inside a room, such as one guide in Understand or one program. */
export function noteSpot(to: string, title: string, sub: string, state?: Record<string, string>) { write({ to, title, sub, state, at: Date.now() }) }

/** What to offer on the home page: something read at least 20 minutes ago and within the last two weeks. */
export function spotToOffer(now = Date.now()): Spot | null {
  const s = read()
  if (!s || !s.to || !s.title) return null
  const age = now - s.at
  return age > 20 * 60e3 && age < 14 * 864e5 ? s : null
}

export function dropSpot() { write(null) }
