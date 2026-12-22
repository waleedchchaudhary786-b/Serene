import { useEffect, useRef } from 'react'
import { AnimatePresence, useReducedMotion } from 'motion/react'
import { motion, watch } from '../../utils/loop'
import { BuddyFace } from '../../components/chat/Face'
import type { Expression } from '../../services/buddyMood'
import { useTheme } from '../../theme/ThemeProvider'
import { EXHALE } from '../../utils/motion'

/* The sea for Ride the wave.
   - Three layers of water move at their own pace; the middle one carries the swell, which builds, crests with spray, and settles.
   - The sky darkens toward the peak and warms into dawn as the wave passes. At night there are more stars.
   - Kiran (or Mahtab at night) rides the crest on a small board, tilting with the slope, and their face moves through the ride with you.
   - A breathing cue (in for 4, out for 6) sits under the timer, and a rail along the bottom shows where you are in the wave.
   Everything that moves each frame is written straight to the SVG and to one transform, never through React, so it stays smooth on phones. */
export const W = 600, H = 320
const MAIN = H * 0.8, BACK = 170, FRONT = 300

const gauss = (x: number, c: number, sl: number, sr: number) => Math.exp(-((x - c) ** 2) / (2 * (x < c ? sl : sr) ** 2))
const mainY = (x: number, t: number, a: number) => MAIN - a * 142 * gauss(x, W / 2, 150, 112) - Math.sin(x / 38 + t * 1.6) * 7 - Math.sin(x / 17 - t * 2.3) * 3
const backY = (x: number, t: number, a: number) => BACK - a * 26 * gauss(x, W / 2, 230, 230) - Math.sin(x / 60 + t * 0.5) * 9 - Math.sin(x / 23 - t * 0.9) * 4
const frontY = (x: number, t: number) => FRONT - Math.sin(x / 29 + t * 2.2) * 6 - Math.sin(x / 11 - t * 3.1) * 2.5
function path(f: (x: number) => number) {
  let d = `M0 ${H}`
  for (let x = 0; x <= W; x += 8) d += ` L${x} ${f(x).toFixed(1)}`
  return d + ` L${W} ${H} Z`
}
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const mix = (a: string, b: string, t: number) => { const [x, y] = [hex(a), hex(b)]; return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('') }

export const PHASES = ['notice', 'rising', 'peak', 'easing', 'passed'] as const
export const phaseAt = (p: number) => (p < 0.05 ? 0 : p < 0.35 ? 1 : p < 0.55 ? 2 : p < 0.85 ? 3 : 4)
const FACE: Expression[] = ['curious', 'thinking', 'caring', 'calm', 'joy']
const STARS = Array.from({ length: 26 }, (_, i) => [((i * 97) % 590) + 5, ((i * 53) % 120) + 8, 0.6 + ((i * 7) % 5) * 0.25])

export function WaveScene({ p, amp, run, started, done, elapsed, mm, ss }: { p: number; amp: number; run: boolean; started: boolean; done: boolean; elapsed: number; mm: number; ss: string }) {
  const reduce = useReducedMotion()
  const night = useTheme().theme === 'night'
  const box = useRef<HTMLDivElement>(null), rider = useRef<HTMLDivElement>(null)
  const back = useRef<SVGPathElement>(null), main = useRef<SVGPathElement>(null), foam = useRef<SVGPathElement>(null), front = useRef<SVGPathElement>(null), spray = useRef<SVGGElement>(null)
  const target = useRef(amp)
  useEffect(() => { target.current = amp }, [amp])

  useEffect(() => {
    let raf = 0, cur = target.current, last = performance.now(), scale = 1
    const t0 = performance.now()
    const ro = new ResizeObserver(() => { scale = (box.current?.clientWidth ?? W) / W }); if (box.current) ro.observe(box.current)
    const drops = Array.from({ length: 28 }, () => ({ x: 0, y: 0, vx: 0, vy: 0, life: 0 }))
    const draw = (t: number, dt: number) => {
      cur += (target.current - cur) * Math.min(1, dt * 1.4) // ease toward the new height, so the swell never jumps
      back.current?.setAttribute('d', path((x) => backY(x, t, cur)))
      const m = path((x) => mainY(x, t, cur))
      main.current?.setAttribute('d', m); foam.current?.setAttribute('d', m)
      front.current?.setAttribute('d', path((x) => frontY(x, t)))
      // the rider sits on the crest, drifting a little and tilting with the slope
      const rx = W / 2 - 22 + Math.sin(t * 0.45) * 16, ry = mainY(rx, t, cur)
      const tilt = Math.max(-24, Math.min(24, (Math.atan2(mainY(rx + 5, t, cur) - mainY(rx - 5, t, cur), 10) * 180) / Math.PI))
      if (rider.current) rider.current.style.transform = `translate3d(${rx * scale}px, ${ry * scale}px, 0) rotate(${tilt}deg) scale(${Math.max(0.6, Math.min(1, scale * 1.05))})`
      // spray off the crest when the wave is big
      const g = spray.current
      if (g && !reduce) {
        drops.forEach((d, i) => {
          if (d.life <= 0 && cur > 0.42 && Math.random() < dt * 9 * cur) {
            const x = W / 2 + 6 + Math.random() * 30
            Object.assign(d, { x, y: mainY(x, t, cur), vx: 20 + Math.random() * 60, vy: -(40 + Math.random() * 70) * cur, life: 0.7 + Math.random() * 0.5 })
          }
          if (d.life > 0) { d.life -= dt; d.vy += 140 * dt; d.x += d.vx * dt; d.y += d.vy * dt }
          const c = g.children[i] as SVGCircleElement | undefined
          if (c) { c.setAttribute('cx', d.x.toFixed(1)); c.setAttribute('cy', d.y.toFixed(1)); c.setAttribute('opacity', d.life > 0 ? Math.min(1, d.life * 1.6).toFixed(2) : '0') }
        })
      }
    }
    if (reduce) { draw(0, 1); return () => ro.disconnect() }
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now
      if (!document.hidden) draw((now - t0) / 1000, dt)
      raf = requestAnimationFrame(tick)
    }
    // only while the sea can be seen
    const stop = box.current ? watch(box.current, (on) => { cancelAnimationFrame(raf); if (on) { last = performance.now(); raf = requestAnimationFrame(tick) } }) : undefined
    return () => { stop?.(); cancelAnimationFrame(raf); ro.disconnect() }
  }, [reduce])

  // how the sky feels: stormier toward the peak, dawn as the wave passes
  const storm = Math.min(1, Math.max(0, (amp - 0.2) / 0.7)), dawn = done ? 1 : Math.max(0, (p - 0.7) / 0.3)
  const dark = night ? 0.45 : 0
  const top = mix(mix(mix('#2d4569', '#1b1f33', storm), '#4d7a96', dawn), '#0c1220', dark)
  const bottom = mix(mix(mix('#6f9c92', '#5a3d4f', storm), '#f1b98a', dawn), '#1c2a33', dark * 0.8)
  const seaTop = mix(mix('#7fb5a3', '#5e7f86', storm), '#8fc4b2', dawn), seaBack = mix('#3f6b66', '#3b4658', storm)
  const ph = phaseAt(p)
  const face: Expression = done ? 'joy' : started ? FACE[ph] : 'calm'
  const breathIn = elapsed % 10 < 4

  return (
    <div ref={box} className="relative overflow-hidden rounded-[1.75rem] text-[#f3ecdf]" style={{ background: `linear-gradient(180deg, ${top}, ${bottom})`, transition: 'background 1.2s ease' }}>
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" aria-hidden="true">
        <defs>
          <linearGradient id="ws-main" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={seaTop} /><stop offset="1" stopColor="#1f4a40" /></linearGradient>
          <linearGradient id="ws-back" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={seaBack} /><stop offset="1" stopColor="#1d3530" /></linearGradient>
          <radialGradient id="ws-sun"><stop offset="0" stopColor="#ffe2b8" stopOpacity=".9" /><stop offset="1" stopColor="#ffe2b8" stopOpacity="0" /></radialGradient>
        </defs>
        {/* stars, brighter at night, fading at dawn */}
        <g opacity={(night ? 1 : 0.45) * (1 - dawn * 0.85)} style={{ transition: 'opacity 1.2s' }}>
          {STARS.map(([x, y, r], i) => (
            <motion.circle key={i} cx={x} cy={y} r={r} fill="#fff" animate={reduce ? {} : { opacity: [0.25, 1, 0.25] }} transition={{ duration: 2.5 + (i % 4), repeat: Infinity, delay: (i % 7) * 0.4 }} />
          ))}
        </g>
        {/* dawn light low on the horizon */}
        <circle cx={W * 0.78} cy={BACK - 6} r="90" fill="url(#ws-sun)" opacity={dawn} style={{ transition: 'opacity 1.2s' }} />
        {/* slow clouds, heavier at the peak */}
        {[[0, 40, 1], [1, 78, 0.7], [2, 22, 0.55]].map(([k, y, s]) => (
          <motion.g key={k} animate={reduce ? {} : { x: [-160, W + 40] }} transition={{ duration: 70 + k * 25, repeat: Infinity, ease: 'linear', delay: -k * 30 }}>
            <ellipse cx="0" cy={y} rx={70 * s} ry={13 * s} fill="#fff" opacity={0.08 + storm * 0.1} />
            <ellipse cx={30 * s} cy={y - 7 * s} rx={40 * s} ry={12 * s} fill="#fff" opacity={0.08 + storm * 0.1} />
          </motion.g>
        ))}
        <path ref={back} fill="url(#ws-back)" opacity=".9" />
        <path ref={main} fill="url(#ws-main)" />
        <path ref={foam} fill="none" stroke="#eef7f2" strokeOpacity=".6" strokeWidth="2.2" />
        <g ref={spray}>{Array.from({ length: 28 }, (_, i) => <circle key={i} r={1 + (i % 3) * 0.7} fill="#f4fbf8" opacity="0" />)}</g>
        <path ref={front} fill="#143029" opacity=".7" />
      </svg>

      {/* the rider: Kiran by day, Mahtab at night */}
      <div className="pointer-events-none absolute inset-0">
        <div ref={rider} className="absolute top-0 left-0 will-change-transform" style={{ transformOrigin: '0 0' }}>
          <div className="absolute -left-[38px] -top-[11px]">
            <svg width="76" height="16" viewBox="0 0 76 16" aria-hidden="true">
              <path d="M4 7 C14 2 62 2 74 7 C62 13 14 13 4 7 Z" fill="#f3ecdf" />
              <path d="M10 7 H66" stroke="#e8955a" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
          </div>
          <div className="absolute -left-[30px] -top-[61px]">
            <BuddyFace size={60} force={face} still breath={run && !reduce ? { phase: breathIn ? 'in' : 'out', s: breathIn ? 4 : 6 } : undefined} />
          </div>
        </div>
      </div>

      <div className="absolute inset-x-0 top-0 flex items-start justify-between p-4">
        <p className="font-mono text-[2rem] leading-none" aria-live="off">{mm}:{ss}</p>
        <AnimatePresence mode="wait">
          {run && (
            <motion.p key={String(breathIn)} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.5, ease: EXHALE }}
              className="absolute top-[3.3rem] right-4 font-mono text-[0.68rem] tracking-[0.16em] uppercase opacity-85 sm:static sm:text-[0.72rem]">{breathIn ? 'breathe in' : <>breathe out<span className="hidden sm:inline">, slowly</span></>}</motion.p>
          )}
        </AnimatePresence>
        <p className="label !text-[#f3ecdf]/80">{Math.round(p * 100)}%</p>
      </div>

      {/* where you are in the wave */}
      <div className="absolute inset-x-0 bottom-0 px-4 pb-3">
        <div className="relative h-[2px] rounded-full bg-white/15"><motion.span className="absolute inset-y-0 left-0 rounded-full bg-[#f3ecdf]" animate={{ width: `${p * 100}%` }} transition={{ duration: 1, ease: 'linear' }} /></div>
        <ol className="mt-2 flex justify-between font-mono text-[0.62rem] tracking-[0.14em] uppercase">
          {PHASES.map((k, i) => (
            <li key={k} className="transition-opacity duration-700" style={{ opacity: !started ? 0.45 : i === ph ? 1 : i < ph ? 0.6 : 0.35 }}>{i === ph && started ? '● ' : ''}{k}</li>
          ))}
        </ol>
      </div>
    </div>
  )
}
