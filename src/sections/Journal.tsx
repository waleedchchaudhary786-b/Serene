import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { local } from '../services/store'
import { EXHALE, SplitText } from '../utils/motion'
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
  // the check-in also tells the companion how today is, so its face and the chat start from there
  const pick = (i: number) => { setMood(i); tellCompanion({ level: LEVEL[i] }); if (i >= 3) flashFace('joy', 1200); buzz('tick') }
  const save = () => {
    if (mood === null) return
    const n = { ...log, [today]: { mood, sleep, note: note.trim() || undefined } }
    setLog(n); local.set('journal', n); setSaved(true); markShowedUp('journal'); buzz('done'); setTimeout(() => setSaved(false), 3200)
  }
  const days = useMemo(() => Array.from({ length: 14 }, (_, k) => { const d = new Date(); d.setDate(d.getDate() - (13 - k)); const id = key(d); return { id, d, e: id === today && mood !== null ? { mood, sleep } : log[id] } }), [log, today, mood, sleep])
  const shifts = local.get<Record<string, number>>('shift-history', {})
  const W = 640, H = 200, step = W / 14
  const pts = days.map((x, i) => x.e ? [i * step + step / 2, H - 20 - x.e.mood * 36] as const : null)
  const line = pts.filter(Boolean).map((p, i) => `${i ? 'L' : 'M'}${p![0]} ${p![1]}`).join(' ')
  const logged = days.filter((d) => d.e).length
  const avgSleep = logged ? (days.reduce((a, d) => a + (d.e?.sleep ?? 0), 0) / logged).toFixed(1) : '–'

  return (
    <section className="zone py-20">
      <div className="mx-auto grid max-w-[84rem] gap-10 px-5 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <p className="label">◌ daily check-in · private to this device</p>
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
          <input value={note} onChange={(e) => setNote(e.target.value.slice(0, 120))} placeholder="One line about today (optional)"
            className="mt-4 w-full rounded-full border border-line bg-surface px-4 py-2.5 placeholder:text-muted/70 focus:border-accent focus:outline-none" />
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
            {days.map((d, i) => <text key={d.id} x={i * step + step / 2} y={H + 16} textAnchor="middle" fontSize="12" fill={d.id === today ? 'var(--ink)' : 'var(--muted)'} fontFamily="JetBrains Mono Variable, monospace">{d.d.toLocaleDateString('en', { weekday: 'narrow' })}</text>)}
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
