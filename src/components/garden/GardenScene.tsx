/* The garden, drawn as a small living landscape.
   - The sky follows the real time of day: dawn, day, dusk or night, with Kiran's sun or a crescent moon, clouds, birds and stars.
   - Two layers of hills, a meadow, and a bed of soil with three rows of plants.
   - Every plant has its own height, lean and colour (fixed per plant), grows through its stages, and sways in a slow breeze.
   - Milestones add butterflies (fireflies after dark), a pond with lilies and fish, a stone path, a great oak with a swing,
     and strings of lanterns that glow at night.
   - Plants can be hovered, focused or tapped, so the card around the scene can say what each one is. */
import { PHONE } from '../../utils/motion'
import { useMemo, useRef } from 'react'
import { useInView, useReducedMotion } from 'motion/react'
import { motion } from '../../utils/loop'
import { useTheme } from '../../theme/ThemeProvider'
import type { Feature, Garden, Plant } from '../../services/garden'

export type Time = 'dawn' | 'day' | 'dusk' | 'night'
export const timeNow = (h = new Date().getHours()): Time => (h < 5 || h >= 20 ? 'night' : h < 8 ? 'dawn' : h < 17 ? 'day' : 'dusk')
/** The sky follows the site's theme: the day theme always has the sun (warmer at dawn and dusk), the night theme has the moon. */
export const skyFor = (theme: 'day' | 'night', h = new Date().getHours()): Time => (theme === 'night' ? 'night' : h >= 5 && h < 8 ? 'dawn' : h >= 17 && h < 20 ? 'dusk' : 'day')

const W = 900, H = 360, GROUND = 250
const ROW_Y = [276, 300, 326], ROW_S = [0.8, 0.92, 1.06]
const SKY: Record<Time, { top: string; bottom: string; far: string; near: string; meadow: [string, string]; soil: [string, string]; ink: string }> = {
  dawn: { top: '#efc3a4', bottom: '#fbe7d2', far: '#cdb8a8', near: '#a9b391', meadow: ['#9fbb86', '#7fa06c'], soil: ['#a8714f', '#7d5039'], ink: '#5b4636' },
  day: { top: '#cfe3e6', bottom: '#f8efe0', far: '#bfd0bc', near: '#a2bf95', meadow: ['#a6c58c', '#86a874'], soil: ['#a8714f', '#7d5039'], ink: '#3c4a3e' },
  dusk: { top: '#40406a', bottom: '#eda67b', far: '#6c5f7c', near: '#4f6a5c', meadow: ['#5f8462', '#4a6b51'], soil: ['#8a5a42', '#653f2e'], ink: '#f3e4d4' },
  night: { top: '#0f1729', bottom: '#253659', far: '#2b3a52', near: '#213a35', meadow: ['#2f4f3f', '#243f33'], soil: ['#5a3d2d', '#3f2a1f'], ink: '#dfe6f5' },
}

/** A steady random number from a seed, for things that should look scattered but never move between visits. */
const r = (n: number) => { const x = Math.sin(n * 91.345 + 47.853) * 43758.5453; return x - Math.floor(x) }

export function GardenScene({ g, compact = false, time, picked, onPick }: {
  g: Garden; compact?: boolean; time?: Time; picked?: number | null; onPick?: (p: Plant | null) => void
}) {
  const reducePref = !!useReducedMotion()
  const { theme } = useTheme()
  const ref = useRef<SVGSVGElement>(null)
  // nothing in the garden moves while it is off screen
  const inView = useInView(ref, { margin: '80px' })
  const reduce = reducePref || !inView
  const touch = typeof document !== 'undefined' && document.documentElement.classList.contains('touch')
  const t = time ?? skyFor(theme)
  const blades = touch ? 30 : 48
  const c = SKY[t], dark = t === 'night' || t === 'dusk'
  const has = (f: Feature) => g.features.includes(f)
  const plants = useMemo(() => [...g.plants].sort((a, b) => a.row - b.row || a.x - b.x), [g.plants])
  const id = compact ? 'gc' : 'gs'
  return (
    <svg ref={ref} viewBox={`0 0 ${W} ${H}`} className={`block w-full select-none${inView ? '' : ' g-still'}`} role="group"
      aria-label={g.days ? `Your garden after ${g.days} ${g.days === 1 ? 'day' : 'days'} of care, with ${g.plants.length} ${g.plants.length === 1 ? 'plant' : 'plants'}` : 'An empty bed of soil, waiting for its first seed'}>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={c.top} /><stop offset="1" stopColor={c.bottom} /></linearGradient>
        <linearGradient id={`${id}-meadow`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={c.meadow[0]} /><stop offset="1" stopColor={c.meadow[1]} /></linearGradient>
        <linearGradient id={`${id}-soil`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={c.soil[0]} /><stop offset="1" stopColor={c.soil[1]} /></linearGradient>
        <linearGradient id={`${id}-pond`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={dark ? '#3d6a86' : '#9cc6d4'} /><stop offset="1" stopColor={dark ? '#1f3d52' : '#5a8ea3'} /></linearGradient>
        <radialGradient id={`${id}-glow`}><stop offset="0" stopColor="#ffe3a3" stopOpacity=".95" /><stop offset="1" stopColor="#ffe3a3" stopOpacity="0" /></radialGradient>
        <radialGradient id={`${id}-sun`}><stop offset="0" stopColor="#fff4c9" /><stop offset=".55" stopColor="#f9b52e" /><stop offset="1" stopColor="#ef9a2c" /></radialGradient>
        <radialGradient id={`${id}-halo`}><stop offset="0" stopColor={t === 'dusk' ? '#ffb27a' : '#ffe6a8'} stopOpacity=".7" /><stop offset="1" stopColor="#ffe6a8" stopOpacity="0" /></radialGradient>
      </defs>

      {/* sky */}
      <rect width={W} height={GROUND + 20} fill={`url(#${id}-sky)`} />
      {t === 'night' && Array.from({ length: touch ? 18 : 26 }, (_, k) => (
        <circle key={k} cx={r(k) * W} cy={r(k + 99) * (GROUND - 60)} r={r(k + 7) > 0.85 ? 1.6 : 0.9} fill="#fff" className={reduce ? undefined : 'g-twinkle'}
          style={{ animationDelay: `${-r(k + 3) * 6}s`, animationDuration: `${3 + r(k + 5) * 4}s` }} opacity={0.4 + r(k + 11) * 0.6} />
      ))}
      <Sky t={t} id={id} reduce={reduce} />

      {/* hills */}
      <path d={`M0 ${GROUND - 40} C 120 ${GROUND - 92} 230 ${GROUND - 70} 330 ${GROUND - 54} S 560 ${GROUND - 110} 700 ${GROUND - 70} S 860 ${GROUND - 60} ${W} ${GROUND - 78} V ${GROUND + 20} H0 Z`} fill={c.far} />
      <path d={`M0 ${GROUND - 12} C 160 ${GROUND - 50} 300 ${GROUND - 20} 430 ${GROUND - 28} S 700 ${GROUND - 60} ${W} ${GROUND - 24} V ${GROUND + 20} H0 Z`} fill={c.near} />
      {/* far trees on the near hill, tiny */}
      {[70, 108, 610, 648, 790].map((x, k) => (
        <g key={x} transform={`translate(${x} ${GROUND - 26 - (k % 2) * 6})`} opacity=".75">
          <rect x="-1.2" y="0" width="2.4" height="9" fill={dark ? '#1d2a24' : '#6e5a45'} />
          <ellipse cx="0" cy="-4" rx={7 + (k % 3)} ry={10 + (k % 2) * 2} fill={dark ? '#1f3a30' : '#6f9a6c'} />
        </g>
      ))}

      {/* meadow and the bed */}
      <path d={`M0 ${H} V ${GROUND} Q 225 ${GROUND - 14} 450 ${GROUND - 4} T ${W} ${GROUND - 6} V ${H} Z`} fill={`url(#${id}-meadow)`} />
      {has('oak') && <Oak reduce={reduce} dark={dark} />}
      {has('pond') && <Pond id={id} reduce={reduce} dark={dark} />}
      <path d={`M40 ${H} Q 70 ${GROUND + 10} 190 ${GROUND + 6} Q 450 ${GROUND - 4} 720 ${GROUND + 6} Q 840 ${GROUND + 10} 860 ${H} Z`} fill={`url(#${id}-soil)`} />
      {/* furrows and pebbles give the soil some texture */}
      {[0, 1, 2].map((k) => <path key={k} d={`M${110 + k * 20} ${ROW_Y[k] + 6} Q 450 ${ROW_Y[k] - 4} ${790 - k * 20} ${ROW_Y[k] + 6}`} stroke="#000" strokeOpacity=".12" strokeWidth="2" fill="none" />)}
      {Array.from({ length: 26 }, (_, k) => <ellipse key={k} cx={90 + r(k + 40) * 720} cy={GROUND + 18 + r(k + 60) * 85} rx={1.6 + r(k) * 2} ry={1.1 + r(k) * 1.2} fill="#fff" opacity=".18" />)}
      {has('path') && [[70, 348], [118, 338], [170, 344], [226, 336], [284, 342], [344, 335], [404, 341]].map(([x, y], k) => (
        <g key={k}><ellipse cx={x} cy={y + 2} rx="22" ry="7" fill="#000" opacity=".12" /><ellipse cx={x} cy={y} rx="21" ry="7" fill={dark ? '#a59d92' : '#ddd2c2'} stroke={dark ? '#7d766c' : '#bdae99'} strokeWidth="1.4" /></g>
      ))}

      {/* plants, back row first */}
      {plants.map((p) => <PlantAt key={p.id} p={p} reduce={reduce} dark={dark} picked={picked === p.id} onPick={onPick} />)}

      {/* grass along the front edge */}
      {Array.from({ length: blades }, (_, k) => {
        const x = (k / (blades - 1)) * W + (r(k + 200) - 0.5) * 8, h = 8 + r(k + 300) * 12
        return <path key={k} d={`M${x} ${H} q ${1 + r(k) * 3} ${-h * 0.6} ${(r(k + 9) - 0.5) * 8} ${-h}`} stroke={dark ? '#355a45' : '#6f9a62'} strokeWidth="2" fill="none" strokeLinecap="round"
          />
      })}

      {has('lanterns') && <Lanterns id={id} reduce={reduce} dark={dark} />}
      {has('butterflies') && (dark
        ? Array.from({ length: 9 }, (_, k) => <Firefly key={k} k={k} id={id} reduce={reduce} />)
        : [0, 1, 2].map((k) => <Butterfly key={k} i={k} reduce={reduce} />))}

      {!g.days && <text x={W / 2} y={GROUND - 120} textAnchor="middle" className="serif" fontSize={PHONE ? 36 : 26} fill={c.ink} opacity=".7">Your first day of practice plants a seed here</text>}
    </svg>
  )
}

/* ── sky ─────────────────────────────────────────────── */
function Sky({ t, id, reduce }: { t: Time; id: string; reduce: boolean }) {
  const sun = t === 'day' ? { x: 730, y: 70 } : t === 'dawn' ? { x: 160, y: 150 } : { x: 760, y: 172 }
  return (
    <g>
      {t !== 'night' && (
        <g transform={`translate(${sun.x} ${sun.y})`}>
          <circle r="80" fill={`url(#${id}-halo)`} />
          {/* Kiran's sun, small and far away: long and short beams that turn very slowly */}
          <g className={reduce ? undefined : 'g-spin'}>
            {Array.from({ length: 16 }, (_, k) => <path key={k} transform={`rotate(${k * 22.5})`} d={`M-2.6 -31 L0 ${k % 2 ? -40 : -47} L2.6 -31 Z`} fill="#f8a92c" opacity=".9" />)}
          </g>
          <circle r="26" fill={`url(#${id}-sun)`} />
        </g>
      )}
      {t === 'night' && (
        <g transform="translate(730 72)">
          <circle r="60" fill="#cfe0ff" opacity=".08" />
          <path d="M8 -24 A 26 26 0 1 0 8 24 A 20 20 0 1 1 8 -24 Z" fill="#f4eedc" />
        </g>
      )}
      {(t === 'day' || t === 'dawn') && [[120, 52, 1], [430, 84, 0.8], [640, 36, 0.65]].map(([x, y, s], k) => (
        <motion.g key={k} initial={{ x: 0 }} animate={reduce ? undefined : { x: [0, 60, 0] }} transition={{ duration: 70 + k * 18, repeat: Infinity, ease: 'easeInOut' }}>
          <g transform={`translate(${x} ${y}) scale(${s})`} opacity=".85">
            <ellipse cx="0" cy="0" rx="46" ry="14" fill="#fff" /><ellipse cx="-14" cy="-8" rx="20" ry="13" fill="#fff" /><ellipse cx="14" cy="-10" rx="24" ry="16" fill="#fff" />
          </g>
        </motion.g>
      ))}
      {t === 'day' && !reduce && [0, 1].map((k) => (
        <g key={k} className="g-bird" style={{ animationDelay: `${k * 9 + 3}s`, animationDuration: `${26 + k * 6}s` }}>
          <path transform={`translate(0 ${96 + k * 26})`} d="M0 0 q 6 -6 12 0 q 6 -6 12 0" stroke="#4a5650" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        </g>
      ))}
      {t === 'dusk' && Array.from({ length: 10 }, (_, k) => <circle key={k} cx={r(k + 500) * W} cy={r(k + 600) * 90} r="1" fill="#fff" opacity=".5" />)}
    </g>
  )
}

/* ── one plant ───────────────────────────────────────── */
const TULIP = ['#e07b6f', '#f2a7a0', '#e9a24a', '#d86a8a', '#c9607e']
const NAME: Record<Plant['species'], string> = { lavender: 'Lavender', tulip: 'Tulip', bell: 'Moon bells', tree: 'Small tree' }
function PlantAt({ p, reduce, dark, picked, onPick }: { p: Plant; reduce: boolean; dark: boolean; picked: boolean; onPick?: (p: Plant | null) => void }) {
  const touch = typeof document !== 'undefined' && document.documentElement.classList.contains('touch')
  const x = 70 + p.x * (W - 140), y = ROW_Y[p.row], s = ROW_S[p.row] * (0.88 + p.seed * 0.26)
  const lean = (p.seed - 0.5) * 8
  return (
    <g transform={`translate(${x} ${y})`} tabIndex={onPick ? 0 : undefined} role={onPick ? 'button' : undefined} aria-label={onPick ? NAME[p.species] : undefined}
      onPointerEnter={() => onPick?.(p)} onPointerLeave={() => onPick?.(null)} onFocus={() => onPick?.(p)} onBlur={() => onPick?.(null)} onClick={() => onPick?.(p)}
      className={onPick ? 'cursor-pointer outline-none' : undefined}>
      {/* a little mound, and a soft light under the plant you are looking at */}
      <ellipse cx="0" cy="2" rx={10 * s} ry={3 * s} fill="#000" opacity=".16" />
      {picked && <motion.ellipse cx="0" cy="0" rx={34 * s} ry={10 * s} fill="#ffe3a3" initial={{ opacity: 0 }} animate={{ opacity: 0.45 }} />}
      <motion.g initial={p.fresh && !reduce ? { scale: 0, opacity: 0 } : false} animate={{ scale: picked ? 1.06 : 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 140, damping: 12, delay: p.fresh ? 0.5 : 0 }} style={{ originX: '0px', originY: '0px' }}>
        <g transform={`scale(${s}) rotate(${lean})`}>
          <g className={reduce || touch ? undefined : 'sway'} style={{ animationDelay: `${-p.seed * 6}s`, animationDuration: `${5 + p.seed * 3}s` }}>
            {p.stage === 0 ? <Sprout /> : p.species === 'lavender' ? <Lavender st={p.stage} seed={p.seed} reduce={reduce} />
              : p.species === 'tulip' ? <Tulip st={p.stage} c={TULIP[Math.floor(p.seed * TULIP.length)]} seed={p.seed} />
              : p.species === 'bell' ? <Bells st={p.stage} dark={dark} /> : <Tree st={p.stage} seed={p.seed} />}
          </g>
        </g>
      </motion.g>
      {p.fresh && !reduce && Array.from({ length: 6 }, (_, k) => (
        <motion.circle key={k} r="2.6" fill="#f7c27a" initial={{ opacity: 0, cx: 0, cy: -16 }}
          animate={{ opacity: [0, 1, 0], cx: Math.cos(k * 1.05) * 34, cy: -42 - Math.sin(k * 1.05) * 26 }}
          transition={{ duration: 1.5, delay: 0.9 + k * 0.06, repeat: 2, repeatDelay: 1.4 }} />
      ))}
    </g>
  )
}

const Sprout = () => (
  <g>
    <path d="M-7 1 q7 -6 14 0" fill="#6b4a36" opacity=".6" />
    <path d="M0 0 V-13" stroke="#4f8a5b" strokeWidth="2.6" strokeLinecap="round" />
    <path d="M0 -11 q-9 -2 -11 -10 q9 0 11 10z M0 -11 q9 -2 11 -10 q-9 0 -11 10z" fill="#7ab47c" />
  </g>
)

function Lavender({ st, seed, reduce }: { st: number; seed: number; reduce: boolean }) {
  const n = [0, 3, 5, 7][st], h = 30 + st * 12
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const dx = (i - (n - 1) / 2) * 4.2, top = -h + Math.abs(dx) * 0.9 + (i % 2) * 4
        return (
          <g key={i}>
            <path d={`M0 0 Q${dx * 0.4} ${top / 2} ${dx} ${top}`} stroke="#5f8a62" strokeWidth="1.8" fill="none" />
            {st >= 2 && Array.from({ length: 3 + st * 2 }, (_, k) => <ellipse key={k} cx={dx + (k % 2 ? 1.5 : -1.5)} cy={top + k * 2.8} rx="2.5" ry="3.2" fill={k % 2 ? '#9a86c8' : '#7f6cbf'} />)}
          </g>
        )
      })}
      <path d="M0 0 q-12 -3 -16 -13 q11 2 16 13z M0 0 q12 -3 16 -13 q-11 2 -16 13z" fill="#7aa678" />
      {/* a bee visits some lavender in full flower */}
      {st >= 3 && seed > 0.55 && (
        <motion.g animate={reduce ? undefined : { x: [-10, 12, -6, -10], y: [-h - 8, -h - 16, -h - 4, -h - 8] }} transition={{ duration: 5 + seed * 3, repeat: Infinity, ease: 'easeInOut' }}>
          <ellipse rx="3.6" ry="2.6" fill="#f3c04a" /><path d="M-1 -2.6 v5.2 M1.2 -2.6 v5.2" stroke="#3a2f22" strokeWidth="1" />
          <ellipse cx="-1" cy="-3.4" rx="2.4" ry="1.6" fill="#fff" opacity=".8" />
        </motion.g>
      )}
    </g>
  )
}

function Tulip({ st, c, seed }: { st: number; c: string; seed: number }) {
  const h = 26 + st * 12
  const head = (hx: number, hy: number, open: boolean, sc = 1) => (
    <g transform={`translate(${hx} ${hy}) scale(${sc})`}>
      {open ? (<>
        <path d="M-10 0 Q-13 -15 -5 -19 L0 -11 L5 -19 Q13 -15 10 0 Q0 6 -10 0z" fill={c} />
        <path d="M-4 -1 Q-2 -17 0 -18 Q2 -17 4 -1z" fill="#fff" opacity=".22" />
        <path d="M-10 0 Q0 6 10 0" stroke="#000" strokeOpacity=".12" fill="none" />
      </>) : <path d="M-6 0 Q-7 -13 0 -16 Q7 -13 6 0 Q0 4 -6 0z" fill={c} />}
    </g>
  )
  return (
    <g>
      <path d={`M0 0 Q 1 ${-h / 2} 0 ${-h}`} stroke="#4f8a5b" strokeWidth="2.8" fill="none" />
      <path d={`M0 -3 q-17 -6 -14 -${14 + st * 4} q7 6 14 ${10 + st * 4}z`} fill="#6aa36f" />
      <path d={`M0 -7 q15 -5 12 -${10 + st * 3} q-7 6 -12 ${6 + st * 3}z`} fill="#5f9466" />
      {st === 1 ? <ellipse cx="0" cy={-h - 4} rx="3.6" ry="6" fill="#8ab47e" /> : head(0, -h, st >= 3)}
      {st >= 3 && seed > 0.45 && (<>
        <path d={`M2 -6 Q 12 ${-h * 0.5} 13 ${-h * 0.78}`} stroke="#4f8a5b" strokeWidth="2.2" fill="none" />
        {head(13, -h * 0.78, true, 0.75)}
      </>)}
    </g>
  )
}

function Bells({ st, dark }: { st: number; dark: boolean }) {
  const h = 28 + st * 12, n = [0, 1, 2, 4][st]
  return (
    <g>
      <path d={`M0 0 Q-3 ${-h * 0.6} 10 ${-h}`} stroke="#4f8a5b" strokeWidth="2.2" fill="none" />
      <path d="M0 -3 q-13 -3 -14 -14 q10 2 14 14z M0 -6 q12 -2 13 -12 q-9 2 -13 12z" fill="#6aa36f" />
      {Array.from({ length: n }, (_, k) => {
        const tt = 0.5 + k * 0.14, bx = 10 * tt * tt - 3 * 2 * tt * (1 - tt), by = -h * tt
        return (
          <g key={k} transform={`translate(${bx + 3} ${by + 7})`}>
            {dark && <circle r="9" fill="#dfe7ff" opacity=".22" />}
            <path d="M0 -7 v3" stroke="#4f8a5b" strokeWidth="1.3" />
            <path d="M-5.5 5 Q-5.5 -4 0 -4 Q5.5 -4 5.5 5 Q2.7 3 0 5 Q-2.7 3 -5.5 5z" fill={st >= 2 ? '#ecebfa' : '#cfe0c8'} stroke="#b9b3d8" strokeWidth=".8" />
          </g>
        )
      })}
    </g>
  )
}

function Tree({ st, seed }: { st: number; seed: number }) {
  const h = 18 + st * 12, rr = 8 + st * 5.6
  return (
    <g>
      <path d={`M-${2 + st} 0 Q-1 ${-h / 2} -1.6 ${-h} L1.6 ${-h} Q1 ${-h / 2} ${2 + st} 0z`} fill="#7a5a3f" />
      {st >= 3 && <path d={`M0 ${-h * 0.6} q-8 -6 -12 -14 M0 ${-h * 0.7} q8 -4 11 -12`} stroke="#7a5a3f" strokeWidth="2" fill="none" />}
      <circle cx="0" cy={-h - rr * 0.5} r={rr} fill="#4f8a5b" />
      <circle cx={-rr * 0.62} cy={-h - rr * 0.1} r={rr * 0.7} fill="#5f9a66" />
      <circle cx={rr * 0.66} cy={-h - rr * 0.2} r={rr * 0.66} fill="#6aa36f" />
      <circle cx={-rr * 0.2} cy={-h - rr * 0.9} r={rr * 0.55} fill="#78b07a" opacity=".8" />
      {st >= 3 && [[-0.35, -0.95], [0.4, -0.65], [-0.7, -0.3], [0.2, -0.15], [0.75, -0.05], [-0.05, -1.25]].map(([a, b], k) => (
        <circle key={k} cx={a * rr} cy={-h + b * rr} r={st >= 4 ? 3.4 : 2.6} fill={st >= 4 ? (seed > 0.5 ? '#f2a03b' : '#e06b5f') : '#f6b6ae'} />
      ))}
    </g>
  )
}

/* ── milestones ──────────────────────────────────────── */
function Pond({ id, reduce, dark }: { id: string; reduce: boolean; dark: boolean }) {
  return (
    <g transform="translate(742 252) scale(0.78)">
      <ellipse rx="96" ry="22" fill="#000" opacity=".1" cy="3" />
      <ellipse rx="92" ry="20" fill={`url(#${id}-pond)`} stroke={dark ? '#5d7c6c' : '#8aa88a'} strokeWidth="3" />
      {[-40, 0, 38].map((x, k) => (
        <motion.ellipse key={k} cx={x} cy={k % 2 ? 4 : -3} rx="14" ry="2.6" fill="none" stroke="#fff" strokeOpacity=".5"
          animate={reduce ? undefined : { rx: [6, 24], opacity: [0.7, 0] }} transition={{ duration: 3.6, repeat: Infinity, delay: k * 1.2, ease: 'easeOut' }} />
      ))}
      {/* two fish */}
      {!reduce && [0, 1].map((k) => (
        <motion.g key={k} animate={{ x: k ? [40, -50, 40] : [-50, 45, -50], scaleX: k ? [-1, -1, 1, 1, -1] : [1, 1, -1, -1, 1] }} transition={{ duration: 14 + k * 4, repeat: Infinity, ease: 'easeInOut' }}>
          <g transform={`translate(0 ${k ? 6 : -4})`}><ellipse rx="7" ry="3" fill="#f08a4b" /><path d="M-7 0 l-5 -3.5 v7z" fill="#f08a4b" /></g>
        </motion.g>
      ))}
      {[[-62, -2, 1], [56, 6, 0.8], [18, -8, 0.7]].map(([x, y, s], k) => (
        <g key={k} transform={`translate(${x} ${y}) scale(${s})`}>
          <path d="M0 0 m-11 0 a11 4.5 0 1 0 22 0 a11 4.5 0 1 0 -22 0 M0 0 L10 -2" fill="#5f9466" stroke="#4f8a5b" strokeWidth=".8" />
          {k === 0 && <g transform="translate(-2 -3)"><path d="M0 0 l-4 -5 l4 2 l4 -2z" fill="#f6b6ae" /><circle r="1.6" fill="#f7c27a" /></g>}
        </g>
      ))}
      <path d="M78 -16 q2 -22 6 -30 M84 -14 q4 -18 10 -24" stroke="#5f8a62" strokeWidth="2" fill="none" />
      <ellipse cx="84" cy="-46" rx="2.6" ry="6" fill="#7a5a3f" /><ellipse cx="94" cy="-38" rx="2.4" ry="5.5" fill="#7a5a3f" />
    </g>
  )
}

function Oak({ reduce, dark }: { reduce: boolean; dark: boolean }) {
  return (
    <g transform="translate(96 268)">
      <path d="M-12 0 Q-6 -70 -7 -112 L7 -112 Q6 -70 12 0z" fill={dark ? '#4b3828' : '#6b4e36'} />
      <path d="M-4 -90 q-30 -10 -44 -34 M4 -96 q26 -8 40 -32" stroke={dark ? '#4b3828' : '#6b4e36'} strokeWidth="6" fill="none" strokeLinecap="round" />
      <circle cx="0" cy="-150" r="56" fill={dark ? '#24452f' : '#3f7a52'} />
      <circle cx="-42" cy="-122" r="38" fill={dark ? '#2b5238' : '#4f8a5b'} />
      <circle cx="44" cy="-126" r="40" fill={dark ? '#305a3e' : '#5f9a66'} />
      <circle cx="-8" cy="-182" r="30" fill={dark ? '#2f5a3d' : '#6aa36f'} opacity=".9" />
      {/* a swing on the lower branch */}
      <motion.g style={{ originX: '40px', originY: '-120px' }} animate={reduce ? undefined : { rotate: [-5, 5, -5] }} transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}>
        <path d="M30 -122 V -40 M50 -124 V -40" stroke="#d8c9ae" strokeWidth="1.6" />
        <rect x="26" y="-42" width="28" height="5" rx="2" fill="#8a6a4c" />
      </motion.g>
    </g>
  )
}

function Lanterns({ id, reduce, dark }: { id: string; reduce: boolean; dark: boolean }) {
  const pts = Array.from({ length: 9 }, (_, k) => { const tt = k / 8, x = 150 + tt * 520; return [x, 112 + Math.sin(tt * Math.PI) * 36] as const })
  return (
    <g>
      <path d="M150 112 Q 410 184 670 112" stroke={dark ? '#c9b48c' : '#7a6650'} strokeWidth="1.4" fill="none" opacity=".8" />
      <line x1="670" y1="112" x2="670" y2="262" stroke="#5b4a3b" strokeWidth="4" />
      {pts.map(([x, y], k) => (
        <g key={k} transform={`translate(${x} ${y})`}>
          {dark && <motion.circle r="16" fill={`url(#${id}-glow)`} animate={reduce ? undefined : { opacity: [0.55, 1, 0.55] }} transition={{ duration: 3 + (k % 3), repeat: Infinity, delay: k * 0.4 }} />}
          <path d="M0 0 v5" stroke="#7a6650" strokeWidth="1" />
          <rect x="-4.5" y="5" width="9" height="11" rx="3" fill={k % 2 ? '#ffd98a' : '#f6b6ae'} stroke="#8a6b3d" strokeWidth="1" />
        </g>
      ))}
    </g>
  )
}

function Butterfly({ i, reduce }: { i: number; reduce: boolean }) {
  const c = ['#f2a7a0', '#f7c27a', '#9a86c8'][i]
  const base = [260, 500, 640][i]
  return (
    <motion.g initial={{ x: base, y: 186 + i * 14 }} animate={reduce ? undefined : { x: [base, base + 50, base - 30, base], y: [186 + i * 14, 160 + i * 10, 200, 186 + i * 14] }}
      transition={{ duration: 12 + i * 2, repeat: Infinity, ease: 'easeInOut' }}>
      <motion.g animate={reduce ? undefined : { scaleX: [1, 0.25, 1] }} transition={{ duration: 0.42, repeat: Infinity }}>
        <ellipse cx="-5.5" cy="-3" rx="5.5" ry="6.5" fill={c} /><ellipse cx="5.5" cy="-3" rx="5.5" ry="6.5" fill={c} />
        <ellipse cx="-3.6" cy="5" rx="3.6" ry="4.2" fill={c} opacity=".8" /><ellipse cx="3.6" cy="5" rx="3.6" ry="4.2" fill={c} opacity=".8" />
        <circle cx="-5.5" cy="-4" r="1.6" fill="#fff" opacity=".6" /><circle cx="5.5" cy="-4" r="1.6" fill="#fff" opacity=".6" />
      </motion.g>
      <rect x="-.9" y="-7" width="1.8" height="15" rx=".9" fill="#3a3030" />
    </motion.g>
  )
}

function Firefly({ k, id, reduce }: { k: number; id: string; reduce: boolean }) {
  const x = 120 + r(k + 900) * 660, y = 150 + r(k + 950) * 120
  return (
    <motion.g initial={{ x, y }} animate={reduce ? undefined : { x: [x, x + 24, x - 14, x], y: [y, y - 18, y + 8, y], opacity: [0.2, 1, 0.4, 0.2] }}
      transition={{ duration: 6 + r(k) * 5, repeat: Infinity, ease: 'easeInOut', delay: r(k + 3) * 4 }}>
      <circle r="9" fill={`url(#${id}-glow)`} /><circle r="2" fill="#fff6c8" />
    </motion.g>
  )
}
