import { motion, useReducedMotion } from 'motion/react'

/** A paper lantern that lifts off from where you posted and drifts up out of sight. */
export function LanternRise({ x, y, onDone }: { x: number; y: number; onDone: () => void }) {
  const reduce = useReducedMotion()
  const rise = -(y + 260)
  const sparks = Array.from({ length: 14 })
  return (
    <div className="pointer-events-none fixed inset-0 z-[80]" aria-hidden="true">
      <motion.div className="absolute" style={{ left: x - 40, top: y - 60 }}
        initial={{ y: 0, x: 0, scale: 0.3, opacity: 0, rotate: 0 }}
        animate={reduce ? { opacity: [0, 1, 0], scale: 1 } : { y: [0, -30, rise * 0.45, rise], x: [0, 6, -22, 18], scale: [0.3, 1.05, 0.9, 0.55], opacity: [0, 1, 1, 0], rotate: [0, -4, 5, -3] }}
        transition={{ duration: reduce ? 1.2 : 5, times: reduce ? undefined : [0, 0.12, 0.55, 1], ease: 'easeInOut' }}
        onAnimationComplete={onDone}>
        <motion.div className="absolute -inset-10 rounded-full bg-[radial-gradient(circle,rgba(243,190,110,0.55),transparent_65%)] blur-md"
          animate={{ opacity: [0.7, 1, 0.8, 1, 0.75] }} transition={{ duration: 1.6, repeat: Infinity }} />
        <svg width="80" height="120" viewBox="0 0 80 120" className="relative drop-shadow-[0_0_22px_rgba(243,190,110,0.8)]">
          <defs>
            <linearGradient id="paper" x1="0" x2="1"><stop offset="0" stopColor="#e9a35d" /><stop offset=".5" stopColor="#ffd9a0" /><stop offset="1" stopColor="#d9884a" /></linearGradient>
            <radialGradient id="flame" cx=".5" cy=".7"><stop offset="0" stopColor="#fff7d6" /><stop offset=".6" stopColor="#ffd27a" stopOpacity=".7" /><stop offset="1" stopColor="#ffd27a" stopOpacity="0" /></radialGradient>
          </defs>
          <rect x="22" y="8" width="36" height="6" rx="2" fill="#7a4a2a" />
          <path d="M14 18 Q40 8 66 18 L70 82 Q40 94 10 82 Z" fill="url(#paper)" />
          {[26, 40, 54].map((xx) => <path key={xx} d={`M${xx} 16 Q${xx + (xx - 40) * 0.2} 52 ${xx} 88`} stroke="#b8703c" strokeOpacity=".35" fill="none" />)}
          <motion.ellipse cx="40" cy="66" rx="16" ry="20" fill="url(#flame)" animate={{ ry: [18, 22, 19, 21], opacity: [0.8, 1, 0.85, 1] }} transition={{ duration: 0.9, repeat: Infinity }} />
          <rect x="28" y="88" width="24" height="5" rx="2" fill="#7a4a2a" />
          <path d="M40 93 V112" stroke="#7a4a2a" strokeWidth="1.2" />
        </svg>
        {!reduce && sparks.map((_, k) => (
          <motion.span key={k} className="absolute left-1/2 block h-1.5 w-1.5 rounded-full bg-[#ffd98a] shadow-[0_0_8px_#ffd98a]" style={{ top: 100 }}
            initial={{ opacity: 0, x: 0, y: 0 }}
            animate={{ opacity: [0, 1, 0], x: (k % 2 ? 1 : -1) * (8 + (k * 7) % 30), y: 20 + (k * 13) % 60 }}
            transition={{ duration: 1.6, delay: 0.6 + k * 0.22, ease: 'easeOut' }} />
        ))}
      </motion.div>
      <motion.p className="serif ital absolute inset-x-0 text-center text-[1.4rem] text-accent" style={{ top: Math.max(120, y - 180) }}
        initial={{ opacity: 0, y: 10 }} animate={{ opacity: [0, 1, 1, 0], y: [10, 0, 0, -10] }} transition={{ duration: 3.4, times: [0, 0.2, 0.8, 1], delay: 0.5 }}>
        Your lantern is rising.
      </motion.p>
    </div>
  )
}
