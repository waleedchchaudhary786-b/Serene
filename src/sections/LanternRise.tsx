import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'motion/react'
import { motion } from '../utils/loop'

const DUR = 6.5

export function Lantern({ size = 80, flicker = true }: { size?: number; flicker?: boolean }) {
  return (
    <svg width={size} height={size * 1.5} viewBox="0 0 80 120" className="overflow-visible">
      <defs>
        <linearGradient id="lp" x1="0" x2="1"><stop offset="0" stopColor="#d9843f" /><stop offset=".5" stopColor="#ffd9a0" /><stop offset="1" stopColor="#c97436" /></linearGradient>
        <radialGradient id="lf" cx=".5" cy=".72"><stop offset="0" stopColor="#fffbe8" /><stop offset=".45" stopColor="#ffd27a" stopOpacity=".85" /><stop offset="1" stopColor="#ffb347" stopOpacity="0" /></radialGradient>
      </defs>
      <path d="M16 16 Q40 4 64 16 L70 84 Q40 98 10 84 Z" fill="url(#lp)" />
      {[24, 40, 56].map((x) => <path key={x} d={`M${x} 13 Q${x + (x - 40) * 0.25} 52 ${x} 92`} stroke="#9a5a2c" strokeOpacity=".3" fill="none" />)}
      <path d="M16 16 Q40 4 64 16" stroke="#7a4a2a" strokeWidth="3" fill="none" />
      <ellipse cx="40" cy="90" rx="30" ry="5" fill="#7a4a2a" opacity=".55" />
      <motion.ellipse cx="40" cy="70" rx="17" fill="url(#lf)" animate={flicker ? { ry: [19, 23, 20, 22, 19], opacity: [0.85, 1, 0.9, 1, 0.85] } : { ry: 20 }} transition={{ duration: 1.1, repeat: Infinity }} />
    </svg>
  )
}

const FAR = [{ x: 12, d: 0, s: 0.32 }, { x: 28, d: 1.2, s: 0.22 }, { x: 47, d: 0.5, s: 0.28 }, { x: 66, d: 1.8, s: 0.2 }, { x: 81, d: 0.9, s: 0.3 }, { x: 92, d: 2.2, s: 0.18 }, { x: 37, d: 2.6, s: 0.16 }]

/** Posting a lantern: the page softens into dusk and your lantern rises to join the others, becoming a star. */
export function LanternRise({ x, y, onDone }: { x: number; y: number; onDone: () => void }) {
  const reduce = useReducedMotion()
  const done = useRef(onDone); done.current = onDone
  useEffect(() => { const t = setTimeout(() => done.current(), (reduce ? 1.6 : DUR + 0.6) * 1000); return () => clearTimeout(t) }, [reduce])
  const top = 90
  const rise = -(y - top)

  if (reduce) return (
    <motion.div className="pointer-events-none fixed inset-0 z-[80] grid place-items-center" initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 1, 0] }} transition={{ duration: 1.6 }} aria-hidden>
      <p className="serif ital rounded-full bg-surface px-6 py-3 text-[1.3rem] text-accent shadow-lg">Your lantern is up.</p>
    </motion.div>
  )

  return (
    <div className="fixed inset-0 z-[80] cursor-pointer" onClick={onDone} aria-hidden>
      {/* dusk */}
      <motion.div className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: [0, 0.92, 0.92, 0] }} transition={{ duration: DUR, times: [0, 0.15, 0.8, 1] }}
        style={{ background: 'radial-gradient(120% 70% at 50% 110%, rgba(233,150,80,0.55), rgba(40,40,70,0.75) 55%, rgba(10,14,28,0.92))' }} />
      {/* faint stars */}
      {Array.from({ length: 30 }).map((_, k) => (
        <motion.span key={k} className="absolute h-[3px] w-[3px] rounded-full bg-white" style={{ left: `${(k * 37) % 100}%`, top: `${(k * 23) % 45}%` }}
          initial={{ opacity: 0 }} animate={{ opacity: [0, 0.8, 0.3, 0.8, 0] }} transition={{ duration: DUR, delay: 0.4 + (k % 7) * 0.1 }} />
      ))}
      {/* distant lanterns already drifting */}
      {FAR.map((f, k) => (
        <motion.div key={k} className="absolute" style={{ left: `${f.x}%`, bottom: '-10%', filter: 'blur(1px) drop-shadow(0 0 14px rgba(255,190,110,0.9))' }}
          initial={{ y: 0, opacity: 0 }} animate={{ y: '-95vh', x: [0, 14, -10, 8], opacity: [0, 0.9, 0.9, 0] }}
          transition={{ duration: DUR + 1, delay: f.d * 0.4, ease: 'easeOut' }}>
          <div style={{ transform: `scale(${f.s})`, transformOrigin: 'bottom center' }}><Lantern flicker={false} /></div>
        </motion.div>
      ))}
      {/* your lantern */}
      <motion.div className="absolute" style={{ left: x - 40, top: y - 120 }}
        initial={{ y: 30, x: 0, scale: 0.2, opacity: 0, rotate: 0 }}
        animate={{ y: [30, -20, rise * 0.4, rise * 0.8, rise], x: [0, 4, -26, 18, 0], scale: [0.2, 1.1, 0.85, 0.45, 0.08], opacity: [0, 1, 1, 1, 0], rotate: [0, -5, 4, -3, 0] }}
        transition={{ duration: DUR, times: [0, 0.12, 0.45, 0.8, 1], ease: 'easeInOut' }}>
        <motion.div className="absolute -inset-16 rounded-full bg-[radial-gradient(circle,rgba(255,200,120,0.65),transparent_62%)]" animate={{ scale: [1, 1.15, 1], opacity: [0.8, 1, 0.8] }} transition={{ duration: 1.4, repeat: Infinity }} />
        <div className="relative drop-shadow-[0_0_26px_rgba(255,200,120,0.95)]"><Lantern /></div>
        {Array.from({ length: 18 }).map((_, k) => (
          <motion.span key={k} className="absolute left-1/2 block h-1.5 w-1.5 rounded-full bg-[#ffd98a] shadow-[0_0_10px_#ffd98a]" style={{ top: 112 }}
            initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 0], x: (k % 2 ? 1 : -1) * (6 + (k * 11) % 34), y: 16 + (k * 17) % 90 }}
            transition={{ duration: 1.8, delay: 0.5 + k * 0.2, ease: 'easeOut' }} />
        ))}
      </motion.div>
      {/* it becomes a star */}
      <motion.div className="absolute" style={{ left: x, top }} initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: [0, 0, 1, 0.6, 1, 0], scale: [0, 0, 1.4, 1, 1.2, 0.6] }} transition={{ duration: DUR, times: [0, 0.78, 0.84, 0.9, 0.95, 1] }}>
        <svg width="34" height="34" viewBox="-17 -17 34 34" className="-translate-x-1/2 -translate-y-1/2 drop-shadow-[0_0_12px_#fff2c4]"><path d="M0 -16 L3 -3 L16 0 L3 3 L0 16 L-3 3 L-16 0 L-3 -3 Z" fill="#fff6d8" /></svg>
      </motion.div>
      <motion.div className="absolute inset-x-0 text-center" style={{ top: '62%' }} initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: [0, 1, 1, 0], y: [10, 0, 0, -6] }} transition={{ duration: DUR - 0.5, times: [0, 0.2, 0.85, 1], delay: 0.5 }}>
        <p className="serif ital text-[1.8rem] text-[#fff1dc] sm:text-[2.4rem]">Your lantern joins the others.</p>
        <p className="mt-2 font-mono text-[0.72rem] tracking-[0.16em] text-[#fff1dc]/70 uppercase">tap anywhere to continue</p>
      </motion.div>
    </div>
  )
}
