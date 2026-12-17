import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { EXHALE } from '../utils/motion'

const FINE = typeof matchMedia !== 'undefined' && matchMedia('(pointer: fine)').matches

/* the exhale curve, sampled so the close can be described as plain keyframes */
const bez = (x1: number, y1: number, x2: number, y2: number) => (x: number) => {
  let t = x
  for (let i = 0; i < 8; i++) {
    const cx = 3 * x1 * t * (1 - t) ** 2 + 3 * x2 * t * t * (1 - t) + t ** 3 - x
    const dx = 3 * x1 * (1 - t) ** 2 + 6 * (x2 - x1) * t * (1 - t) + 3 * (1 - x2) * t * t
    if (Math.abs(cx) < 1e-5 || !dx) break
    t -= cx / dx
  }
  return 3 * y1 * t * (1 - t) ** 2 + 3 * y2 * t * t * (1 - t) + t ** 3
}
const ease = bez(0.22, 1, 0.36, 1)
/** The circle's scale over time, with the content's counter-scale. Keyframes sit closer together where the scale changes
    fastest relative to its size, so the two always multiply back to almost exactly 1 and the sun never wobbles. */
function closeFrames() {
  const out: { o: number; s: number }[] = [{ o: 0, s: 1 }]
  const MIN = 0.003
  let last = 1, lastT = 0
  for (let t = 0.0005; t < 1; t += 0.0005) {
    const s = Math.max(MIN, 1 - ease(t))
    if (last / s > 1.06 || t - lastT > 1 / 40) { out.push({ o: t, s }); last = s; lastT = t }
  }
  out.push({ o: 1, s: MIN })
  return out
}

/** One slow inhale before the site opens. Once per visit, under 2 s, tap to skip, skipped for reduced motion.
    It closes as a circle drawing in toward the sun, with the sun and the name inside it until it closes over them.
    The circle is a round sheet scaled down, and what is inside is scaled up by the same amount so it holds perfectly
    still. Both are plain transforms on the browser's own animation engine, so the graphics chip runs the whole close
    with nothing to repaint and no script per frame, whatever the page underneath is doing. */
export function Intro() {
  const [show, setShow] = useState(() => {
    try { return !sessionStorage.getItem('sukoon-intro') && !matchMedia('(prefers-reduced-motion: reduce)').matches } catch { return false }
  })
  // the sun's spot (46% down) and a radius that just reaches the farthest corner
  const [g] = useState(() => {
    const w = typeof innerWidth === 'undefined' ? 1280 : innerWidth, h = typeof innerHeight === 'undefined' ? 800 : innerHeight
    const cx = w / 2, cy = h * 0.46
    return { w, h, cx, cy, R: Math.ceil(Math.hypot(cx, Math.max(cy, h - cy))) + 2 }
  })
  const paper = useRef<HTMLDivElement>(null), inner = useRef<HTMLDivElement>(null)
  const closing = useRef(false)
  const close = () => {
    const p = paper.current, c = inner.current
    if (closing.current) return
    closing.current = true
    if (!p || !c || !p.animate) { setShow(false); return }
    const f = closeFrames(), opts = { duration: 1100, fill: 'forwards' as const }
    p.animate(f.map(({ o, s }) => ({ offset: o, transform: `scale(${s})` })), opts)
    const a = c.animate(f.map(({ o, s }) => ({ offset: o, transform: `scale(${1 / s})` })), opts)
    a.finished.then(() => setShow(false), () => setShow(false))
  }
  useEffect(() => {
    if (!show) return
    try { sessionStorage.setItem('sukoon-intro', '1') } catch { /* ignore */ }
    const t = setTimeout(close, 1900)
    return () => clearTimeout(t)
  }, [show]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!show) return null
  const { w, h, cx, cy, R } = g
  return (
    <div onClick={close} className="fixed inset-0 z-[100] overflow-hidden">
      {/* the paper: a circle centred on the sun, just big enough to cover the screen */}
      <div ref={paper} className="absolute overflow-hidden rounded-full bg-bg will-change-transform"
        style={{ left: cx - R, top: cy - R, width: 2 * R, height: 2 * R }}>
        {/* the screen-sized layer inside, scaled the other way about the same point so it holds still */}
        <div ref={inner} className="absolute grid place-items-center will-change-transform"
          style={{ left: R - cx, top: R - cy, width: w, height: h, transformOrigin: `${cx}px ${cy}px` }}>
          <div className="flex flex-col items-center gap-6">
            <motion.div className="h-16 w-16 rounded-full bg-[var(--disc)] shadow-[0_0_80px_20px_var(--disc-halo)]"
              initial={{ opacity: 0, transform: 'scale(0.3)' }} animate={{ opacity: 1, transform: ['scale(0.3)', 'scale(1.1)', 'scale(1)'] }} transition={{ duration: 1.5, ease: EXHALE }} />
            <motion.p className="serif text-5xl text-ink"
              initial={FINE ? { opacity: 0, filter: 'blur(10px)', transform: 'translateY(8px)' } : { opacity: 0, transform: 'translateY(8px)' }}
              animate={FINE ? { opacity: 1, filter: 'blur(0px)', transform: 'none' } : { opacity: 1, transform: 'none' }}
              transition={{ delay: 0.35, duration: 1.1, ease: EXHALE }}>
              Serene
            </motion.p>
            <motion.p className="label" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7, duration: 0.8 }}>breathe in</motion.p>
          </div>
        </div>
      </div>
    </div>
  )
}
