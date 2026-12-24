import { Ico } from '../components/Ico'
import { useRef } from 'react'
import { motion, useReducedMotion, useSpring, useTransform, type MotionValue } from 'motion/react'
import { useScroll } from '../utils/scroll'

/* A stack of stones, the things people carry. Scroll lifts them away one by one until only "you" is left. */
const STONES = [ // top → bottom
  { label: 'what if…', w: 150, h: 70, rot: -6, d: 'M10 40 C 6 14 40 2 80 4 C 124 6 148 22 146 42 C 144 62 110 70 74 68 C 34 66 12 60 10 40Z' },
  { label: 'racing thoughts', w: 210, h: 82, rot: 4, d: 'M8 46 C 4 18 54 4 108 6 C 166 8 206 22 204 46 C 202 70 160 80 104 78 C 46 76 12 70 8 46Z' },
  { label: 'missed sleep', w: 250, h: 88, rot: -3, d: 'M10 48 C 8 18 66 6 128 6 C 196 6 246 22 244 48 C 242 74 190 86 124 84 C 56 82 12 76 10 48Z' },
  { label: 'pressure', w: 290, h: 94, rot: 2, d: 'M10 50 C 8 20 74 6 146 6 C 222 6 286 24 284 50 C 282 78 220 92 144 90 C 64 88 12 80 10 50Z' },
]
const BASE = { w: 340, h: 104, d: 'M12 54 C 10 20 88 6 170 6 C 256 6 332 24 330 56 C 328 86 254 100 168 98 C 80 96 14 88 12 54Z' }

const LINES = [
  ['Some days you carry', 'a lot.'],
  ['Racing thoughts. Missed sleep.', 'Pressure that won’t switch off.'],
  ['Set some of it down.', 'You are what’s left, and that’s enough.'],
]

/** 0 before a, 1 after b, easing in and out between. */
const soft = (v: number, a: number, b: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }

/** Light from above, shade below, a vein and a few grains, so each shape reads as a stone. */
function Skin({ s: { w, h, d } }: { s: { w: number; h: number; d: string } }) {
  const id = `stone-skin-${w}`, at = (x: number, y: number) => `${(w * x).toFixed(1)} ${(h * y).toFixed(1)}`
  return (
    <g>
      <defs>
        <linearGradient id={id} x1=".35" y1="0" x2=".6" y2="1">
          <stop offset="0" stopColor="#fff6e6" stopOpacity=".3" /><stop offset=".45" stopColor="#fff6e6" stopOpacity="0" /><stop offset=".6" stopColor="#121514" stopOpacity="0" /><stop offset="1" stopColor="#121514" stopOpacity=".3" />
        </linearGradient>
      </defs>
      <path d={d} fill={`url(#${id})`} />
      <path d={`M${at(0.22, 0.27)} C${at(0.34, 0.15)} ${at(0.5, 0.13)} ${at(0.66, 0.16)}`} fill="none" stroke="#fff6e6" strokeOpacity=".38" strokeWidth="1.6" strokeLinecap="round" />
      <path d={`M${at(0.2, 0.74)} C${at(0.36, 0.84)} ${at(0.5, 0.72)} ${at(0.64, 0.8)} S${at(0.8, 0.78)} ${at(0.84, 0.7)}`} fill="none" stroke="#fff6e6" strokeOpacity=".2" strokeWidth="1.2" strokeLinecap="round" />
      {[[0.14, 0.5], [0.27, 0.86], [0.45, 0.88], [0.74, 0.24], [0.88, 0.52], [0.7, 0.87]].map(([x, y], k) => <circle key={k} cx={w * x} cy={h * y} r={k % 2 ? 1.1 : 1.6} fill="#121514" opacity=".2" />)}
    </g>
  )
}

function Stone({ s, i, p }: { s: typeof STONES[number]; i: number; p: MotionValue<number> }) {
  // each stone lifts off slowly, drifts aside as it rises, and is gone before the next one stirs
  const start = 0.06 + i * 0.13, side = i % 2 ? 1 : -1
  const u = useTransform(p, (v) => Math.min(1, Math.max(0, (v - start) / 0.34)))
  const y = useTransform(u, (v) => -400 * v ** 1.9)
  const x = useTransform(u, (v) => side * (74 * v * v + 22 * Math.sin(v * Math.PI) ** 2))
  const rotate = useTransform(u, (v) => s.rot + side * 14 * soft(v, 0, 1))
  const opacity = useTransform(u, (v) => 1 - soft(v, 0.4, 0.95))
  const scale = useTransform(u, (v) => 1 - 0.14 * soft(v, 0, 1))
  return (
    <motion.div style={{ y, x, rotate, opacity, scale, willChange: 'transform, opacity' }} className="relative -mb-3 grid place-items-center" >
      <svg width={s.w} height={s.h} viewBox={`0 0 ${s.w} ${s.h}`} className="max-w-[80vw] drop-shadow-[0_10px_18px_rgba(30,35,32,0.18)]">
        <path d={s.d} style={{ fill: `var(--hill-${Math.min(5, i + 2)})` }} className="transition-[fill] duration-1000" />
        <Skin s={s} />
      </svg>
      <span className="absolute font-mono text-[0.72rem] tracking-[0.12em] text-[var(--bg)] uppercase [[data-serene=night]_&]:text-ink">{s.label}</span>
    </motion.div>
  )
}

function Line({ i, p }: { i: number; p: MotionValue<number> }) {
  const a = i / 3, b = (i + 1) / 3
  const come = (v: number) => (i ? soft(v, a - 0.03, a + 0.1) : 1), go = (v: number) => (i < 2 ? soft(v, b - 0.12, b) : 0)
  const opacity = useTransform(p, (v) => come(v) * (1 - go(v)))
  const y = useTransform(p, (v) => (1 - come(v)) * 24 - go(v) * 24)
  // the second half of each line follows a moment later
  const late = (v: number) => (i ? soft(v, a + 0.01, a + 0.15) : 1)
  const opacity2 = useTransform(p, late), y2 = useTransform(p, (v) => (1 - late(v)) * 18)
  return (
    <motion.h2 style={{ opacity, y, willChange: 'transform, opacity' }} className="absolute inset-x-0 top-0 text-[2.5rem] leading-[1.05] sm:text-[3.6rem] lg:text-[4.4rem]">
      {LINES[i][0]} <motion.span style={{ opacity: opacity2, y: y2 }} className="ital text-accent block">{LINES[i][1]}</motion.span>
    </motion.h2>
  )
}

export function Cairn() {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const p = useSpring(scrollYProgress, { stiffness: 80, damping: 25, mass: 0.4, restDelta: 0.0001 })
  const glow = useTransform(p, (v) => 0.75 * soft(v, 0.3, 0.92))
  const baseScale = useTransform(p, (v) => 0.97 + 0.09 * soft(v, 0.15, 0.92))
  const baseY = useTransform(p, (v) => -96 * soft(v, 0.6, 0.95))
  // once the weight is gone, "you" rises, two rings spread from it, and its light falls on the ground below
  const ring1 = useTransform(p, (v) => 0.85 + 0.4 * soft(v, 0.58, 0.95)), ring1o = useTransform(p, (v) => 0.5 * soft(v, 0.62, 0.88))
  const ring2 = useTransform(p, (v) => 0.85 + 0.75 * soft(v, 0.62, 0.97)), ring2o = useTransform(p, (v) => 0.25 * soft(v, 0.68, 0.94))
  const pool = useTransform(p, (v) => 0.5 * soft(v, 0.6, 0.95)), poolW = useTransform(p, (v) => 0.4 + 0.6 * soft(v, 0.6, 0.95))

  if (reduce) {
    return (
      <section className="mx-auto max-w-[84rem] px-5 py-24">
        <h2 className="text-[2.6rem] sm:text-[3.6rem]">Some days you carry a lot. <span className="ital text-accent">Set some of it down here.</span></h2>
      </section>
    )
  }

  return (
    <section ref={ref} className="relative h-[320vh]" aria-label="Setting things down">
      <div className="sticky top-0 flex h-[100dvh] items-center overflow-hidden">
        <div className="mx-auto grid w-full max-w-[84rem] items-center gap-6 px-5 lg:grid-cols-2">
          <div className="relative h-[11rem] sm:h-[14rem] lg:h-[16rem]">
            <p className="label mb-6"><Ico n="stones" lead />a small exercise in letting go</p>
            <div className="relative">{[0, 1, 2].map((i) => <Line key={i} i={i} p={p} />)}</div>
          </div>
          <div className="relative flex flex-col items-center justify-end pt-10 lg:pt-0">
            {STONES.map((s, i) => <Stone key={s.label} s={s} i={i} p={p} />)}
            <motion.div style={{ scale: baseScale, y: baseY, willChange: 'transform' }} className="relative grid place-items-center">
              <motion.div style={{ opacity: glow }} className="absolute -inset-16 rounded-full bg-[radial-gradient(closest-side,var(--glow),transparent)]" />
              {([[ring1, ring1o], [ring2, ring2o]] as const).map(([scale, opacity], k) => <motion.div key={k} aria-hidden="true" style={{ scale, opacity }} className="pointer-events-none absolute inset-0 rounded-[50%] border border-accent" />)}
              <svg width={BASE.w} height={BASE.h} viewBox={`0 0 ${BASE.w} ${BASE.h}`} className="relative max-w-[86vw] drop-shadow-[0_14px_24px_rgba(30,35,32,0.22)]">
                <path d={BASE.d} style={{ fill: 'var(--peach)' }} />
                <Skin s={BASE} />
              </svg>
              <span className="serif ital absolute text-[1.6rem] text-[#1d2320]">you</span>
            </motion.div>
            <div className="relative mt-4 h-px w-[70%] bg-gradient-to-r from-transparent via-line to-transparent">
              <motion.div aria-hidden="true" style={{ opacity: pool, scaleX: poolW }} className="pointer-events-none absolute inset-x-[8%] -top-3.5 h-7 rounded-[50%] bg-[radial-gradient(closest-side,var(--glow),transparent)]" />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
