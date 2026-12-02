import { useEffect, useId, useRef, useState } from 'react'
import { motion, useReducedMotion, useSpring, useTransform } from 'motion/react'
import { tintFor, useMood, type Expression } from '../../services/buddyMood'

/* The companion's face is Serene's own sun: a warm disc rising over three lines of still water, like the wordmark,
   with a ring of soft rays and a small light that circles it. The eyes follow your pointer, it blinks, and its colour
   and expression follow the shared mood: sage and smiling when things feel light, amber and calm in the middle,
   clay with a gentle frown when they feel heavy. The rays draw in when it is sad and open out when it is glad. */
const MOUTH: Record<Expression, number> = { happy: 9, calm: 3.5, thinking: 1, sad: -6 }
const RAYS: Record<Expression, number> = { happy: 1, calm: 0.82, thinking: 0.9, sad: 0.55 }
const CHEEK: Record<Expression, number> = { happy: 0.5, calm: 0.25, thinking: 0.2, sad: 0.1 }

export function BuddyFace({ size = 56, thinking = false, happy = false, sad = false, level }: {
  size?: number; thinking?: boolean; happy?: boolean; sad?: boolean; level?: number | null
}) {
  const id = useId().replace(/:/g, '')
  const mood = useMood()
  const reduce = useReducedMotion()
  const ref = useRef<SVGSVGElement>(null)
  const lvl = level !== undefined ? level : mood.level
  const tint = tintFor(lvl) ?? '#d49a4a'
  // heavy feelings and crisis always win over a passing hover
  const heavy = sad || mood.crisis || (lvl !== null && lvl >= 7)
  const expr: Expression = heavy ? 'sad' : thinking ? 'thinking' : happy || (lvl !== null && lvl <= 3) ? 'happy' : 'calm'
  const detail = size >= 36

  const ex = useSpring(0, { stiffness: 170, damping: 17 }), ey = useSpring(0, { stiffness: 170, damping: 17 })
  const tilt = useTransform(ex, (v) => v * 1.6)
  const faceX = useTransform(ex, (v) => v * 0.45), faceY = useTransform(ey, (v) => v * 0.45)
  const [blink, setBlink] = useState(false)
  useEffect(() => {
    if (reduce) return
    let raf = 0, px = innerWidth / 2, py = innerHeight / 2
    const look = () => {
      raf = 0
      const r = ref.current?.getBoundingClientRect(); if (!r || !r.width) return
      const dx = px - (r.left + r.width / 2), dy = py - (r.top + r.height / 2), d = Math.hypot(dx, dy) || 1
      const reach = Math.min(1, d / 240) * 5
      ex.set((dx / d) * reach); ey.set((dy / d) * reach)
    }
    const mv = (e: PointerEvent) => { px = e.clientX; py = e.clientY; if (!raf) raf = requestAnimationFrame(look) }
    addEventListener('pointermove', mv, { passive: true }); addEventListener('pointerdown', mv, { passive: true })
    const wander = setInterval(() => { if (document.documentElement.classList.contains('touch')) { px = Math.random() * innerWidth; py = Math.random() * innerHeight * 0.8; look() } }, 3600)
    return () => { removeEventListener('pointermove', mv); removeEventListener('pointerdown', mv); clearInterval(wander); if (raf) cancelAnimationFrame(raf) }
  }, [ex, ey, reduce])
  useEffect(() => {
    if (reduce) return
    let t: ReturnType<typeof setTimeout>, u: ReturnType<typeof setTimeout>
    const next = () => { t = setTimeout(() => { setBlink(true); u = setTimeout(() => setBlink(false), 130); next() }, 2400 + Math.random() * 4000) }
    next(); return () => { clearTimeout(t); clearTimeout(u) }
  }, [reduce])
  const lookUp = thinking ? -3 : 0
  const spring = { type: 'spring', stiffness: 220, damping: 20 } as const

  return (
    <motion.svg ref={ref} viewBox={detail ? "-60 -60 120 120" : "-47 -47 94 94"} width={size} height={size} aria-hidden="true" className="block shrink-0 overflow-visible" style={{ rotate: tilt }}>
      <defs>
        <radialGradient id={`${id}d`} cx="38%" cy="30%" r="75%">
          <stop offset="0" stopColor="#fff6e2" />
          <motion.stop offset="0.38" initial={false} animate={{ stopColor: expr === 'sad' ? '#e7c3a6' : '#f2c08e' }} transition={{ duration: 0.8 }} />
          <motion.stop offset="0.8" initial={false} animate={{ stopColor: tint }} transition={{ duration: 0.8 }} />
          <motion.stop offset="1" initial={false} animate={{ stopColor: tint }} transition={{ duration: 0.8 }} />
        </radialGradient>
        <clipPath id={`${id}c`}><circle r="40" /></clipPath>
      </defs>

      {/* the rays, slowly turning; they open out when glad and draw in when heavy */}
      <motion.g initial={false} animate={{ scale: RAYS[expr], opacity: expr === 'sad' ? 0.35 : 0.85 }} transition={{ duration: 0.8 }}>
        <motion.g animate={reduce ? {} : { rotate: 360 }} transition={{ duration: thinking ? 14 : 40, repeat: Infinity, ease: 'linear' }}>
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * Math.PI * 2, r0 = i % 2 ? 45 : 44, r1 = i % 2 ? 50 : 54
            return <motion.line key={i} x1={Math.cos(a) * r0} y1={Math.sin(a) * r0} x2={Math.cos(a) * r1} y2={Math.sin(a) * r1} strokeWidth={detail ? 3 : 4.5} strokeLinecap="round"
              initial={false} animate={{ stroke: tint }} transition={{ duration: 0.8 }} />
          })}
        </motion.g>
      </motion.g>
      {/* a small light that circles, like the marker on the compass and the wheel */}
      {detail && !reduce && (
        <motion.g animate={{ rotate: -360 }} transition={{ duration: thinking ? 4 : 18, repeat: Infinity, ease: 'linear' }}>
          <circle cx="0" cy="-57" r="2.6" fill="#f2b47e" />
        </motion.g>
      )}

      {/* the disc, breathing on a ten-second rhythm */}
      <motion.g animate={reduce ? {} : { scale: [1, 1.03, 1] }} transition={{ duration: thinking ? 1.6 : 10, repeat: Infinity, ease: 'easeInOut' }}>
        <circle r="40" fill={`url(#${id}d)`} />
        {/* still water: the three lines from the wordmark, gently drifting */}
        <g clipPath={`url(#${id}c)`}>
          <motion.rect x="-40" y="22" width="80" height="20" initial={false} animate={{ fill: tint }} opacity=".35" transition={{ duration: 0.8 }} />
          {[[24, 52], [30, 40], [35, 26]].map(([y, w], k) => (
            <motion.line key={y} x1={-w / 2} x2={w / 2} y1={y} y2={y} stroke="#1d2320" strokeOpacity={0.28 - k * 0.05} strokeWidth="2" strokeLinecap="round"
              animate={reduce ? {} : { x: [0, k % 2 ? -3 : 3, 0] }} transition={{ duration: 6 + k * 1.5, repeat: Infinity, ease: 'easeInOut' }} />
          ))}
        </g>
        <circle r="40" fill="none" stroke="#1d2320" strokeOpacity=".08" />

        {/* the face, leaning towards the pointer */}
        <motion.g style={{ x: faceX, y: faceY }}>
          {/* cheeks */}
          {[-1, 1].map((s) => (
            <motion.ellipse key={s} cx={s * 22} cy="6" rx="6.5" ry="3.8" fill="#e8806a" initial={false} animate={{ opacity: CHEEK[expr] }} transition={{ duration: 0.5 }} />
          ))}
          {/* brows: soft when calm, lifted at the middle when sad, one raised while thinking */}
          {detail && [-1, 1].map((s) => (
            <motion.line key={`b${s}`} x1={s * 9} x2={s * 18} y1="-16" y2="-16" stroke="#1d2320" strokeWidth="2.4" strokeLinecap="round" initial={false}
              animate={{ rotate: expr === 'sad' ? s * 14 : expr === 'happy' ? s * -6 : 0, y: expr === 'thinking' && s === 1 ? -3 : expr === 'happy' ? -1.5 : 0, opacity: 0.7 }}
              transition={spring} />
          ))}
          {/* eyes: open with a catchlight, closed in a smile when glad, blinking now and then */}
          <motion.g style={{ x: ex, y: ey }}><motion.g animate={{ y: lookUp }} transition={spring}>
            {[-1, 1].map((s) => (
              <g key={s} transform={`translate(${s * 13} -5)`}>
                <motion.g initial={false} animate={{ scaleY: blink ? 0.08 : 1, opacity: expr === 'happy' ? 0 : 1, y: expr === 'sad' ? 1.5 : 0 }} transition={{ duration: blink ? 0.06 : 0.25 }}>
                  <ellipse rx="4.3" ry="5.4" fill="#1d2320" />
                  <circle cx="1.5" cy="-2" r="1.5" fill="#fff8ec" />
                </motion.g>
                <motion.path d="M-5 1 Q0 -5 5 1" fill="none" stroke="#1d2320" strokeWidth="2.6" strokeLinecap="round" initial={false} animate={{ opacity: expr === 'happy' ? 1 : 0 }} transition={{ duration: 0.25 }} />
              </g>
            ))}
          </motion.g></motion.g>
          {/* mouth */}
          <motion.path fill="none" stroke="#1d2320" strokeOpacity=".75" strokeWidth="2.6" strokeLinecap="round" initial={false}
            animate={{ d: `M-8 ${expr === 'sad' ? 14 : 10} Q0 ${(expr === 'sad' ? 14 : 10) + MOUTH[expr]} 8 ${expr === 'sad' ? 14 : 10}` }} transition={spring} />
        </motion.g>
      </motion.g>
    </motion.svg>
  )
}
