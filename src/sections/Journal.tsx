import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { local } from '../services/store'
import { EXHALE, SplitText, PHONE } from '../utils/motion'
import { markShowedUp } from '../services/care'
import { buzz } from '../native'
import { MoodSky, Sprout, WeekReflect } from './care/JournalBits'
import { BuddyFace } from '../components/chat/Face'
import { setMood as tellCompanion, flashFace, type Expression } from '../services/buddyMood'

type Entry = { mood: number; sleep: number; note?: string }
// each mood is one of the companion's faces, so picking how today felt is picking a face
const MOODS: { t: string; c: string; e: Expression }[] = [
  { t: 'Very low', c: '#b04a2e', e: 'sad' }, { t: 'Low', c: '#c98b6b', e: 'caring' }, { t: 'Okay', c: '#d49a4a', e: 'calm' }, { t: 'Good', c: '#87a08a', e: 'joy' }, { t: 'Calm', c: '#2f5d50', e: 'happy' },
]
// the same moods on the companion's 0 to 10 scale of how heavy things feel, which also sets each face's colour
const LEVEL = [8, 6, 4, 2, 1]
// a gentle question for the one-line note, a different one each day; any one can be swapped for another
const QUESTIONS = [
  'What gave you a small break today?', 'What did your body need today?', 'Who or what made today a little lighter?',
  'What is one thing you handled, even if it was hard?', 'What would you like to leave behind in today?',
  'What did you notice that you usually miss?', 'What is something kind you could say to yourself tonight?',
  'What took more energy than it should have?', 'What is one small thing you are looking forward to?',
  'When did you feel most like yourself today?', 'What helped, even a little?', 'What are you carrying that is not yours?',
  'What would make tomorrow five percent easier?', 'What did you learn about yourself today?',
]
const dayNumber = () => { const d = new Date(); return Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 864e5) }
// the local calendar day, so a late-night entry counts for that night (Pakistan is five hours ahead of UTC)
const key = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

/** A private daily check-in: mood and sleep, kept on this device, with a 14-day view. */
export function Journal() {
  const today = key(new Date())
  const [log, setLog] = useState<Record<string, Entry>>(() => local.get('journal', {}))
  const [mood, setMood] = useState<number | null>(log[today]?.mood ?? null)
  const [sleep, setSleep] = useState<number>(log[today]?.sleep ?? 7)
  const [note, setNote] = useState(log[today]?.note ?? '')
  const [saved, setSaved] = useState(false)
  const [q, setQ] = useState(() => dayNumber() % QUESTIONS.length)
  // the check-in also tells the companion how today is, so its face and the chat start from there
  const pick = (i: number) => { setMood(i); tellCompanion({ level: LEVEL[i] }); if (i >= 3) flashFace('joy', 1200); buzz('tick') }
  const save = () => {
    if (mood === null) return
    const n = { ...log, [today]: { mood, sleep, note: note.trim() || undefined } }
    setLog(n); local.set('journal', n); setSaved(true); markShowedUp('journal'); buzz('done'); setTimeout(() => setSaved(false), 3200)
  }
  const days = useMemo(() => Array.from({ length: 14 }, (_, k) => { const d = new Date(); d.setDate(d.getDate() - (13 - k)); const id = key(d); return { id, d, e: id === today && mood !== null ? { mood, sleep } : log[id] } }), [log, today, mood, sleep])
  const shifts = local.get<Record<string, number>>('shift-history', {})
  const W = PHONE ? 360 : 640, H = 200, step = W / 14
  const pts = days.map((x, i) => x.e ? [i * step + step / 2, H - 20 - x.e.mood * 36] as const : null)
  const line = pts.filter(Boolean).map((p, i) => `${i ? 'L' : 'M'}${p![0]} ${p![1]}`).join(' ')
  const logged = days.filter((d) => d.e).length
  const avgSleep = logged ? (days.reduce((a, d) => a + (d.e?.sleep ?? 0), 0) / logged).toFixed(1) : '–'

  return (
    <section id="journal-h" className="zone py-20">
      <div className="mx-auto grid max-w-[84rem] gap-10 px-5 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <p className="label">daily check-in · private to this device</p>
          <div className="mt-3 flex items-center justify-between gap-4">
            <SplitText as="h2" inView className="block text-[2.4rem] sm:text-[3.2rem]" words={['How', 'was', ['today?', 'ital text-accent']]} />
            <MoodSky mood={mood} />
          </div>
          <p className="mt-3 text-muted">Pick the face that fits today. Over two weeks you start to see how sleep and mood move together.</p>
          <div className="mt-6 grid grid-cols-5 gap-2">
            {MOODS.map((m, i) => (
              <motion.button key={m.t} whileHover={{ y: -3 }} whileTap={{ scale: 0.94 }} onClick={() => pick(i)} aria-pressed={mood === i}
                className={`tap flex flex-col items-center gap-1.5 rounded-2xl border px-1 py-3 text-[0.84rem] leading-tight transition-colors duration-500 ${mood === i ? 'border-transparent bg-surface shadow-[0_10px_30px_-18px_rgba(0,0,0,0.5)]' : 'border-line'}`}>
                <motion.span className="block" animate={{ scale: mood === i ? 1.15 : mood === null ? 1 : 0.88, opacity: mood === null || mood === i ? 1 : 0.55 }} transition={{ type: 'spring', stiffness: 260, damping: 14 }}>
                  <BuddyFace size={50} force={m.e} level={LEVEL[i]} exact still />
                </motion.span>{m.t}
              </motion.button>
            ))}
          </div>
          <label className="mt-6 block"><span className="label">hours slept last night · <span className="text-ink">{sleep}</span></span>
            <input type="range" min={0} max={12} step={0.5} value={sleep} onChange={(e) => setSleep(+e.target.value)} className="mt-2 w-full accent-[var(--accent)]" /></label>
          <div className="mt-5 flex items-baseline justify-between gap-3">
            <span className="label">a question for today · optional</span>
            <button type="button" onClick={() => setQ((q + 1) % QUESTIONS.length)} className="tap group -my-2 inline-flex shrink-0 items-center gap-1.5 py-2 text-[0.85rem] whitespace-nowrap text-muted hover:text-ink">
              <motion.span key={q} initial={{ rotate: -180 }} animate={{ rotate: 0 }} transition={{ duration: 0.6, ease: EXHALE }} aria-hidden="true">↻</motion.span>Another question
            </button>
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.p key={q} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.35, ease: EXHALE }}
              className="serif ital mt-1.5 text-[1.25rem] leading-snug text-ink">{QUESTIONS[q]}</motion.p>
          </AnimatePresence>
          <input value={note} onChange={(e) => setNote(e.target.value.slice(0, 120))} placeholder="A line is plenty" aria-label={QUESTIONS[q]}
            className="mt-3 w-full rounded-full border border-line bg-surface px-4 py-2.5 placeholder:text-muted/70 focus:border-accent focus:outline-none" />
          <div className="mt-4 flex items-center gap-3">
            <button onClick={save} disabled={mood === null} className="btn btn-accent disabled:opacity-40">Save today</button>
            <AnimatePresence>{saved && <motion.span initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="serif ital flex items-center gap-2 text-accent"><Sprout />Saved. Well done for checking in.</motion.span>}</AnimatePresence>
          </div>
        </div>
        <div className="card p-5 sm:p-7">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="label">last 14 days</p>
            <p className="font-mono text-[0.8rem] text-muted">{logged ? <>{logged} day{logged === 1 ? '' : 's'} logged · avg sleep {avgSleep} h</> : 'nothing logged yet · your first day starts the chart'}</p>
          </div>
          <svg viewBox={`0 0 ${W} ${H + 24}`} className="mt-4 w-full">
            {logged === 0 && <g aria-hidden="true">{/* an empty field, and one seed in it */}
              <circle cx={W * 0.72} cy={H * 0.42} r="30" fill="var(--glow)" opacity=".22" /><circle cx={W * 0.72} cy={H * 0.42} r="18" fill="var(--glow)" opacity=".5" />
              <path d={`M0 ${H * 0.72}C${W * 0.2} ${H * 0.56} ${W * 0.42} ${H * 0.7} ${W * 0.6} ${H * 0.68}S${W * 0.9} ${H * 0.56} ${W} ${H * 0.62}V${H}H0Z`} fill="var(--accent)" opacity=".14" /><path d={`M0 ${H * 0.86}C${W * 0.25} ${H * 0.76} ${W * 0.5} ${H * 0.9} ${W * 0.7} ${H * 0.84}S${W * 0.95} ${H * 0.8} ${W} ${H * 0.82}V${H}H0Z`} fill="var(--accent)" opacity=".22" />
              <path d={`M${W * 0.36} ${H * 0.84}v-26m0 8q-14 -1 -18 -13q15 -1 18 13m0 -6q14 -1 18 -13q-15 -1 -18 13`} fill="var(--accent)" fillOpacity=".55" stroke="var(--accent)" strokeWidth="2.4" strokeLinecap="round" /></g>}
            {days.map((d, i) => d.e && (
              <motion.rect key={d.id} x={i * step + step / 2 - 9} width="18" rx="9" fill="var(--accent)" fillOpacity=".18"
                initial={{ height: 0, y: H - 20 }} animate={{ height: d.e.sleep * 13, y: H - 20 - d.e.sleep * 13 }} transition={{ duration: 0.8, ease: EXHALE, delay: i * 0.03 }} />
            ))}
            {line && <motion.path d={line} fill="none" stroke="var(--glow)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.2, ease: EXHALE }} />}
            {pts.map((p, i) => p && <motion.circle key={i} cx={p[0]} cy={p[1]} r="7" fill={MOODS[days[i].e!.mood].c} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.4 + i * 0.03 }} />)}
            {days.map((d, i) => { const n = shifts[d.d.toDateString()] ?? 0; return n > 0 && (
              <motion.g key={`h${d.id}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 + i * 0.03 }}>
                {Array.from({ length: Math.min(n, 4) }, (_, k) => <circle key={k} cx={i * step + step / 2} cy={10 + k * 9} r="3.2" fill="#87a08a" />)}
              </motion.g>) })}
            {days.map((d, i) => <text key={d.id} x={i * step + step / 2} y={H + 16} textAnchor="middle" fontSize={PHONE ? 14 : 12} fill={d.id === today ? 'var(--ink)' : 'var(--muted)'} fontFamily="JetBrains Mono Variable, monospace">{d.d.toLocaleDateString('en', { weekday: 'narrow' })}</text>)}
          </svg>
          <div className="mt-3 flex flex-wrap gap-4 text-[0.85rem] text-muted">
            <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-glow" />mood</span>
            <span className="flex items-center gap-2"><span className="h-3 w-3 rounded bg-accent/30" />hours of sleep</span>
            <span className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-[#87a08a]" />small things done</span>
          </div>
          {logged === 0 && <p className="mt-4 text-[0.95rem] text-muted">Your chart fills in as you check in each day.</p>}
          <p className="mt-4 text-[0.82rem] text-muted">This is for your own reflection, not a medical record. If low days keep outnumbering the others, it’s worth talking to a doctor or counsellor.</p>
        </div>
      </div>
      <WeekReflect log={log} />
    </section>
  )
}
