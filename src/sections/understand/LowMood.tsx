import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, useInView, useReducedMotion } from 'motion/react'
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
/** Specks of light in the air: [x, where in its climb it starts, how fast]. */
const MOTES = [[30, 0.12, 1.1], [58, 0.64, 0.8], [86, 0.36, 1.3], [112, 0.88, 0.9], [138, 0.22, 1.2], [186, 0.52, 1], [212, 0.06, 0.85], [238, 0.74, 1.25], [266, 0.42, 0.95], [294, 0.94, 1.15]]
/** A point u (0 to 1) along the spiral when it is lifted by l and turned by p: across, down, and how near it is to you (-1 to 1). */
function onSpiral(u: number, l: number, p: number) {
  const a = u * 3.2 * Math.PI * 2 + p, r = 12 + u * (50 + 62 * l)
  return [160 + Math.cos(a) * r, 252 - u * (104 + 100 * l) + Math.sin(a) * r * 0.26, Math.sin(a)]
}
/** The spiral as a ribbon winding round a low sun. Each small thing lifts it, opens it, adds a bead of light and raises the sun. */
function SpiralScene({ count, up, label }: { count: number; up: boolean; label: string }) {
  const still = useReducedMotion(), box = useRef<SVGSVGElement>(null), live = useInView(box, { margin: '10%' })
  const mem = useRef({ l: 0, d: -0.6, p: 0, m: 0, b: SMALL.map(() => 0) })
  useEffect(() => {
    const el = box.current, s = mem.current
    if (!el) return
    const lift = Math.min(1, count / SMALL.length) ** 0.75, dir = up ? 1 : -0.6
    const all = (k: string) => [...el.querySelectorAll(`[data-sp="${k}"]`)]
    const [far] = all('far'), [near] = all('near'), [sun] = all('sun'), [halo] = all('halo'), farB = all('far-bead'), nearB = all('near-bead'), motes = all('mote')
    const draw = () => {
      const d = ['', '']; let was: number | null = null
      for (let k = 0; k <= 150; k++) {
        const [x, y, z] = onSpiral(k / 150, s.l, s.p), side = z >= 0 ? 1 : 0, at = `${x.toFixed(1)} ${y.toFixed(1)}`
        if (was !== null && side !== was) d[was] += `L${at}`
        d[side] += (side === was ? 'L' : 'M') + at; was = side
      }
      far.setAttribute('d', d[0] || 'M0 0'); near.setAttribute('d', d[1] || 'M0 0')
      const y = 250 - 164 * s.l
      sun.setAttribute('cy', y.toFixed(1)); sun.setAttribute('opacity', (0.6 + 0.4 * s.l).toFixed(3))
      halo.setAttribute('cy', y.toFixed(1)); halo.setAttribute('r', (70 + 80 * s.l).toFixed(1)); halo.setAttribute('opacity', (0.3 + 0.55 * s.l).toFixed(3))
      s.b.forEach((b, k) => {
        const [x, by, z] = onSpiral(0.24 + k * 0.135, s.l, s.p), t = `translate(${x.toFixed(1)} ${by.toFixed(1)}) scale(${(b * (0.82 + 0.18 * z)).toFixed(3)})`
        farB[k].setAttribute('transform', t); nearB[k].setAttribute('transform', t)
        farB[k].setAttribute('opacity', z < 0 && b > 0.01 ? '.6' : '0'); nearB[k].setAttribute('opacity', z >= 0 && b > 0.01 ? '1' : '0')
      })
      motes.forEach((m, k) => {
        const [x, start, pace] = MOTES[k], u = (((start - s.m * pace) % 1) + 1) % 1
        m.setAttribute('cx', (x + Math.sin(u * 6 + k) * 5).toFixed(1)); m.setAttribute('cy', (30 + 205 * u).toFixed(1)); m.setAttribute('opacity', (Math.sin(u * Math.PI) * (0.3 + 0.5 * s.l)).toFixed(3))
      })
    }
    if (still) { s.l = lift; s.d = dir; s.b = s.b.map((_, k) => (k < count ? 1 : 0)); draw(); return }
    draw()
    if (!live) return
    let raf = 0, last = performance.now()
    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now
      const slow = 1 - Math.exp(-dt * 1.7), quick = 1 - Math.exp(-dt * 4)
      s.l += (lift - s.l) * slow; s.d += (dir - s.d) * slow; s.p -= dt * 0.75 * s.d; s.m += dt * 0.06 * s.d
      s.b = s.b.map((b, k) => b + ((k < count ? 1 : 0) - b) * quick); draw(); raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [count, up, live, still])
  const tone = up ? 'var(--accent)' : 'var(--muted)', transition = 'stroke 1.2s ease, fill 1.2s ease'
  return (
    <div className="card overflow-hidden">
      <svg ref={box} viewBox="0 0 320 300" className="block w-full" role="img" aria-label={label}>
        <defs><radialGradient id="sp-halo"><stop offset="0" stopColor="var(--glow)" stopOpacity=".6" /><stop offset=".5" stopColor="var(--glow)" stopOpacity=".18" /><stop offset="1" stopColor="var(--glow)" stopOpacity="0" /></radialGradient></defs>
        <circle data-sp="halo" cx="160" fill="url(#sp-halo)" />
        <path d="M0 234 C60 206 120 212 180 226 S280 212 320 220 V300 H0Z" style={{ fill: 'color-mix(in oklab, var(--accent) 20%, var(--surface))' }} />
        {MOTES.map((_, k) => <circle key={k} data-sp="mote" r={k % 3 ? 1.8 : 2.6} style={{ fill: up ? 'var(--glow)' : 'var(--muted)', transition }} />)}
        <path data-sp="far" fill="none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: `color-mix(in oklab, ${tone} 42%, var(--surface))`, transition }} />
        {SMALL.map((k) => <g key={k} data-sp="far-bead" opacity="0"><circle r="8" fill="var(--glow)" /></g>)}
        <circle data-sp="sun" cx="160" r="25" fill="var(--glow)" />
        <path data-sp="near" fill="none" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: tone, transition }} />
        {SMALL.map((k) => <g key={k} data-sp="near-bead" opacity="0"><circle r="17" fill="var(--glow)" opacity=".22" /><circle r="8.5" fill="var(--glow)" stroke="var(--surface)" strokeWidth="2.5" /></g>)}
        <path d="M0 262 C56 236 116 231 170 240 S268 262 320 244 V300 H0Z" style={{ fill: 'color-mix(in oklab, var(--accent) 38%, var(--surface))' }} />
      </svg>
    </div>
  )
}

export function LowSpiral() {
  const [on, setOn] = useState<string[]>([])
  const up = on.length >= 2, words = up ? UP : DOWN
  return (
    <div className="grid items-center gap-8 lg:grid-cols-[1fr_1fr]">
      <div className="relative mx-auto w-full max-w-[26rem]">
        <SpiralScene count={on.length} up={up} label={up ? 'The spiral is turning upwards' : 'The spiral is turning downwards'} />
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
