import { useMemo, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { local } from '../../services/store'
import { showedUpDays } from '../../services/care'
import { EXHALE } from '../../utils/motion'

/** Mood as weather: rain for very low through to a clear, calm evening. Changes as you choose. */
export function MoodSky({ mood }: { mood: number | null }) {
  const reduce = useReducedMotion()
  const m = mood ?? 2
  const sky = ['#55657a', '#8494a3', '#c7cfd3', '#f1d7a8', '#e9b48c'][m]
  return (
    <motion.div aria-hidden="true" className="relative h-20 w-28 shrink-0 overflow-hidden rounded-2xl" animate={{ background: sky }} transition={{ duration: 1, ease: EXHALE }}>
      <motion.span className="absolute size-10 rounded-full bg-[#ffd27a] shadow-[0_0_30px_8px_#ffd27a88]" animate={{ x: 60, y: m >= 3 ? 10 : 40, opacity: m >= 2 ? 1 : 0, scale: m === 4 ? 1.1 : 1 }} transition={{ duration: 1.2, ease: EXHALE }} />
      {[0, 1].map((k) => (
        <motion.span key={k} className="absolute h-6 rounded-full bg-white/85" style={{ width: 44 - k * 10 }}
          animate={{ x: m <= 2 ? [8 + k * 30, 16 + k * 30, 8 + k * 30] : 140, y: 14 + k * 14, opacity: m <= 2 ? 1 : 0, backgroundColor: m === 0 ? '#9aa6b2' : '#ffffffd9' }}
          transition={{ x: { duration: reduce ? 0 : 6, repeat: m <= 2 ? Infinity : 0 }, default: { duration: 1 } }} />
      ))}
      {m === 0 && !reduce && Array.from({ length: 8 }, (_, k) => (
        <motion.span key={k} className="absolute top-8 h-3 w-[2px] rounded bg-white/80" style={{ left: 10 + k * 12 }} animate={{ y: [0, 44], opacity: [0, 1, 0] }} transition={{ duration: 0.9, repeat: Infinity, delay: k * 0.11, ease: 'linear' }} />
      ))}
      {m === 4 && !reduce && [0, 1, 2].map((k) => <motion.span key={k} className="absolute size-1 rounded-full bg-white" style={{ left: 14 + k * 22, top: 12 + (k % 2) * 10 }} animate={{ opacity: [0.2, 1, 0.2] }} transition={{ duration: 2, repeat: Infinity, delay: k * 0.6 }} />)}
    </motion.div>
  )
}

/** A small sprout pushes up and unfurls when you save. */
export function Sprout() {
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
      <motion.path d="M13 25 V12" stroke="#2f5d50" strokeWidth="2.2" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, ease: EXHALE }} />
      <motion.path d="M13 14 C 7 14 4 10 4 6 C 9 6 13 9 13 14 Z" fill="#87a08a" initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ originX: '13px', originY: '14px' }} transition={{ delay: 0.5, type: 'spring', stiffness: 220, damping: 12 }} />
      <motion.path d="M13 12 C 19 12 22 8 22 4 C 17 4 13 7 13 12 Z" fill="#2f5d50" initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ originX: '13px', originY: '12px' }} transition={{ delay: 0.7, type: 'spring', stiffness: 220, damping: 12 }} />
    </svg>
  )
}

type Entry = { mood: number; sleep: number; note?: string }
const MOOD = ['very low', 'low', 'okay', 'good', 'calm']
/** Once you have a few check-ins this week: a short, kind look back, and one line to keep. */
export function WeekReflect({ log }: { log: Record<string, Entry> }) {
  const week = useMemo(() => Array.from({ length: 7 }, (_, k) => { const d = new Date(); d.setDate(d.getDate() - (6 - k)); return { d, e: log[d.toISOString().slice(0, 10)] } }).filter((x) => x.e), [log])
  const wk = (() => { const d = new Date(); d.setDate(d.getDate() - d.getDay()); return d.toISOString().slice(0, 10) })()
  const [saved, setSaved] = useState<Record<string, string>>(() => local.get('reflections', {}))
  const [text, setText] = useState(saved[wk] ?? '')
  if (week.length < 3) return null
  const best = week.reduce((a, b) => (b.e!.mood > a.e!.mood ? b : a))
  const sleep = (week.reduce((a, x) => a + x.e!.sleep, 0) / week.length).toFixed(1)
  const days = showedUpDays()
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, ease: EXHALE }} className="mx-auto mt-10 max-w-[84rem] px-5">
      <div className="relative overflow-hidden rounded-[2rem] bg-accent p-6 text-on-accent sm:p-8">
        <motion.span aria-hidden="true" className="absolute -right-20 -bottom-24 size-72 rounded-full bg-[radial-gradient(circle,rgba(233,180,140,0.45),transparent_65%)]" animate={{ scale: [1, 1.12, 1] }} transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }} />
        <p className="relative font-mono text-[0.72rem] tracking-[0.16em] uppercase opacity-80">your week, gently</p>
        <div className="relative mt-4 grid gap-4 sm:grid-cols-3">
          {[[`${week.length}`, 'days checked in'], [best.d.toLocaleDateString('en', { weekday: 'long' }), `felt ${MOOD[best.e!.mood]}`], [`${sleep} h`, 'average sleep']].map(([a, b], i) => (
            <motion.div key={b} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 + i * 0.12 }}>
              <p className="serif text-[2rem] leading-none">{a}</p><p className="mt-1 text-[0.9rem] opacity-80">{b}</p>
            </motion.div>
          ))}
        </div>
        <label className="relative mt-6 block">
          <span className="text-[1.05rem]">What helped this week, even a little?</span>
          <input value={text} onChange={(e) => setText(e.target.value.slice(0, 160))} onBlur={() => { const n = { ...saved, [wk]: text.trim() }; setSaved(n); local.set('reflections', n) }}
            className="mt-2 w-full rounded-full border border-on-accent/30 bg-on-accent/10 px-4 py-2.5 text-[16px] placeholder:text-on-accent/60 focus:outline-none" placeholder="A walk, a person, a song…" />
        </label>
        <AnimatePresence>{days > 0 && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="relative mt-4 text-[0.92rem] opacity-85">You’ve shown up for yourself on {days} day{days === 1 ? '' : 's'} so far. That number only ever grows.</motion.p>}</AnimatePresence>
      </div>
    </motion.div>
  )
}
