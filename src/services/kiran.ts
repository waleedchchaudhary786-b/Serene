/* What Kiran notices. Now and then (never more than one note a visit, and each note at most once a day) Kiran says
   something small about your day on Serene: that it is late, that a program step is waiting, that your garden grew.
   Nothing here is sent anywhere; it is all read from what is already kept on this device. */
import { local } from './store'
import { summary } from './practice'
import { gardenFor } from './garden'
import { recapToOffer, MONTHS } from './mirror'
import { active, stateOf } from './programs'
import { programById } from '../data/programs'
import type { Expression } from './buddyMood'

export type Note = { id: string; text: string; e: Expression; to?: string; state?: unknown; act?: 'reset'; label?: string }
const pad = (n: number) => String(n).padStart(2, '0')
const day = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

/** The note for right now, if there is one worth saying. */
export function noteNow(now = new Date()): Note | null {
  const seen = local.get<Record<string, string>>('kiran-seen', {})
  const fresh = (n: Note | null) => (n && seen[n.id] !== day(now) ? n : null)
  const h = now.getHours()
  const s = summary()
  const log = local.get<Record<string, string[]>>('practice', {})
  const lastDay = Object.keys(log).filter((k) => log[k]?.length && k < day(now)).sort().pop()
  const gap = lastDay ? Math.round((new Date(day(now) + 'T12:00').getTime() - new Date(lastDay + 'T12:00').getTime()) / 864e5) : 0
  const offer = recapToOffer(now)
  const prog = active().find((id) => stateOf(id).openToday)

  const list: (Note | null)[] = [
    h >= 23 || h < 5 ? { id: 'late', e: 'sleepy', text: 'It’s late. Whatever is still on your mind can wait until morning. Want something soft to fall asleep to?', to: '/toolkit', state: { tool: 'sound' }, label: 'Calming sounds' } : null,
    offer ? { id: `recap-${offer.month}`, e: 'joy', text: `Your ${MONTHS[offer.month]} recap is ready. Want to look back on it together?`, to: '/mirror', label: 'See my recap' } : null,
    prog ? { id: `prog-${prog}`, e: 'curious', text: `Step ${stateOf(prog).done + 1} of ${programById(prog)!.title} ${programById(prog)!.accent} is ready whenever you are.`, to: `/programs/${prog}`, label: 'Open it' } : null,
    gap >= 3 ? { id: 'back', e: 'happy', text: 'Welcome back. There is nothing to catch up on. We just start from where you are.' } : null,
    s.litToday && gardenFor(now).grewToday ? { id: 'garden', e: 'joy', text: 'Your garden grew today. I saw it happen.', to: '/progress', label: 'Have a look' } : null,
    s.litToday && s.streak >= 3 ? { id: 'streak', e: 'happy', text: `${s.streak} days in a row now. Quietly proud of you.` } : null,
    !s.litToday && s.streak > 0 && h >= 18 ? { id: 'flame', e: 'caring', text: 'One small thing keeps your flame going tonight. A single slow minute is enough.', act: 'reset', label: 'Breathe with me' } : null,
    h >= 5 && h < 11 ? { id: 'morning', e: 'happy', text: 'Morning. One slow breath before the day begins?', act: 'reset', label: 'Breathe with me' } : null,
  ]
  for (const n of list) { const f = fresh(n); if (f) return f }
  return null
}

export function markSeen(id: string) {
  const seen = local.get<Record<string, string>>('kiran-seen', {})
  seen[id] = day(); local.set('kiran-seen', seen)
}
