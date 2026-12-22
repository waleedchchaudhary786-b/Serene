import { AnimatePresence } from 'motion/react'
import { motion } from '../../utils/loop'
import { useTurns } from '../../utils/motion'

/* Mood as weather. Each of the five moods is its own little sky, with layers that move at their own pace:
   a storm with lightning for very low, drizzle for low, clouds clearing for okay, sunshine and birds for good,
   and a still, starry evening for calm. Scenes cross-fade into each other as you choose. */
const SCENES = [
  { k: 'storm', t: 'stormy', top: '#232c3a', bot: '#4f5d70', hill: ['#2b3441', '#1d242e'] },
  { k: 'drizzle', t: 'drizzly', top: '#6f7d8b', bot: '#a7b2ba', hill: ['#6d7b72', '#55635a'] },
  { k: 'clearing', t: 'clearing up', top: '#8fb2c9', bot: '#ece2cc', hill: ['#8fa98b', '#6f8c6c'] },
  { k: 'sunny', t: 'sunny', top: '#6fb3e0', bot: '#f7e2ae', hill: ['#93b672', '#6f9a53'] },
  { k: 'evening', t: 'still evening', top: '#26365e', bot: '#e9a77a', hill: ['#3b3552', '#28243a'] },
] as const
const W = 160, H = 100

function Cloud({ x, y, s = 1, fill, dur, dx = 14, reduce, delay = 0 }: { x: number; y: number; s?: number; fill: string; dur: number; dx?: number; reduce: boolean | null; delay?: number }) {
  return (
    <motion.g initial={{ x: 0 }} animate={reduce ? {} : { x: [0, dx, 0] }} transition={{ duration: dur, repeat: Infinity, ease: 'easeInOut', delay }}>
      <g transform={`translate(${x} ${y}) scale(${s})`} fill={fill}>
        <ellipse cx="0" cy="6" rx="22" ry="8" />
        <circle cx="-9" cy="2" r="8" /><circle cx="3" cy="-2" r="11" /><circle cx="14" cy="3" r="7" />
      </g>
    </motion.g>
  )
}

function Rain({ n, slant, speed, color, reduce, heavy }: { n: number; slant: number; speed: number; color: string; reduce: boolean | null; heavy?: boolean }) {
  return (
    <g stroke={color} strokeWidth={heavy ? 1.3 : 0.9} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const x = (i * 157) % W + 4, d = ((i * 37) % 10) / 10
        return (
          <motion.line key={i} x1={x} y1={0} x2={x - slant} y2={heavy ? 9 : 6}
            initial={{ y: 20, opacity: 0 }} animate={reduce ? { y: 40, opacity: 0.6 } : { y: [20, 84], opacity: [0, 0.9, 0.9, 0] }}
            transition={reduce ? { duration: 0 } : { duration: speed, repeat: Infinity, delay: d * speed, ease: 'linear' }} />
        )
      })}
    </g>
  )
}

function Hills({ c, reduce }: { c: readonly [string, string]; reduce: boolean | null }) {
  return (
    <>
      <motion.path d={`M0 78 Q 30 66 60 74 T 120 70 T 160 72 V ${H} H 0 Z`} fill={c[0]} animate={{ fill: c[0] }} transition={{ duration: 1 }} />
      <motion.path d={`M0 88 Q 40 78 80 86 T 160 82 V ${H} H 0 Z`} fill={c[1]} animate={reduce ? { fill: c[1] } : { fill: c[1], d: [`M0 88 Q 40 78 80 86 T 160 82 V ${H} H 0 Z`, `M0 88 Q 40 80 80 85 T 160 83 V ${H} H 0 Z`, `M0 88 Q 40 78 80 86 T 160 82 V ${H} H 0 Z`] }}
        transition={{ fill: { duration: 1 }, d: { duration: 12, repeat: Infinity, ease: 'easeInOut' } }} />
    </>
  )
}

function Sun({ cx, cy, r, reduce, rays = true }: { cx: number; cy: number; r: number; reduce: boolean | null; rays?: boolean }) {
  return (
    <g>
      <motion.circle cx={cx} cy={cy} r={r * 2.4} fill="#ffd27a" initial={{ opacity: 0.15 }} animate={reduce ? {} : { opacity: [0.12, 0.28, 0.12], r: [r * 2.2, r * 2.6, r * 2.2] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }} />
      {rays && (
        <g transform={`translate(${cx} ${cy})`}>
          <motion.g animate={reduce ? {} : { rotate: 360 }} transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}>
            {Array.from({ length: 12 }, (_, i) => {
              const a = (i / 12) * Math.PI * 2, o = r * (i % 2 ? 1.75 : 2)
              return <line key={i} x1={Math.cos(a) * r * 1.35} y1={Math.sin(a) * r * 1.35} x2={Math.cos(a) * o} y2={Math.sin(a) * o} stroke="#ffd27a" strokeWidth="1.4" strokeLinecap="round" />
            })}
          </motion.g>
        </g>
      )}
      <circle cx={cx} cy={cy} r={r} fill="url(#ms-sun)" />
    </g>
  )
}

function Bird({ y, dur, delay, reduce }: { y: number; dur: number; delay: number; reduce: boolean | null }) {
  if (reduce) return <path d={`M70 ${y} q 3 -3 6 0 q 3 -3 6 0`} fill="none" stroke="#2a3a2a" strokeWidth="1" />
  return (
    <motion.g initial={{ x: -20 }} animate={{ x: [-20, W + 20], y: [0, -6, 2, -4, 0] }} transition={{ duration: dur, repeat: Infinity, delay, ease: 'linear' }}>
      <motion.path fill="none" stroke="#2a3a2a" strokeWidth="1" strokeLinecap="round"
        animate={{ d: [`M0 ${y} q 3 -3 6 0 q 3 -3 6 0`, `M0 ${y} q 3 2 6 0 q 3 2 6 0`, `M0 ${y} q 3 -3 6 0 q 3 -3 6 0`] }} transition={{ duration: 0.5, repeat: Infinity }} />
    </motion.g>
  )
}

function Scene({ m, reduce }: { m: number; reduce: boolean | null }) {
  const S = SCENES[m]
  if (m === 0) return (
    <>
      {/* lightning: a flash across the whole sky, and a bolt */}
      {!reduce && <motion.rect width={W} height={H} fill="#e8eefc" animate={{ opacity: [0, 0, 0.7, 0, 0.45, 0, 0] }} transition={{ duration: 4.5, repeat: Infinity, times: [0, 0.6, 0.62, 0.66, 0.69, 0.74, 1] }} />}
      {!reduce && <motion.path d="M92 22 L84 42 L91 42 L82 62 L99 36 L91 36 L97 22 Z" fill="#fff6c8" animate={{ opacity: [0, 0, 1, 0, 0.8, 0, 0] }} transition={{ duration: 4.5, repeat: Infinity, times: [0, 0.6, 0.62, 0.66, 0.69, 0.74, 1] }} />}
      <Cloud x={34} y={20} s={1.4} fill="#3c4757" dur={9} reduce={reduce} />
      <Cloud x={112} y={16} s={1.6} fill="#323c4a" dur={11} dx={-12} reduce={reduce} />
      <Cloud x={78} y={28} s={1.2} fill="#46526a" dur={8} reduce={reduce} delay={1} />
      <Rain n={22} slant={5} speed={0.55} color="#c7d3e3" reduce={reduce} heavy />
      <Hills c={S.hill} reduce={reduce} />
      {/* ripples where the rain lands */}
      {!reduce && [30, 76, 124].map((x, i) => <motion.ellipse key={x} cx={x} cy={92} rx={1} ry={0.4} fill="none" stroke="#9fb0c6" strokeWidth=".6" animate={{ rx: [1, 9], ry: [0.4, 2], opacity: [0.9, 0] }} transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.4 }} />)}
    </>
  )
  if (m === 1) return (
    <>
      <Cloud x={40} y={22} s={1.3} fill="#c7cdd2" dur={14} reduce={reduce} />
      <Cloud x={118} y={26} s={1.15} fill="#b6bec4" dur={16} dx={-10} reduce={reduce} />
      <Cloud x={84} y={14} s={1} fill="#d9dde0" dur={12} reduce={reduce} delay={2} />
      <Rain n={11} slant={1.5} speed={1.1} color="#eef2f5" reduce={reduce} />
      <Hills c={S.hill} reduce={reduce} />
    </>
  )
  if (m === 2) return (
    <>
      <Sun cx={104} cy={30} r={11} reduce={reduce} />
      <Cloud x={92} y={34} s={1.2} fill="#ffffffe6" dur={10} dx={22} reduce={reduce} />
      <Cloud x={36} y={20} s={0.9} fill="#ffffffcc" dur={13} reduce={reduce} delay={1.5} />
      <Hills c={S.hill} reduce={reduce} />
    </>
  )
  if (m === 3) return (
    <>
      <Sun cx={118} cy={26} r={12} reduce={reduce} />
      <Cloud x={40} y={22} s={0.7} fill="#ffffffd9" dur={18} dx={18} reduce={reduce} />
      <Bird y={38} dur={9} delay={0} reduce={reduce} />
      <Bird y={30} dur={11} delay={3} reduce={reduce} />
      <Hills c={S.hill} reduce={reduce} />
      {!reduce && [22, 60, 140].map((x, i) => <motion.circle key={x} cx={x} cy={84 + (i % 2) * 4} r="1.4" fill="#ffe08a" animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.7 }} />)}
    </>
  )
  return (
    <>
      {Array.from({ length: 16 }, (_, i) => (
        <motion.circle key={i} cx={(i * 47) % W + 3} cy={(i * 23) % 46 + 4} r={i % 4 ? 0.7 : 1.1} fill="#fff8e6"
          animate={reduce ? {} : { opacity: [0.2, 1, 0.2] }} transition={{ duration: 2 + (i % 5) * 0.6, repeat: Infinity, delay: (i % 7) * 0.4 }} />
      ))}
      {!reduce && <motion.line x1={20} y1={10} x2={34} y2={16} stroke="#fff" strokeWidth=".8" strokeLinecap="round" animate={{ x: [0, 60], y: [0, 26], opacity: [0, 0, 1, 0] }} transition={{ duration: 7, repeat: Infinity, times: [0, 0.8, 0.85, 0.95] }} />}
      {/* a crescent moon, glowing softly */}
      <motion.circle cx={124} cy={24} r={16} fill="#fff1d0" animate={reduce ? { opacity: 0.12 } : { opacity: [0.08, 0.18, 0.08] }} transition={{ duration: 6, repeat: Infinity }} />
      <path d="M124 14 a10 10 0 1 0 8 16 a8 8 0 1 1 -8 -16 Z" fill="#fff1d0" />
      <Hills c={S.hill} reduce={reduce} />
      {/* the moon on still water */}
      {!reduce && <motion.rect x={118} y={90} width={10} height={1.2} rx={0.6} fill="#fff1d0" animate={{ opacity: [0.2, 0.7, 0.2], scaleX: [0.7, 1.2, 0.7] }} transition={{ duration: 4, repeat: Infinity }} />}
    </>
  )
}

export function MoodSky({ mood }: { mood: number | null }) {
  // the weather only moves while the little sky is on screen
  const [box, live, turn] = useTurns<HTMLDivElement>()
  const reduce = !live
  const m = mood ?? 2
  const S = SCENES[m]
  return (
    <div ref={box} className="relative h-28 w-44 shrink-0 overflow-hidden rounded-[1.25rem] shadow-[0_18px_40px_-22px_rgba(0,0,0,0.55)] sm:h-32 sm:w-52" aria-label={`Today's weather: ${mood === null ? 'pick a mood' : S.t}`} role="img">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
        <defs>
          <linearGradient id="ms-sky" x1="0" y1="0" x2="0" y2="1">
            <motion.stop offset="0" initial={false} animate={{ stopColor: S.top }} transition={{ duration: 1.1 }} />
            <motion.stop offset="1" initial={false} animate={{ stopColor: S.bot }} transition={{ duration: 1.1 }} />
          </linearGradient>
          <radialGradient id="ms-sun" cx="40%" cy="35%"><stop offset="0" stopColor="#fffbe8" /><stop offset=".6" stopColor="#ffd27a" /><stop offset="1" stopColor="#f2a94a" /></radialGradient>
        </defs>
        <rect width={W} height={H} fill="url(#ms-sky)" />
        <AnimatePresence initial={false}>
          <motion.g key={m} initial={{ opacity: 0 }} animate={{ opacity: mood === null ? 0.6 : 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.9 }}>
            <Scene key={turn} m={m} reduce={reduce} />
          </motion.g>
        </AnimatePresence>
      </svg>
      <AnimatePresence mode="wait">
        <motion.span key={mood === null ? 'none' : S.t} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}
          className="absolute bottom-2 left-2.5 rounded-full bg-black/25 px-2 py-0.5 font-mono text-[0.7rem] tracking-[0.1em] text-white uppercase backdrop-blur-sm">
          {mood === null ? 'pick a mood' : S.t}
        </motion.span>
      </AnimatePresence>
    </div>
  )
}
