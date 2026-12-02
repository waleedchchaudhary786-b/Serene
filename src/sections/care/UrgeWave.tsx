import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Play, Pause, RotateCcw } from 'lucide-react'
import { buzz, holdAwake } from '../../native'
import { SourceTag } from '../../components/SourceTag'
import { EXHALE } from '../../utils/motion'
import { Done } from './Done'

/* Urge surfing: an urge rises, peaks and falls like a wave. You don't have to act on it, only ride it. */
const KINDS = {
  comfort: { t: 'Comfort', c: '#7fb5a3', items: ['Wrap up in a blanket or a big jumper', 'Hold something warm, like a cup of chai', 'Put on a song that feels safe', 'Stroke a pet or hold a soft thing'] },
  distract: { t: 'Distract', c: '#d49a4a', items: ['Count backwards from 100 in sevens', 'Name a fruit for every letter, A to Z', 'Tidy one small drawer or shelf', 'Watch something light for ten minutes'] },
  express: { t: 'Express', c: '#c98b6b', items: ['Write exactly how you feel, then tear it up', 'Draw the feeling as a shape or colour', 'Voice-note a friend, even if you don’t send it', 'Sing loudly, or hum one long note'] },
  release: { t: 'Release', c: '#87a08a', items: ['Squeeze a pillow as hard as you can, then let go', 'Walk fast around the room or the roof', 'Rip up old paper or newspaper', 'Splash cool water on your face'] },
} as const
type Kind = keyof typeof KINDS

const W = 600, H = 220
function wavePath(t: number, amp: number) {
  let d = `M0 ${H}`
  for (let x = 0; x <= W; x += 10) {
    const crest = Math.exp(-((x - W / 2) ** 2) / (2 * 110 ** 2)) // a single swell in the middle
    const y = H * 0.78 - amp * crest * H * 0.6 - Math.sin(x / 38 + t * 1.6) * 7 - Math.sin(x / 17 - t * 2.3) * 3
    d += ` L${x} ${y.toFixed(1)}`
  }
  return d + ` L${W} ${H} Z`
}

export function UrgeWave() {
  const [mins, setMins] = useState<5 | 15>(5)
  const [run, setRun] = useState(false)
  const [left, setLeft] = useState(5 * 60)
  const [before, setBefore] = useState(7)
  const [after, setAfter] = useState<number | null>(null)
  const [kind, setKind] = useState<Kind>('comfort')
  const reduce = useReducedMotion()
  const fill = useRef<SVGPathElement>(null), edge = useRef<SVGPathElement>(null)
  const raf = useRef(0)
  const total = mins * 60
  const p = 1 - left / total
  // the swell: builds to a peak around a third of the way, then eases off
  const amp = 0.12 + 0.88 * Math.sin(Math.min(1, p) * Math.PI) ** 1.4 * (p < 0.35 ? 1 : 1 - (p - 0.35) * 0.6)

  useEffect(() => { holdAwake(run); return () => { holdAwake(false) } }, [run])
  useEffect(() => {
    if (!run) return
    const id = setInterval(() => setLeft((l) => {
      if (l <= 1) { setRun(false); return 0 }
      if ((l - 1) % 60 === 0) buzz('tick')
      return l - 1
    }), 1000)
    return () => clearInterval(id)
  }, [run])
  const ampRef = useRef(amp)
  useEffect(() => { ampRef.current = amp }, [amp])
  // The water is drawn straight onto the SVG each frame, never through React, so it stays smooth on phones.
  useEffect(() => {
    const draw = (t: number) => { const d = wavePath(t, ampRef.current); fill.current?.setAttribute('d', d); edge.current?.setAttribute('d', d) }
    if (reduce) { draw(0); return }
    const t0 = performance.now()
    const tick = (now: number) => { if (!document.hidden) draw((now - t0) / 1000); raf.current = requestAnimationFrame(tick) }
    raf.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf.current)
  }, [reduce])
  useEffect(() => { if (reduce) { const d = wavePath(0, amp); fill.current?.setAttribute('d', d); edge.current?.setAttribute('d', d) } }, [reduce, amp])

  const done = left === 0
  const mm = Math.floor(left / 60), ss = String(left % 60).padStart(2, '0')
  const phase = p < 0.05 ? 'Notice the urge. You don’t have to do anything with it.' : p < 0.35 ? 'It is rising. Breathe out slowly and watch it, like a wave far out at sea.' : p < 0.55 ? 'This is the peak. It feels like it will last forever. It won’t.' : p < 0.85 ? 'Feel it start to ease, even a little. Stay on the board.' : 'The wave is passing. You rode it.'

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr]">
      <div>
        <h3 className="text-[2rem]">Ride the wave</h3>
        <p className="mt-2 text-[1.08rem]">Urges, whether to hurt yourself, to drink, to lash out or to give up, rise, peak and pass, usually within minutes. Instead of fighting the wave, you can surf it. <SourceTag ids={['urgeSurf']} /></p>
        <div className="mt-5 flex gap-2" role="radiogroup" aria-label="How long">
          {([5, 15] as const).map((m) => (
            <button key={m} type="button" role="radio" aria-checked={mins === m} onClick={() => { setMins(m); setLeft(m * 60); setRun(false); setAfter(null) }} className={`tap relative rounded-full border px-5 transition-colors duration-500 ${mins === m ? 'border-accent text-on-accent' : 'border-line'}`}>
              {mins === m && <motion.span layoutId="wave-mins" className="absolute inset-0 rounded-full bg-accent" transition={{ duration: 0.5, ease: EXHALE }} />}
              <span className="relative">{m} minutes</span>
            </button>
          ))}
        </div>
        <label className="mt-6 block">
          <span className="label">how strong is the urge right now · {before}/10</span>
          <input type="range" min={0} max={10} value={before} onChange={(e) => setBefore(+e.target.value)} className="mt-2 w-full accent-[var(--accent)]" data-noswipe />
        </label>
        <div className="mt-5 flex gap-2">
          <button type="button" onClick={() => { if (!done) { setRun((r) => !r); buzz('tick') } }} className="btn btn-accent h-14 px-7" disabled={done}>{run ? <><Pause size={18} />Pause</> : <><Play size={18} />{p > 0 ? 'Keep riding' : 'Start riding'}</>}</button>
          <button type="button" onClick={() => { setRun(false); setLeft(total); setAfter(null) }} className="btn btn-ghost h-14" aria-label="Start again"><RotateCcw size={18} /></button>
        </div>
        <p className="mt-5 rounded-2xl bg-alert/10 p-3 text-[0.92rem]">If you are about to hurt yourself and can’t stay safe, <Link to="/safe" className="font-semibold text-alert">open the I’m not safe page</Link> or call 1122.</p>
      </div>

      <div>
        <div className="relative overflow-hidden rounded-[1.75rem] bg-[linear-gradient(180deg,#1d2b45,#2f5d50)] text-[#f3ecdf]">
          <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" aria-hidden="true">
            <defs><linearGradient id="wv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7fb5a3" /><stop offset="1" stopColor="#1f4238" /></linearGradient></defs>
            <path ref={fill} d={wavePath(0, 0.15)} fill="url(#wv)" opacity="0.95" />
            <path ref={edge} d={wavePath(0, 0.15)} fill="none" stroke="#e9f3ee" strokeOpacity="0.5" strokeWidth="2" />
            <motion.circle cx={W / 2} r="9" fill="#ffd9a0" animate={{ cy: H * 0.78 - amp * H * 0.6 - 16 }} transition={{ duration: 1, ease: 'easeOut' }} />
          </svg>
          <div className="absolute inset-x-0 top-0 flex items-start justify-between p-4">
            <p className="font-mono text-[2rem] leading-none" aria-live="off">{mm}:{ss}</p>
            <p className="label !text-[#f3ecdf]/80">{Math.round(p * 100)}%</p>
          </div>
        </div>
        <AnimatePresence mode="wait">
          <motion.p key={phase} initial={{ opacity: 0, y: 8, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0 }} transition={{ duration: 0.7, ease: EXHALE }} className="serif mt-4 min-h-[3.5rem] text-[1.35rem]" aria-live="polite">
            {run || p > 0 ? phase : 'Press start, then pick something to do with your hands while you ride.'}
          </motion.p>
        </AnimatePresence>

        <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Something to do">
          {(Object.keys(KINDS) as Kind[]).map((k) => (
            <button key={k} type="button" role="tab" aria-selected={kind === k} onClick={() => setKind(k)} className={`tap relative rounded-full border px-4 text-[0.92rem] ${kind === k ? 'border-transparent text-[#1d2320]' : 'border-line'}`}>
              {kind === k && <motion.span layoutId="wave-kind" className="absolute inset-0 rounded-full" style={{ background: KINDS[k].c }} transition={{ duration: 0.5, ease: EXHALE }} />}
              <span className="relative">{KINDS[k].t}</span>
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.ul key={kind} className="mt-3 grid gap-2 sm:grid-cols-2" initial="h" animate="s" exit="h" variants={{ h: {}, s: { transition: { staggerChildren: 0.06 } } }}>
            {KINDS[kind].items.map((x) => (
              <motion.li key={x} variants={{ h: { opacity: 0, y: 8 }, s: { opacity: 1, y: 0 } }} className="tilt rounded-2xl border border-line bg-surface p-3 text-[0.95rem]" style={{ borderLeft: `4px solid ${KINDS[kind].c}` }}>{x}</motion.li>
            ))}
          </motion.ul>
        </AnimatePresence>
      </div>

      {done && (
        <div className="lg:col-span-2">
          <Done title="You rode it out." line="The urge came, and you didn’t have to follow it. That is a skill, and it gets easier each time.">
            <span className="w-full text-[0.95rem]">How strong is it now?</span>
            {Array.from({ length: 11 }, (_, n) => (
              <button key={n} type="button" onClick={() => setAfter(n)} className={`tap size-11 rounded-full border ${after === n ? 'border-accent bg-accent text-on-accent' : 'border-line'}`}>{n}</button>
            ))}
            {after !== null && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full text-muted">From {before} to {after}. {after < before ? 'It came down.' : 'It is still strong, and that is okay. Ride another wave, or reach out to someone.'}</motion.p>}
          </Done>
        </div>
      )}
    </div>
  )
}
