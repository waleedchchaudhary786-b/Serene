import { useState } from 'react'
import { AnimatePresence, useReducedMotion } from 'motion/react'
import { motion } from '../../utils/loop'
import { EXHALE } from '../../utils/motion'
import { SourceTag } from '../../components/SourceTag'
import { buzz } from '../../native'

/** Everyday sadness and depression, side by side. A slider moves between them so the difference can be felt, not only read. */
const ROWS: [string, string, string][] = [
  ['How long', 'Comes and goes, and eases', 'Most of the day, nearly every day, for two weeks or more'],
  ['Joy', 'You can still enjoy some things', 'Things you used to love feel flat'],
  ['How you see yourself', 'You feel bad about what happened', 'You feel worthless, or guilty about everything'],
  ['Daily life', 'You mostly keep going', 'Studies, work or home life get hard to manage'],
]
export function SadOrLow() {
  const [low, setLow] = useState(false)
  return (
    <div className="card overflow-hidden">
      <div className="relative grid grid-cols-2 p-1.5">
        <motion.span aria-hidden="true" className="absolute inset-y-1.5 start-1.5 w-[calc(50%-0.375rem)] rounded-[1.2rem]" initial={false}
          animate={{ x: low ? (document.documentElement.dir === 'rtl' ? '-100%' : '100%') : '0%', backgroundColor: low ? '#2c3a47' : '#c9d3c6' }} transition={{ type: 'spring', stiffness: 220, damping: 28 }} />
        {['Feeling sad', 'Depression'].map((t, k) => (
          <button key={t} type="button" aria-pressed={low === !!k} onClick={() => { setLow(!!k); buzz('tick') }}
            className={`tap relative px-3 py-3 font-semibold transition-colors duration-500 ${low === !!k ? (k ? 'text-[#eef2f4]' : 'text-[#1d2320]') : 'text-muted'}`}>{t}</button>
        ))}
      </div>
      <dl className="divide-y divide-line px-5 sm:px-6">
        {ROWS.map(([k, a, b], i) => (
          <div key={k} className="grid gap-1 py-4 sm:grid-cols-[11rem_1fr] sm:gap-4">
            <dt className="text-[0.95rem] text-muted">{k}</dt>
            <dd className="relative overflow-hidden">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span key={String(low)} className="block" initial={{ opacity: 0, y: low ? 14 : -14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: low ? -10 : 10 }} transition={{ duration: 0.4, delay: i * 0.05, ease: EXHALE }}>{low ? b : a}</motion.span>
              </AnimatePresence>
            </dd>
          </div>
        ))}
      </dl>
      <p className="border-t border-line px-5 py-3 text-[0.9rem] text-muted sm:px-6">Only a trained professional can diagnose depression. <SourceTag ids={['whoDep', 'depSigns']} /></p>
    </div>
  )
}

/** The low-mood spiral. Low mood makes us do less, doing less gives us less to feel good about. Each small thing turns it a notch the other way. */
const SMALL = ['Step outside for five minutes', 'Reply to one message', 'Shower and change clothes', 'Sit with family for one cup of chai', 'Ten minutes of something you used to enjoy', 'Tidy one corner of the room']
const DOWN = ['Low mood', 'You do less', 'Less to enjoy', 'Lower mood']
const UP = ['One small thing', 'A little lift', 'A bit more energy', 'The next small thing']
export function LowSpiral() {
  const [on, setOn] = useState<string[]>([])
  const reduce = useReducedMotion()
  const up = on.length >= 2, words = up ? UP : DOWN
  // a spiral that tightens as mood sinks and opens as small things add up
  const turns = 2.6, open = 0.55 + on.length * 0.075
  const pts = Array.from({ length: 120 }, (_, i) => { const p = i / 119, a = p * turns * Math.PI * 2 - Math.PI / 2, r = 14 + p * 108 * open; return `${(140 + Math.cos(a) * r).toFixed(1)} ${(140 + Math.sin(a) * r).toFixed(1)}` })
  const d = 'M' + pts.join(' L')
  return (
    <div className="grid items-center gap-8 lg:grid-cols-[1fr_1fr]">
      <div className="relative mx-auto w-full max-w-[22rem]">
        <svg viewBox="0 0 280 280" className="w-full overflow-visible" role="img" aria-label={up ? 'The spiral is turning upwards' : 'The spiral is turning downwards'}>
          <motion.circle cx="140" cy="140" fill="var(--glow)" initial={false} animate={{ r: 16 + on.length * 15, opacity: 0.12 + on.length * 0.05 }} transition={{ duration: 1.2, ease: EXHALE }} />
          <motion.g animate={reduce ? {} : { rotate: up ? 360 : -360 }} key={String(up)} transition={{ duration: 46, repeat: Infinity, ease: 'linear' }} style={{ originX: '140px', originY: '140px', transformBox: 'view-box' }}>
            <motion.path fill="none" strokeWidth="6" strokeLinecap="round" initial={false} animate={{ d, stroke: up ? 'var(--accent)' : 'var(--muted)' }} transition={{ duration: 1.1, ease: EXHALE }} />
          </motion.g>
          <motion.circle cx="140" cy="140" r="9" initial={false} animate={{ fill: up ? 'var(--accent)' : 'var(--muted)', scale: up ? [1, 1.4, 1] : 1 }} transition={{ duration: 0.8 }} style={{ originX: '140px', originY: '140px', transformBox: 'view-box' }} />
        </svg>
        <ol className="mt-4 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[0.95rem]" aria-live="polite">
          {words.map((w, i) => (
            <motion.li key={w} initial={{ opacity: 0, y: up ? 10 : -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.12, duration: 0.6, ease: EXHALE }} className="flex items-center gap-2">
              <span className={up ? 'font-semibold text-accent' : 'text-muted'}>{w}</span>{i < 3 && <span aria-hidden="true" className="text-glow rtl:rotate-180">→</span>}
            </motion.li>
          ))}
        </ol>
      </div>
      <div>
        <p>When mood drops, we cancel plans and stay in bed. It makes sense, but it also takes away the things that lift us. Waiting to feel motivated rarely works. Doing one small thing first often does. <SourceTag ids={['activation', 'whoDep']} /></p>
        <p className="mt-4 text-[0.95rem] text-muted">Tap two or three you could manage this week.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {SMALL.map((s) => { const a = on.includes(s); return (
            <motion.button key={s} type="button" aria-pressed={a} whileTap={{ scale: 0.95 }} onClick={() => { setOn((x) => (a ? x.filter((y) => y !== s) : [...x, s])); buzz('tick') }}
              className={`tap flex items-center gap-2 rounded-full border px-4 py-2 text-[0.95rem] transition-colors duration-500 ${a ? 'border-accent bg-accent text-on-accent' : 'border-line bg-surface hover:border-accent'}`}>
              <motion.span aria-hidden="true" initial={false} animate={{ rotate: a ? 0 : -90, scale: a ? 1 : 0.8 }}>{a ? '✓' : '+'}</motion.span>{s}
            </motion.button>
          ) })}
        </div>
      </div>
    </div>
  )
}
