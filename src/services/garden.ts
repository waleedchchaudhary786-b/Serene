/* The garden: slow, visible progress that never resets. It is worked out from the practice log each time, so it can't drift.
   - Every day with any practice is a day of care.
   - The first day of care plants a seed, then one more every third day of care.
   - What grows depends on what you did on the day it was planted: breathing and resets plant lavender, journal and mood plant tulips,
     sleep and habits plant moon bells, toolkit and learning plant small trees.
   - Each plant grows a stage for every three more days of care, and trees keep growing a little longer.
   - A missed day takes nothing away. Milestones add things to the garden at 7, 21, 45, 90 and 150 days of care. */
import { local } from './store'
import { KINDS, type Group, type Kind } from './practice'

export type Species = 'lavender' | 'tulip' | 'bell' | 'tree'
export const SPECIES: Record<Group, Species> = { calm: 'lavender', mood: 'tulip', rest: 'bell', learn: 'tree' }
export const SPECIES_T: Record<Species, string> = { lavender: 'lavender', tulip: 'tulips', bell: 'moon bells', tree: 'a small tree' }
export type Plant = { id: number; species: Species; group: Group; x: number; row: number; stage: number; planted: string; fresh: boolean; seed: number }
export type Feature = 'butterflies' | 'pond' | 'path' | 'oak' | 'lanterns'
export const MILESTONES: { at: number; f: Feature; t: string }[] = [
  { at: 7, f: 'butterflies', t: 'butterflies' }, { at: 21, f: 'pond', t: 'a small pond' }, { at: 45, f: 'path', t: 'a stone path' },
  { at: 90, f: 'oak', t: 'a great shade tree' }, { at: 150, f: 'lanterns', t: 'evening lanterns' },
]
export type Garden = { days: number; plants: Plant[]; features: Feature[]; nextPlantIn: number; next: (typeof MILESTONES)[number] | null; grewToday: boolean
  /** milestones with the day each was reached (null if not yet) */
  reached: { at: number; f: Feature; t: string; on: string | null }[] }

export const EVERY = 3, MAX_PLANTS = 36
export const MAX_STAGE = (s: Species) => (s === 'tree' ? 4 : 3)
const pad = (n: number) => String(n).padStart(2, '0')
const key = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

// spread plants across the bed in a fixed, natural-looking order (a low-discrepancy sequence, so they never bunch up)
const spot = (n: number) => ({ x: 0.06 + ((n * 0.618034) % 1) * 0.88, row: n % 3 })
// a steady random number per plant, so each one has its own height, lean and colour that never changes between visits
const rand = (n: number) => { const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x) }

/** The garden as it stood at the end of a given day (today by default). */
export function gardenFor(until = new Date(), log = local.get<Record<string, Kind[]>>('practice', {})): Garden {
  const end = key(until), today = key(new Date())
  const cared = Object.keys(log).filter((k) => k <= end && log[k]?.length).sort()
  const plants: Plant[] = []
  cared.forEach((k, i) => {
    if (i % EVERY !== 0 || plants.length >= MAX_PLANTS) return
    // the group done most that day decides the plant; ties go to the first thing done
    const tally = new Map<Group, number>()
    log[k].forEach((kind) => { const g = KINDS[kind]?.group; if (g) tally.set(g, (tally.get(g) ?? 0) + 1) })
    const group = [...tally.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'calm'
    plants.push({ id: plants.length, species: SPECIES[group], group, ...spot(plants.length), stage: 0, planted: k, fresh: false, seed: rand(plants.length) })
  })
  // growth: a stage for every three days of care after planting (trees to 4, flowers to 3)
  plants.forEach((p) => {
    const after = cared.filter((k) => k > p.planted).length
    p.stage = Math.min(p.species === 'tree' ? 4 : 3, Math.floor(after / EVERY))
    p.fresh = p.planted === today
  })
  const days = cared.length
  // did today's care plant something or move a plant up a stage?
  const caredToday = cared[cared.length - 1] === today && end >= today
  const cap = (p: Plant) => (p.species === 'tree' ? 4 : 3)
  const grewToday = caredToday && plants.some((p) => p.fresh || Math.min(cap(p), Math.floor((cared.filter((k) => k > p.planted).length - 1) / EVERY)) < p.stage)
  return {
    days, plants,
    features: MILESTONES.filter((m) => days >= m.at).map((m) => m.f),
    nextPlantIn: plants.length >= MAX_PLANTS ? 0 : ((EVERY - (days % EVERY)) % EVERY) + 1,
    next: MILESTONES.find((m) => days < m.at) ?? null,
    grewToday,
    reached: MILESTONES.map((m) => ({ ...m, on: cared.length >= m.at ? cared[m.at - 1] : null })),
  }
}

/** The days to show when the garden is played back: every day of care, thinned out so it never takes long. */
export function gardenSteps(log = local.get<Record<string, Kind[]>>('practice', {})): Date[] {
  const days = Object.keys(log).filter((k) => log[k]?.length).sort(), n = Math.min(32, days.length)
  return Array.from({ length: n }, (_, i) => { const [y, m, d] = days[n === 1 ? 0 : Math.round((i * (days.length - 1)) / (n - 1))].split('-').map(Number); return new Date(y, m - 1, d) })
}

/** A made-up garden after 160 days, to show someone new what theirs can become. It is never saved. */
let sample: Garden | null = null
export function exampleGarden(): Garden {
  if (sample) return sample
  const mix: Kind[] = ['breathe', 'journal', 'tool', 'sleep-log', 'mood', 'ground', 'habit', 'reset', 'feelings', 'read'], log: Record<string, Kind[]> = {}
  for (let i = 1; i <= 160; i++) { const d = new Date(); d.setDate(d.getDate() - i); log[key(d)] = [mix[(i * 7 + (i >> 2)) % mix.length]] }
  return (sample = gardenFor(new Date(), log))
}
