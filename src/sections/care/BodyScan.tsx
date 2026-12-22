import { useEffect, useState } from 'react'
import { AnimatePresence, useReducedMotion } from 'motion/react'
import { motion } from '../../utils/loop'
import { Play, Pause, RotateCcw } from 'lucide-react'
import { buzz, holdAwake } from '../../native'
import { SourceTag } from '../../components/SourceTag'
import { EXHALE } from '../../utils/motion'
import { Done } from './Done'

/* A five-minute body scan: a band of warm light moves slowly from the feet to the head. */
const PARTS = [
  { t: 'Feet', y: 92, h: 8, say: 'Notice your feet. The floor under them, warmth or coolness, any tingling. Nothing to change.' },
  { t: 'Legs', y: 70, h: 20, say: 'Move your attention up into your legs. Heavy, light, restless? Let them be held by the chair or floor.' },
  { t: 'Belly', y: 50, h: 12, say: 'Feel your belly rise and fall with each breath. If it is tight, breathe out a little longer.' },
  { t: 'Chest', y: 36, h: 12, say: 'Notice your chest and heartbeat. Whatever is there is allowed to be there.' },
  { t: 'Hands and arms', y: 44, h: 26, wide: true, say: 'Now your hands. Let your fingers soften. Then your arms, all the way up to the shoulders.' },
  { t: 'Shoulders', y: 24, h: 8, say: 'Shoulders often carry the day. On your next breath out, let them drop, even a centimetre.' },
  { t: 'Jaw and face', y: 12, h: 9, say: 'Unclench your jaw. Let your tongue rest. Soften the space between your eyebrows.' },
  { t: 'Whole body', y: 0, h: 100, say: 'Now sense your whole body at once, breathing. You have been here the whole time. Welcome back.' },
]
const EACH = 37 // seconds per part, about five minutes in all

export function BodyScan() {
  const [run, setRun] = useState(false)
  const [t, setT] = useState(0)
  const reduce = useReducedMotion()
  const total = EACH * PARTS.length
  const i = Math.min(PARTS.length - 1, Math.floor(t / EACH))
  const P = PARTS[i]
  const done = t >= total

  useEffect(() => { holdAwake(run); return () => { holdAwake(false) } }, [run])
  useEffect(() => { if (run && t % EACH === 0 && t < total) buzz('in') }, [run, t, total])
  useEffect(() => {
    if (!run) return
    const id = setInterval(() => setT((x) => { if (x + 1 >= total) { setRun(false); return total } return x + 1 }), 1000)
    return () => clearInterval(id)
  }, [run, total])

  const left = total - t
  return (
    <div className="grid items-center gap-10 lg:grid-cols-[1fr_1fr]">
      <div className="relative mx-auto h-[26rem] w-[15rem]" aria-hidden="true">
        <svg viewBox="0 0 100 200" className="absolute inset-0 h-full w-full overflow-visible">
          <defs>
            <clipPath id="body-clip">
              <circle cx="50" cy="20" r="14" />
              <path d="M38 34 h24 q14 2 18 14 l8 46 q1 6 -5 7 q-5 0 -6 -5 l-7 -36 v30 l4 100 q0 7 -7 7 q-6 0 -7 -6 l-8 -78 l-8 78 q-1 6 -7 6 q-7 0 -7 -7 l4 -100 v-30 l-7 36 q-1 5 -6 5 q-6 -1 -5 -7 l8 -46 q4 -12 18 -14 z" />
            </clipPath>
            <linearGradient id="band" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="var(--glow)" stopOpacity="0" /><stop offset=".5" stopColor="var(--glow)" stopOpacity=".95" /><stop offset="1" stopColor="var(--glow)" stopOpacity="0" /></linearGradient>
          </defs>
          <g clipPath="url(#body-clip)">
            <rect x="0" y="0" width="100" height="200" fill="var(--accent)" opacity=".18" />
            <motion.rect x="0" width="100" fill="url(#band)"
              initial={false} animate={{ y: (P.y / 100) * 200 - 10, height: (P.h / 100) * 200 + 20, opacity: run || t > 0 ? 1 : 0.35 }} transition={{ duration: reduce ? 0 : 2.4, ease: EXHALE }} />
            {!reduce && run && <motion.rect x="0" y="0" width="100" height="200" fill="var(--glow)" animate={{ opacity: [0, 0.12, 0] }} transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }} />}
          </g>
          <circle cx="50" cy="20" r="14" fill="none" stroke="var(--line)" />
        </svg>
        {!reduce && run && <motion.span className="absolute inset-[-10%] -z-10 rounded-full bg-[radial-gradient(circle,var(--glow),transparent_65%)]" animate={{ opacity: [0.1, 0.28, 0.1], scale: [0.95, 1.05, 0.95] }} transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }} />}
      </div>

      <div>
        <h3 className="text-[2rem]">Five-minute body scan</h3>
        <p className="mt-2 text-[1.08rem]">A mindfulness practice that moves your attention slowly through the body, so your mind has somewhere quiet to rest. Good before sleep, or when everything feels like too much. <SourceTag ids={['mindful']} /></p>
        <AnimatePresence mode="wait">
          <motion.div key={run || t > 0 ? i : 'idle'} initial={{ opacity: 0, y: 10, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0 }} transition={{ duration: 0.8, ease: EXHALE }} className="mt-6 min-h-[8rem]" aria-live="polite">
            {run || t > 0 ? (<><p className="label">{i + 1} of {PARTS.length} · {P.t}</p><p className="serif mt-2 text-[1.5rem]">{P.say}</p></>) : <p className="serif text-[1.5rem] text-muted">Sit or lie comfortably. You can close your eyes; your phone will give a soft buzz at each new part.</p>}
          </motion.div>
        </AnimatePresence>
        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-line"><motion.div className="h-full rounded-full bg-accent" animate={{ width: `${(t / total) * 100}%` }} transition={{ duration: 1, ease: 'linear' }} /></div>
        <div className="mt-5 flex items-center gap-2">
          <button type="button" onClick={() => { if (!done) setRun((r) => !r) }} disabled={done} className="btn btn-accent h-14 px-7">{run ? <><Pause size={18} />Pause</> : <><Play size={18} />{t > 0 ? 'Carry on' : 'Begin'}</>}</button>
          <button type="button" onClick={() => { setRun(false); setT(0) }} className="btn btn-ghost h-14" aria-label="Start again"><RotateCcw size={18} /></button>
          <span className="ml-auto font-mono text-muted">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</span>
        </div>
      </div>
      {done && <div className="lg:col-span-2"><Done title="Back in your body." line="Five quiet minutes, given to yourself. Notice how you feel now, without judging it." /></div>}
    </div>
  )
}
