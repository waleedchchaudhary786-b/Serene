/* Practice: points, a gentle streak, badges, and the weekly board.
   Everything is kept on this device. Only if someone joins the weekly board are their day count and points
   (never what they did, wrote or felt) sent, under a generated nickname.

   Rules, on purpose:
   - Each kind of exercise earns 10 points once a day, up to 50 a day, so nobody wins by overdoing it.
   - Any practice keeps the streak. Two rest days each week (Monday to Sunday) bridge missed days on their own.
   - If the streak does break, nothing is taken away: points, badges and the best streak stay. */
import { local } from './store'
import { supabase } from './supabase'

export type Kind =
  | 'breathe' | 'reset' | 'ground' | 'relax' | 'tool' | 'route' | 'values' | 'read'
  | 'journal' | 'mood' | 'feelings' | 'worry'
  | 'sleep-log' | 'sleep-week' | 'habit' | 'program'
export type Group = 'calm' | 'mood' | 'rest' | 'learn'

export const KINDS: Record<Kind, { group: Group; label: string }> = {
  breathe: { group: 'calm', label: 'Breathing' }, reset: { group: 'calm', label: 'One-minute reset' },
  ground: { group: 'calm', label: 'Grounding' }, relax: { group: 'calm', label: 'Muscle release' },
  tool: { group: 'learn', label: 'A toolkit exercise' }, route: { group: 'learn', label: 'A guided route' },
  values: { group: 'learn', label: 'A values step' }, read: { group: 'learn', label: 'Reading a page' },
  journal: { group: 'mood', label: 'Journal' }, mood: { group: 'mood', label: 'Mood check-in' },
  feelings: { group: 'mood', label: 'Naming a feeling' }, worry: { group: 'mood', label: 'Letting a worry go' },
  'sleep-log': { group: 'rest', label: 'Sleep log' }, 'sleep-week': { group: 'rest', label: 'Sleep course' },
  habit: { group: 'rest', label: 'A daily shift' },
  program: { group: 'learn', label: 'A program step' },
}
export const GROUPS: Record<Group, string> = { calm: 'Breathing and resets', mood: 'Journal and mood', rest: 'Sleep and habits', learn: 'Toolkit and learning' }

export const PER = 10, CAP = 50, REST_PER_WEEK = 2

type Log = Record<string, Kind[]> // day → kinds done that day
const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const addDays = (d: Date, n: number) => { const x = new Date(d); x.setDate(x.getDate() + n); return x }
/** Monday of the week a date falls in, as a key. */
const weekOf = (d: Date) => dayKey(addDays(d, -((d.getDay() + 6) % 7)))

const getLog = () => local.get<Log>('practice', {})
const points = (kinds: Kind[] | undefined) => Math.min(CAP, (kinds?.length ?? 0) * PER)

export type DayState = 'lit' | 'rest' | 'missed' | 'today' | 'future'
export type Summary = {
  streak: number; best: number; litToday: boolean
  todayPoints: number; todayKinds: Kind[]; total: number
  restLeft: number
  week: { day: Date; state: DayState }[]
  badges: string[]
}

/** Works the streak out from the log each time, so it can never drift. */
export function summary(log: Log = getLog()): Summary {
  const today = new Date(), tk = dayKey(today)
  const litToday = !!log[tk]?.length
  const restUsed: Record<string, number> = {}
  const restDays = new Set<string>()
  let streak = litToday ? 1 : 0
  // walk back from yesterday; a missed day is bridged by a rest day if that week still has one
  const first = Object.keys(log).filter((x) => log[x]?.length).sort()[0]
  let pending: string[] = [] // rest days since the last practised day; only kept if they connect to more practice
  for (let i = 1; first && dayKey(addDays(today, -i)) >= first; i++) {
    const d = addDays(today, -i), k = dayKey(d)
    if (log[k]?.length) { streak++; pending.forEach((x) => restDays.add(x)); pending = []; continue }
    const w = weekOf(d)
    if ((restUsed[w] ?? 0) < REST_PER_WEEK) { restUsed[w] = (restUsed[w] ?? 0) + 1; pending.push(k); continue }
    break
  }
  // rest days that did not reach back to another practised day were never really used
  for (const k of pending) { const w = weekOf(new Date(k + 'T12:00')); restUsed[w] -= 1 }
  if (!streak) Object.keys(restUsed).forEach((w) => (restUsed[w] = 0))
  const best = Math.max(local.get<number>('practice-best', 0), streak)
  if (best > local.get<number>('practice-best', 0)) local.set('practice-best', best)
  const monday = addDays(today, -((today.getDay() + 6) % 7))
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(monday, i), k = dayKey(d)
    const state: DayState = k > tk ? 'future' : log[k]?.length ? 'lit' : restDays.has(k) ? 'rest' : k === tk ? 'today' : 'missed'
    return { day: d, state }
  })
  const total = Object.values(log).reduce((n, kinds) => n + points(kinds), 0)
  return {
    streak, best, litToday, todayPoints: points(log[tk]), todayKinds: log[tk] ?? [], total,
    restLeft: REST_PER_WEEK - (restUsed[weekOf(today)] ?? 0),
    week, badges: local.get<string[]>('practice-badges', []),
  }
}

/* ── badges ─────────────────────────────────────────────── */
export type Badge = { id: string; name: string; line: string; test: (s: Summary, log: Log) => boolean; goal?: (s: Summary) => [number, number] }
export const BADGES: Badge[] = [
  { id: 'first', name: 'First light', line: 'Your first practice.', test: (s) => s.total > 0 },
  { id: 'streak-3', name: 'Three days', line: 'A 3-day flame.', test: (s) => s.streak >= 3, goal: (s) => [Math.min(s.streak, 3), 3] },
  { id: 'streak-7', name: 'A whole week', line: 'A 7-day flame.', test: (s) => s.streak >= 7, goal: (s) => [Math.min(s.streak, 7), 7] },
  { id: 'four-ways', name: 'Four ways', line: 'Something from all four kinds in one day.', test: (s) => new Set(s.todayKinds.map((k) => KINDS[k].group)).size >= 4 },
  { id: 'full-day', name: 'Full day', line: `${CAP} points in a day.`, test: (s) => s.todayPoints >= CAP },
  { id: 'streak-14', name: 'Two weeks', line: 'A 14-day flame.', test: (s) => s.streak >= 14, goal: (s) => [Math.min(s.streak, 14), 14] },
  { id: 'pts-500', name: 'Five hundred', line: '500 points in all.', test: (s) => s.total >= 500, goal: (s) => [Math.min(s.total, 500), 500] },
  { id: 'streak-30', name: 'A month', line: 'A 30-day flame.', test: (s) => s.streak >= 30, goal: (s) => [Math.min(s.streak, 30), 30] },
  { id: 'pts-2000', name: 'Two thousand', line: '2,000 points in all.', test: (s) => s.total >= 2000, goal: (s) => [Math.min(s.total, 2000), 2000] },
  { id: 'streak-100', name: 'One hundred', line: 'A 100-day flame.', test: (s) => s.streak >= 100, goal: (s) => [Math.min(s.streak, 100), 100] },
]

/* ── events, so the page and the little celebration can react ── */
export type PracticeEvent = { kind: Kind; gained: number; summary: Summary; newBadges: Badge[]; streakUp: boolean }
const subs = new Set<(e: PracticeEvent) => void>()
export const onPractice = (f: (e: PracticeEvent) => void) => { subs.add(f); return () => { subs.delete(f) } }
const changed = new Set<() => void>()
export const onPracticeChange = (f: () => void) => { changed.add(f); return () => { changed.delete(f) } }

/** Records one practice. Repeats of the same kind on the same day earn nothing more, and nothing is shown. */
const seen = new Set<string>() // kinds already counted today, so repeat calls (like scrolling) cost nothing
export function practise(kind: Kind) {
  const tk = dayKey()
  if (seen.has(tk + kind)) return
  seen.add(tk + kind)
  const log = getLog()
  const before = summary(log)
  const kinds = log[tk] ?? []
  if (kinds.includes(kind)) return
  const next = { ...log, [tk]: [...kinds, kind] }
  local.set('practice', next)
  const after = summary(next)
  const have = new Set(after.badges)
  const newBadges = BADGES.filter((b) => !have.has(b.id) && b.test(after, next))
  if (newBadges.length) local.set('practice-badges', [...after.badges, ...newBadges.map((b) => b.id)])
  const s = summary(next)
  const e: PracticeEvent = { kind, gained: s.todayPoints - before.todayPoints, summary: s, newBadges, streakUp: !before.litToday }
  subs.forEach((f) => f(e)); changed.forEach((f) => f())
  void syncBoard(s.todayPoints)
}

/* ── the weekly board ──────────────────────────────────── */
const ADJ = ['Quiet', 'Gentle', 'Steady', 'Soft', 'Brave', 'Calm', 'Slow', 'Warm', 'Kind', 'Patient', 'Bright', 'Still', 'Golden', 'Hopeful', 'Clear', 'Easy']
const NOUN = ['River', 'Lantern', 'Willow', 'Harbour', 'Sparrow', 'Meadow', 'Pebble', 'Cedar', 'Tide', 'Ember', 'Kite', 'Moon', 'Orchard', 'Heron', 'Comet', 'Breeze']
export const newNickname = () => `${ADJ[Math.floor(Math.random() * ADJ.length)]} ${NOUN[Math.floor(Math.random() * NOUN.length)]}`
export const boardReady = !!supabase
export const myBoard = () => local.get<{ nick: string } | null>('board', null)

export type Row = { rank: number; nickname: string; days: number; points: number; me: boolean }

/** Sends today's points, if this device has joined the board. The server only accepts today, and caps the points. */
async function syncBoard(todayPoints: number) {
  if (!supabase || !myBoard()) return
  try { await supabase.rpc('record_practice', { p_points: Math.min(CAP, todayPoints) }) } catch { /* try again next time */ }
}

export async function joinBoard(nick: string): Promise<string | null> {
  if (!supabase) return 'The board opens when Serene is online.'
  try {
    const { data } = await supabase.auth.getSession()
    if (!data.session) { const r = await supabase.auth.signInAnonymously(); if (r.error) return 'Could not join right now. Try again in a moment.' }
    const { error } = await supabase.rpc('join_board', { p_nick: nick })
    if (error) return 'Could not join right now. Try again in a moment.'
    local.set('board', { nick })
    await syncBoard(summary().todayPoints)
    changed.forEach((f) => f())
    return null
  } catch { return 'Could not join right now. Try again in a moment.' }
}

export async function leaveBoard() {
  try { await supabase?.rpc('leave_board') } catch { /* gone locally either way */ }
  local.set('board', null); changed.forEach((f) => f())
}

export async function loadBoard(): Promise<Row[] | null> {
  if (!supabase) return null
  try {
    const { data, error } = await supabase.rpc('weekly_board')
    if (error) return null
    return (data as { rank: number; nickname: string; days: number; points: number; is_me: boolean }[])
      .map((r) => ({ rank: r.rank, nickname: r.nickname, days: r.days, points: r.points, me: r.is_me }))
  } catch { return null }
}
