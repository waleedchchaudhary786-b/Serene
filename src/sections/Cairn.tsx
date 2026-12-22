import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react'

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

function Stone({ s, i, p }: { s: typeof STONES[number]; i: number; p: MotionValue<number> }) {
  const start = 0.12 + i * 0.13, end = start + 0.2
  const y = useTransform(p, [start, end], [0, -520])
  const x = useTransform(p, [start, end], [0, i % 2 ? 120 : -120])
  const rotate = useTransform(p, [start, end], [s.rot, s.rot + (i % 2 ? 24 : -24)])
  const opacity = useTransform(p, [start + 0.08, end], [1, 0])
  const blur = useTransform(p, [start, end], ['blur(0px)', 'blur(6px)'])
  return (
    <motion.div style={{ y, x, rotate, opacity, filter: blur }} className="relative -mb-3 grid place-items-center" >
      <svg width={s.w} height={s.h} viewBox={`0 0 ${s.w} ${s.h}`} className="max-w-[80vw] drop-shadow-[0_10px_18px_rgba(30,35,32,0.18)]">
        <path d={s.d} style={{ fill: `var(--hill-${Math.min(5, i + 2)})` }} className="transition-[fill] duration-1000" />
      </svg>
      <span className="absolute font-mono text-[0.72rem] tracking-[0.12em] text-[var(--bg)] uppercase [[data-serene=night]_&]:text-ink">{s.label}</span>
    </motion.div>
  )
}

function Line({ i, p }: { i: number; p: MotionValue<number> }) {
  const a = i / 3, b = (i + 1) / 3
  const inR = i === 0 ? [0, b - 0.06, b] : i === 1 ? [a - 0.04, a + 0.04, b - 0.06, b] : [a - 0.04, a + 0.04, 1]
  const outR = i === 0 ? [1, 1, 0] : i === 1 ? [0, 1, 1, 0] : [0, 1, 1]
  const opacity = useTransform(p, inR, outR)
  const y = useTransform(opacity, (o) => (1 - o) * 24)
  const filter = useTransform(opacity, (o) => `blur(${(1 - o) * 10}px)`)
  return (
    <motion.h2 style={{ opacity, y, filter }} className="absolute inset-x-0 top-0 text-[2.5rem] leading-[1.05] sm:text-[3.6rem] lg:text-[4.4rem]">
      {LINES[i][0]} <span className="ital text-accent block">{LINES[i][1]}</span>
    </motion.h2>
  )
}

export function Cairn() {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const glow = useTransform(p, [0.7, 0.95], [0, 1])
  const baseScale = useTransform(p, [0.7, 0.95], [1, 1.06])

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
            <p className="label mb-6">✦ a small exercise in letting go</p>
            <div className="relative">{[0, 1, 2].map((i) => <Line key={i} i={i} p={p} />)}</div>
          </div>
          <div className="relative flex flex-col items-center justify-end pt-10 lg:pt-0">
            {STONES.map((s, i) => <Stone key={s.label} s={s} i={i} p={p} />)}
            <motion.div style={{ scale: baseScale }} className="relative grid place-items-center">
              <motion.div style={{ opacity: glow }} className="absolute -inset-16 rounded-full bg-[radial-gradient(closest-side,var(--glow),transparent)] opacity-0 blur-2xl" />
              <svg width={BASE.w} height={BASE.h} viewBox={`0 0 ${BASE.w} ${BASE.h}`} className="relative max-w-[86vw] drop-shadow-[0_14px_24px_rgba(30,35,32,0.22)]">
                <path d={BASE.d} style={{ fill: 'var(--peach)' }} />
              </svg>
              <span className="serif ital absolute text-[1.6rem] text-[#1d2320]">you</span>
            </motion.div>
            <div className="mt-4 h-px w-[70%] bg-gradient-to-r from-transparent via-line to-transparent" />
          </div>
        </div>
      </div>
    </section>
  )
}
