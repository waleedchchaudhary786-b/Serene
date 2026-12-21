/* The mirror: patterns and a monthly recap, worked out on this device from what the person has already logged
   (arrival check-ins, the journal, the sleep diary, daily shifts and practice). Nothing is sent anywhere.

   Everything is on one scale, how LIGHT a day felt, 0 to 10 (the companion asks how heavy things feel, so light = 10 - heavy).
   A pattern is only shown with enough days on both sides and a clear gap, and it is always worded as a pattern, never a cause. */
import { local } from './store'
import { KINDS, GROUPS, PER, CAP, type Kind, type Group } from './practice'
import type { MoodEntry } from './moodLog'

export type Day = {
  key: string; date: Date
  light: number | null            // 0 to 10, null when nothing was logged
  sleep: number | null            // hours, from the journal or the sleep diary
  kinds: Kind[]                   // practice done that day
  habits: string[]                // daily shift ids done that day
  note: boolean                   // a journal line was written (never its words)
}

const pad = (n: number) => String(n).padStart(2, '0')
export const dayKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const addDays = (d: Date, n: number) => { const x = new Date(d); x.setDate(x.getDate() + n); return x }

type Journal = Record<string, { mood: number; sleep: number; note?: string }>
type Night = { bed: string; wake: string; latency: number; wakes: number; q: number }
// the journal's five faces on the light scale (its heavy levels were 8, 6, 4, 2, 1)
const JOURNAL_LIGHT = [2, 4, 6, 8, 9]
const mins = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m }
const hoursSlept = (n: Night) => Math.max(0, (((mins(n.wake) - mins(n.bed)) + 1440) % 1440 - (n.latency || 0)) / 60)

/** Every day from `from` to `to` (inclusive) with whatever was logged. */
export function days(from: Date, to: Date): Day[] {
  const mood = local.get<MoodEntry[]>('mood-log', [])
  const journal = local.get<Journal>('journal', {})
  const diary = local.get<Record<string, Night>>('sleep-diary', {})
  const practice = local.get<Record<string, Kind[]>>('practice', {})
  const shifts = local.get<Record<string, string[]>>('shift-log', {})
  const out: Day[] = []
  for (let d = new Date(from.getFullYear(), from.getMonth(), from.getDate()); d <= to; d = addDays(d, 1)) {
    const k = dayKey(d)
    const m = mood.find((e) => e.day === k), j = journal[k], n = diary[k]
    const lights = [m ? 10 - m.level : null, j ? JOURNAL_LIGHT[j.mood] : null].filter((x): x is number => x !== null)
    out.push({
      key: k, date: new Date(d),
      light: lights.length ? lights.reduce((a, b) => a + b, 0) / lights.length : null,
      sleep: j ? j.sleep : n ? Math.round(hoursSlept(n) * 2) / 2 : null,
      kinds: practice[k] ?? [], habits: shifts[k] ?? [], note: !!j?.note,
    })
  }
  return out
}

/* ── patterns ─────────────────────────────────────────── */
export type Insight = { id: string; tone: 'up' | 'down' | 'calm'; title: string; detail: string; a: number; b: number; nA: number; nB: number }

const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length
const WEEKDAY = ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays']
/** How many days on each side a comparison needs, and how big a gap counts. */
export const MIN_EACH = 3, MIN_GAP = 1, MIN_DAYS = 7

/** Compare days that have something against days that do not. */
function split(ds: Day[], has: (d: Day) => boolean) {
  const yes = ds.filter((d) => d.light !== null && has(d)).map((d) => d.light!)
  const no = ds.filter((d) => d.light !== null && !has(d)).map((d) => d.light!)
  if (yes.length < MIN_EACH || no.length < MIN_EACH) return null
  return { a: avg(yes), b: avg(no), nA: yes.length, nB: no.length }
}

const HABIT_LINKS: { id: string; ids: string[]; t: string }[] = [
  { id: 'walk', ids: ['walk', 'walk10', 'stretch-bed'], t: 'On days you moved, even a short walk' },
  { id: 'light', ids: ['outside', 'curtain'], t: 'On days you got some morning light' },
  { id: 'connect', ids: ['text', 'friend', 'kind'], t: 'On days you reached out to someone' },
  { id: 'phone', ids: ['phone'], t: 'After evenings with your phone in another room' },
]
const GROUP_T: Record<Group, string> = {
  calm: 'On days you took a minute to breathe or reset',
  mood: 'On days you checked in with yourself',
  rest: 'On days you looked after your sleep and habits',
  learn: 'On days you tried a toolkit exercise or read something here',
}

/** Patterns from the last `span` days, strongest first. Returns how many more days are needed when there is not enough yet. */
export function insights(span = 60, today = new Date()): { list: Insight[]; logged: number; need: number } {
  const ds = days(addDays(today, -(span - 1)), today)
  const logged = ds.filter((d) => d.light !== null).length
  if (logged < MIN_DAYS) return { list: [], logged, need: MIN_DAYS - logged }
  const list: Insight[] = []
  const push = (id: string, r: ReturnType<typeof split>, title: string, detail: string) => {
    if (r && r.a - r.b >= MIN_GAP) list.push({ id, tone: 'up', title, detail, ...r })
  }

  // practice of any kind, then the strongest single group
  push('practice', split(ds, (d) => d.kinds.length > 0), 'On days you practised, you felt lighter',
    'Any small thing counted, a breath, a journal line, a shift.')
  const groups = (Object.keys(GROUPS) as Group[])
    .map((g) => ({ g, r: split(ds, (d) => d.kinds.some((k) => KINDS[k].group === g)) }))
    .filter((x) => x.r && x.r.a - x.r.b >= MIN_GAP).sort((x, y) => (y.r!.a - y.r!.b) - (x.r!.a - x.r!.b))
  if (groups[0]) push(`group-${groups[0].g}`, groups[0].r, `${GROUP_T[groups[0].g]}, the day felt lighter`, 'This one seems to suit you. Worth keeping close.')

  // daily shifts
  for (const h of HABIT_LINKS) push(`habit-${h.id}`, split(ds, (d) => d.habits.some((x) => h.ids.includes(x))), `${h.t}, you rated the day lighter`, 'Small and ordinary, and it still showed up in how you felt.')

  // sleep: a good night against a short one
  const good = ds.filter((d) => d.light !== null && d.sleep !== null && d.sleep >= 7).map((d) => d.light!)
  const short = ds.filter((d) => d.light !== null && d.sleep !== null && d.sleep < 6).map((d) => d.light!)
  if (good.length >= MIN_EACH && short.length >= MIN_EACH && avg(good) - avg(short) >= MIN_GAP)
    list.push({ id: 'sleep', tone: 'up', title: 'After 7 hours of sleep or more, your days felt lighter', detail: 'Short nights seem to weigh on you. The sleep course can help with that.', a: avg(good), b: avg(short), nA: good.length, nB: short.length })

  // the week's shape, once there are three weeks of answers
  if (logged >= 21) {
    const byDay = Array.from({ length: 7 }, (_, w) => ds.filter((d) => d.light !== null && d.date.getDay() === w).map((d) => d.light!))
    const ok = byDay.map((xs, w) => ({ w, n: xs.length, v: xs.length >= MIN_EACH ? avg(xs) : null })).filter((x) => x.v !== null)
    if (ok.length >= 4) {
      const lo = ok.reduce((a, b) => (b.v! < a.v! ? b : a)), hi = ok.reduce((a, b) => (b.v! > a.v! ? b : a))
      const rest = avg(ok.filter((x) => x.w !== lo.w).map((x) => x.v!))
      if (rest - lo.v! >= MIN_GAP) list.push({ id: 'weekday-low', tone: 'down', title: `${WEEKDAY[lo.w]} tend to feel heavier`, detail: `Knowing that can help. Maybe plan something kind for ${WEEKDAY[lo.w].slice(0, -1)} evenings.`, a: lo.v!, b: rest, nA: lo.n, nB: logged - lo.n })
      if (hi.w !== lo.w && hi.v! - avg(ok.filter((x) => x.w !== hi.w).map((x) => x.v!)) >= MIN_GAP)
        list.push({ id: 'weekday-high', tone: 'up', title: `${WEEKDAY[hi.w]} are usually your lightest days`, detail: 'Something about them works for you. What is different?', a: hi.v!, b: 0, nA: hi.n, nB: 0 })
    }
  }

  // this week against last week
  const wk = (from: number) => ds.slice(ds.length - from - 7, ds.length - from).filter((d) => d.light !== null).map((d) => d.light!)
  const now = wk(0), before = wk(7)
  if (now.length >= 4 && before.length >= 4) {
    const gap = avg(now) - avg(before)
    if (gap >= MIN_GAP) list.push({ id: 'trend-up', tone: 'up', title: 'This week has felt lighter than last week', detail: 'Notice what has been different. It might be worth keeping.', a: avg(now), b: avg(before), nA: now.length, nB: before.length })
    else if (gap <= -MIN_GAP) list.push({ id: 'trend-down', tone: 'calm', title: 'This week has felt heavier than last week', detail: 'That happens, and it does not undo anything. Go gently, and reach out if it keeps building.', a: avg(now), b: avg(before), nA: now.length, nB: before.length })
  }

  const order = (i: Insight) => (i.id.startsWith('trend') ? 0 : 1)
  return { list: list.sort((x, y) => order(x) - order(y) || Math.abs(y.a - y.b) - Math.abs(x.a - x.b)), logged, need: 0 }
}

/* ── the monthly recap ────────────────────────────────── */
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
export type Recap = {
  year: number; month: number; name: string; complete: boolean
  days: Day[]
  showedUp: number; checkIns: number; points: number; bestRun: number
  lightAvg: number | null; lightestWeek: number | null; firstHalf: number | null; secondHalf: number | null
  topKinds: { kind: Kind; n: number }[]; groupsTried: number
  sleepAvg: number | null; nights: number
  shifts: number; topShift: string | null; notes: number
  lightest: Day | null
  programSteps: number
}

/** The recap for a month (0 to 11). A month still under way is marked not complete. */
export function recap(year: number, month: number, today = new Date()): Recap {
  const first = new Date(year, month, 1), last = new Date(year, month + 1, 0)
  const end = last < today ? last : today
  const ds = first <= end ? days(first, end) : []
  const active = ds.filter((d) => d.kinds.length || d.light !== null || d.habits.length)
  let run = 0, bestRun = 0
  for (const d of ds) { run = d.kinds.length ? run + 1 : 0; bestRun = Math.max(bestRun, run) }
  const counts = new Map<Kind, number>()
  ds.forEach((d) => d.kinds.forEach((k) => counts.set(k, (counts.get(k) ?? 0) + 1)))
  const lights = ds.filter((d) => d.light !== null)
  const half = (a: number, b: number) => { const xs = lights.filter((d) => d.date.getDate() >= a && d.date.getDate() <= b).map((d) => d.light!); return xs.length >= 2 ? avg(xs) : null }
  const weeks = [0, 1, 2, 3, 4].map((w) => { const xs = lights.filter((d) => Math.floor((d.date.getDate() - 1) / 7) === w).map((d) => d.light!); return xs.length >= 2 ? avg(xs) : null })
  const bestWeek = weeks.reduce<number | null>((b, v, i) => (v !== null && (b === null || v > weeks[b]!) ? i : b), null)
  const sleeps = ds.filter((d) => d.sleep !== null).map((d) => d.sleep!)
  const shiftCount = new Map<string, number>()
  ds.forEach((d) => d.habits.forEach((h) => shiftCount.set(h, (shiftCount.get(h) ?? 0) + 1)))
  const top = [...shiftCount.entries()].sort((a, b) => b[1] - a[1])[0]
  return {
    year, month, name: MONTHS[month], complete: last < new Date(today.getFullYear(), today.getMonth(), today.getDate()),
    days: ds, showedUp: active.length, checkIns: lights.length,
    points: ds.reduce((n, d) => n + Math.min(CAP, d.kinds.length * PER), 0), bestRun,
    lightAvg: lights.length ? avg(lights.map((d) => d.light!)) : null,
    lightestWeek: bestWeek, firstHalf: half(1, 15), secondHalf: half(16, 31),
    topKinds: [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([kind, n]) => ({ kind, n })),
    groupsTried: new Set([...counts.keys()].map((k) => KINDS[k].group)).size,
    sleepAvg: sleeps.length ? Math.round(avg(sleeps) * 10) / 10 : null, nights: sleeps.length,
    shifts: [...shiftCount.values()].reduce((a, b) => a + b, 0), topShift: top ? top[0] : null,
    notes: ds.filter((d) => d.note).length,
    lightest: lights.length >= 3 ? lights.reduce((b, d) => (d.light! > b.light! || (d.light === b.light && d.kinds.length > b.kinds.length) ? d : b)) : null,
    programSteps: Object.values(local.get<Record<string, { done: string[] }>>('programs', {})).reduce((n, p) => n + p.done.filter((k) => k >= dayKey(first) && k <= dayKey(last)).length, 0),
  }
}

/** The month whose recap should be offered: last month during the first ten days of a new one, if there is enough in it. */
export function recapToOffer(today = new Date()): { year: number; month: number } | null {
  if (today.getDate() > 10) return null
  const y = today.getMonth() === 0 ? today.getFullYear() - 1 : today.getFullYear(), m = (today.getMonth() + 11) % 12
  return recap(y, m, today).showedUp >= 3 ? { year: y, month: m } : null
}

/** How a light score reads in words. */
export const lightWord = (v: number) => (v >= 7.5 ? 'mostly light' : v >= 5.5 ? 'fairly steady' : v >= 3.5 ? 'a mix of light and heavy' : 'heavy')

/** Short names for the daily shifts, for the recap. */
export const SHIFT_T: Record<string, string> = {
  water: 'a glass of water', curtain: 'opening the curtains', 'stretch-bed': 'a gentle stretch', breath: 'three slow breaths',
  text: 'messaging someone you like', notice: 'noticing three things', outside: 'five minutes outside', walk10: 'a brisk walk',
  kind: 'a small kind thing', phone: 'phone away before bed', nap: 'a short nap', walk: 'a longer walk or game',
  friend: 'meeting or calling a friend', learn: 'learning something new', caffeine: 'no late caffeine', worry: 'worry time', wake: 'the same wake-up time',
}

/* ── one intention to carry into the next month ───────── */
export const INTENTIONS = ['Be gentler with myself', 'Sleep a little earlier', 'Move a little every day', 'Talk to someone I trust', 'Make room for a quiet minute', 'Keep checking in']
const ym = (y: number, m: number) => `${y}-${pad(m + 1)}`
/** The intention chosen at the end of a month's recap, kept for the month after it. */
export const intentionFor = (y: number, m: number) => local.get<Record<string, string>>('intentions', {})[ym(y, m)] ?? null
export function setIntention(y: number, m: number, text: string | null) {
  const all = local.get<Record<string, string>>('intentions', {})
  if (text) all[ym(y, m)] = text; else delete all[ym(y, m)]
  local.set('intentions', all)
}
