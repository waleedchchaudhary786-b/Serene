import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react'
import { SourceTag } from '../../components/SourceTag'
import { EXHALE } from '../../utils/motion'
import { buzz } from '../../native'
import { local } from '../../services/store'
import { Done } from './Done'
import { BuddyFace } from '../../components/chat/Face'
import type { Expression } from '../../services/buddyMood'

/* Catch it, check it, change it: the NHS way of looking at an unhelpful thought from another side. */
const TRAPS = [
  { k: 'all', t: 'All or nothing', e: '“If it isn’t perfect, it’s a failure.”' },
  { k: 'mind', t: 'Mind reading', e: '“They think I’m stupid.”' },
  { k: 'future', t: 'Fortune telling', e: '“It’s going to go badly.”' },
  { k: 'cat', t: 'Catastrophising', e: '“This will ruin everything.”' },
  { k: 'should', t: 'Shoulds', e: '“I should be coping better.”' },
  { k: 'label', t: 'Labelling', e: '“I’m useless.”' },
  { k: 'filter', t: 'Ignoring the good', e: '“That one nice thing doesn’t count.”' },
  { k: 'feel', t: 'Feelings as facts', e: '“I feel hopeless, so it is hopeless.”' },
]
const QS = [
  { k: 'for', q: 'What makes this thought feel true?' },
  { k: 'against', q: 'What doesn’t fit with it? Anything, however small.' },
  { k: 'friend', q: 'What would you say to a friend who had this thought?' },
]
type Saved = { at: number; thought: string; balanced: string; before: number; after: number }

// the companion's face carries the weight of the thought: the more you believe it, the heavier the face
const weight = (v: number): Expression => v >= 85 ? 'sad' : v >= 60 ? 'caring' : v >= 35 ? 'thinking' : v >= 15 ? 'calm' : 'happy'

function Belief({ v, set, label }: { v: number; set: (n: number) => void; label: string }) {
  return (
    <div className="mt-5 flex items-center gap-4">
      <BuddyFace size={64} still exact force={weight(v)} />
      <label className="block flex-1">
        <span className="label">{label} · {v}%</span>
        <input type="range" min={0} max={100} step={5} value={v} onChange={(e) => set(+e.target.value)} className="mt-2 w-full accent-[var(--accent)]" data-noswipe />
      </label>
    </div>
  )
}

export function ThoughtCheck() {
  const [step, setStep] = useState(0)
  const [dir, setDir] = useState(1)
  const [thought, setThought] = useState('')
  const [before, setBefore] = useState(80)
  const [traps, setTraps] = useState<string[]>([])
  const [ans, setAns] = useState<Record<string, string>>({})
  const [balanced, setBalanced] = useState('')
  const [after, setAfter] = useState(50)
  const reduce = useReducedMotion()
  const [caught, setCaught] = useState(false)
  const go = (n: number) => { setDir(n > step ? 1 : -1); setStep(n); buzz('tick') }
  const finish = () => {
    const list = local.get<Saved[]>('thoughts', [])
    local.set('thoughts', [{ at: Date.now(), thought, balanced, before, after }, ...list].slice(0, 30))
    go(3)
  }
  const reset = () => { setThought(''); setTraps([]); setAns({}); setBalanced(''); setBefore(80); setAfter(50); go(0) }
  const can = [thought.trim().length > 2, true, balanced.trim().length > 2]
  const STEPS = ['Catch it', 'Check it', 'Change it']

  return (
    <div className="mx-auto max-w-3xl">
      <h3 className="text-[2rem]">Thought check</h3>
      <p className="mt-2 text-[1.08rem]">When a thought keeps hurting, it can help to slow it down and look at it from another side. Three steps, a few minutes. <SourceTag ids={['reframe']} /></p>
      {step < 3 && (
        <ol className="mt-6 flex items-center gap-2" aria-label="Steps">
          {STEPS.map((t, k) => (
            <li key={t} className="flex flex-1 items-center gap-2">
              <span className={`relative grid size-9 shrink-0 place-items-center rounded-full border-2 font-mono text-sm transition-colors duration-500 ${k <= step ? 'border-accent bg-accent text-on-accent' : 'border-line text-muted'}`}>{k + 1}</span>
              <span className={`hidden text-[0.92rem] sm:block ${k === step ? 'font-semibold' : 'text-muted'}`}>{t}</span>
              {k < 2 && <span className="relative h-[2px] flex-1 overflow-hidden rounded bg-line"><motion.span className="absolute inset-0 origin-left bg-accent" animate={{ scaleX: k < step ? 1 : 0 }} transition={{ duration: 0.6, ease: EXHALE }} /></span>}
            </li>
          ))}
        </ol>
      )}
      <AnimatePresence mode="wait" custom={dir}>
        <motion.div key={step} initial={{ opacity: 0, x: reduce ? 0 : dir * 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: reduce ? 0 : dir * -30 }} transition={{ duration: 0.45, ease: EXHALE }} className="mt-6">
          {step === 0 && (
            <div className="card p-5 sm:p-7">
              <p className="label">catch it</p>
              <h4 className="mt-1 text-[1.5rem]">What is the thought, in its own words?</h4>
              <textarea value={thought} onChange={(e) => setThought(e.target.value)} rows={3} placeholder="e.g. I always mess everything up"
                className="mt-3 w-full rounded-2xl border border-line bg-bg p-3 text-[16px] focus:border-accent focus:outline-none" />
              <Belief v={before} set={setBefore} label="how much do you believe it right now" />
            </div>
          )}
          {step === 1 && (
            <div className="card p-5 sm:p-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="label">check it</p>
                  <h4 className="mt-1 text-[1.5rem]">Does it fall into any of these traps?</h4>
                  <p className="mt-1 text-muted">Everyone’s mind does these. Pick any that fit.</p>
                </div>
                {/* the companion looks for traps with you and is pleased each time you spot one */}
                <BuddyFace size={64} still force={caught ? 'surprised' : traps.length ? 'happy' : 'thinking'} />
              </div>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {TRAPS.map((t) => {
                  const on = traps.includes(t.k)
                  return (
                    <motion.button key={t.k} type="button" whileTap={{ scale: 0.97 }} aria-pressed={on} onClick={() => { setTraps((x) => on ? x.filter((y) => y !== t.k) : [...x, t.k]); buzz('tick'); if (!on) { setCaught(true); setTimeout(() => setCaught(false), 700) } }}
                      className={`relative overflow-hidden rounded-2xl border p-3 text-start transition-colors duration-500 ${on ? 'border-accent' : 'border-line'}`}>
                      <motion.span className="absolute inset-0 origin-left bg-accent/12" initial={false} animate={{ scaleX: on ? 1 : 0 }} transition={{ duration: 0.5, ease: EXHALE }} />
                      <span className="relative block font-semibold">{on ? '✓ ' : ''}{t.t}</span>
                      <span className="relative block text-[0.88rem] text-muted">{t.e}</span>
                    </motion.button>
                  )
                })}
              </div>
              <div className="mt-6 space-y-4">
                {QS.map((q) => (
                  <label key={q.k} className="block">
                    <span className="font-semibold">{q.q}</span>
                    <textarea rows={2} value={ans[q.k] ?? ''} onChange={(e) => setAns((a) => ({ ...a, [q.k]: e.target.value }))}
                      className="mt-1.5 w-full rounded-2xl border border-line bg-bg p-3 text-[16px] focus:border-accent focus:outline-none" />
                  </label>
                ))}
              </div>
            </div>
          )}
          {step === 2 && (
            <div className="card p-5 sm:p-7">
              <p className="label">change it</p>
              <h4 className="mt-1 text-[1.5rem]">A fairer way to see it?</h4>
              <p className="mt-1 text-muted">Not forced positivity. Something more balanced that you can actually believe.</p>
              <blockquote className="mt-3 rounded-2xl bg-ink/5 p-3 text-muted line-through decoration-ink/30">{thought}</blockquote>
              <textarea value={balanced} onChange={(e) => setBalanced(e.target.value)} rows={3} placeholder="e.g. Some things went wrong today, and some went okay. One bad day doesn’t make me a failure."
                className="mt-3 w-full rounded-2xl border border-line bg-bg p-3 text-[16px] focus:border-accent focus:outline-none" />
              <Belief v={after} set={setAfter} label="how much do you believe the old thought now" />
            </div>
          )}
          {step === 3 && (
            <Done title="You looked at it from another side." line={`“${balanced}”`}>
              <div className="w-full max-w-md space-y-2 text-start">
                {[['before', before], ['after', after]].map(([l, v], k) => (
                  <div key={l as string}>
                    <span className="label">{l} · {v}%</span>
                    <div className="mt-1 h-3 overflow-hidden rounded-full bg-line">
                      <motion.div className={`h-full rounded-full ${k ? 'bg-accent' : 'bg-glow'}`} initial={{ width: 0 }} animate={{ width: `${v}%` }} transition={{ delay: 0.6 + k * 0.4, duration: 1.2, ease: EXHALE }} />
                    </div>
                  </div>
                ))}
              </div>
              <button type="button" onClick={reset} className="btn btn-ghost mt-3"><RotateCcw size={16} />Check another thought</button>
            </Done>
          )}
        </motion.div>
      </AnimatePresence>
      {step < 3 && (
        <div className="mt-5 flex items-center justify-between">
          <button type="button" onClick={() => go(step - 1)} disabled={step === 0} className="btn btn-ghost disabled:opacity-30"><ChevronLeft size={16} />Back</button>
          <button type="button" disabled={!can[step]} onClick={() => step === 2 ? finish() : go(step + 1)} className="btn btn-accent disabled:opacity-40">{step === 2 ? 'Finish' : 'Next'}<ChevronRight size={16} /></button>
        </div>
      )}
      <p className="mt-4 text-[0.88rem] text-muted">Saved only on this device. You can clear it any time in Your space.</p>
    </div>
  )
}
