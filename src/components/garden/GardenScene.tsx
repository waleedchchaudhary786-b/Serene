/* Draws a garden: a bed of soil with plants in three rows, and the things milestones add.
   Plants are simple shapes in the site's colours. They sway a little; a plant planted today pops up with a sparkle. */
import { motion, useReducedMotion } from 'motion/react'
import type { Feature, Garden, Plant } from '../../services/garden'

const W = 800, H = 260
const ROW_Y = [196, 214, 234], ROW_S = [0.72, 0.86, 1]

export function GardenScene({ g, compact = false }: { g: Garden; compact?: boolean }) {
  const reduce = useReducedMotion()
  const has = (f: Feature) => g.features.includes(f)
  const plants = [...g.plants].sort((a, b) => a.row - b.row || a.x - b.x)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" role="img"
      aria-label={g.days ? `Your garden after ${g.days} day${g.days === 1 ? '' : 's'} of care, with ${g.plants.length} plant${g.plants.length === 1 ? '' : 's'}` : 'An empty bed of soil, waiting for its first seed'}>
      <defs>
        <linearGradient id="soil" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#a8714f" /><stop offset="1" stopColor="#7d5039" /></linearGradient>
        <linearGradient id="pond" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#8fb8c9" /><stop offset="1" stopColor="#4f7f93" /></linearGradient>
        <radialGradient id="lamp"><stop offset="0" stopColor="#ffe3a3" /><stop offset="1" stopColor="#ffe3a3" stopOpacity="0" /></radialGradient>
      </defs>
      {/* grass and the bed */}
      <path d={`M0 ${H} L0 200 Q200 176 400 186 T${W} 192 L${W} ${H} Z`} fill={compact ? '#3f6b52' : 'var(--accent)'} fillOpacity={compact ? 0.9 : 0.16} />
      <path d={`M30 ${H} Q60 206 160 202 Q400 190 640 200 Q740 204 770 ${H} Z`} fill="url(#soil)" opacity={compact ? 0.95 : 0.85} />
      {Array.from({ length: 22 }, (_, i) => <path key={i} d={`M${18 + i * 37} ${H - 2} q2 -9 4 0 q2 -7 4 0`} stroke="#5f8a62" strokeWidth="2" fill="none" opacity=".55" />)}

      {has('oak') && <Oak />}
      {has('pond') && (
        <g>
          <ellipse cx="690" cy="232" rx="78" ry="17" fill="url(#pond)" />
          <motion.ellipse cx="672" cy="230" rx="22" ry="3.5" fill="#fff" fillOpacity=".35" animate={reduce ? undefined : { rx: [18, 28, 18], opacity: [0.5, 0.2, 0.5] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }} />
          <circle cx="722" cy="234" r="6" fill="#6e9a6b" /><circle cx="714" cy="230" r="4.5" fill="#86b07f" />
        </g>
      )}
      {has('path') && [80, 150, 225, 300, 380, 455, 530].map((x, i) => <ellipse key={x} cx={x} cy={250 - Math.sin(i / 2) * 4} rx="20" ry="6" fill="#d8cbb8" stroke="#b9aa94" strokeWidth="1.5" />)}

      {plants.map((p) => <PlantAt key={p.id} p={p} reduce={!!reduce} />)}

      {has('lanterns') && [120, 400, 610].map((x, i) => (
        <g key={x} transform={`translate(${x} 150)`}>
          <line x1="0" y1="0" x2="0" y2="62" stroke="#5b4a3b" strokeWidth="3" />
          <motion.circle r="20" fill="url(#lamp)" animate={reduce ? undefined : { opacity: [0.6, 1, 0.6] }} transition={{ duration: 3.4, repeat: Infinity, delay: i * 0.7 }} />
          <rect x="-6" y="-8" width="12" height="15" rx="3" fill="#ffd98a" stroke="#8a6b3d" strokeWidth="1.5" />
        </g>
      ))}
      {has('butterflies') && [0, 1, 2].map((i) => <Butterfly key={i} i={i} reduce={!!reduce} />)}

      {!g.days && <text x={W / 2} y="150" textAnchor="middle" className="serif" fontSize="22" fill="currentColor" opacity=".55">Your first day of practice plants a seed here</text>}
    </svg>
  )
}

function PlantAt({ p, reduce }: { p: Plant; reduce: boolean }) {
  const x = 60 + p.x * (W - 120), y = ROW_Y[p.row], s = ROW_S[p.row]
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <motion.g initial={p.fresh && !reduce ? { scale: 0, opacity: 0 } : false} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 120, damping: 12, delay: 0.4 }}
        style={{ originX: '0px', originY: '0px' }}>
        <g className={reduce ? undefined : 'sway'} style={{ animationDelay: `${-(p.id * 0.7) % 6}s`, animationDuration: `${5 + (p.id % 4)}s` }}>
          {p.species === 'lavender' ? <Lavender st={p.stage} /> : p.species === 'tulip' ? <Tulip st={p.stage} hue={p.id} /> : p.species === 'bell' ? <Bells st={p.stage} /> : <Tree st={p.stage} />}
        </g>
      </motion.g>
      {p.fresh && !reduce && [0, 1, 2, 3].map((k) => (
        <motion.circle key={k} r="2.6" fill="#f7c27a" initial={{ opacity: 0, cx: 0, cy: -20 }} animate={{ opacity: [0, 1, 0], cx: Math.cos(k * 1.6) * 30, cy: -40 - Math.sin(k * 1.6) * 22 }}
          transition={{ duration: 1.4, delay: 0.8 + k * 0.08, repeat: 2, repeatDelay: 1.6 }} />
      ))}
    </g>
  )
}

/* a sprout is the same for every plant */
const Sprout = () => (
  <g><path d="M0 0 V-12" stroke="#4f8a5b" strokeWidth="2.4" strokeLinecap="round" /><path d="M0 -10 q-8 -2 -10 -9 q8 0 10 9z M0 -10 q8 -2 10 -9 q-8 0 -10 9z" fill="#6aa36f" /></g>
)

function Lavender({ st }: { st: number }) {
  if (st === 0) return <Sprout />
  const stems = [-8, -3, 2, 7].slice(0, st + 1), h = 26 + st * 12
  return (
    <g>
      {stems.map((dx, i) => (
        <g key={i}>
          <path d={`M0 0 Q${dx / 2} ${-h / 2} ${dx} ${-h + (i % 2) * 5}`} stroke="#5f8a62" strokeWidth="2" fill="none" />
          {st >= 2 && Array.from({ length: 3 + st }, (_, k) => <ellipse key={k} cx={dx + (k % 2 ? 1.4 : -1.4)} cy={-h + (i % 2) * 5 + k * 3.4} rx="2.6" ry="3.4" fill={k % 2 ? '#9a86c8' : '#8270b8'} />)}
        </g>
      ))}
      <path d="M0 0 q-10 -4 -14 -12 q10 2 14 12z M0 0 q10 -4 14 -12 q-10 2 -14 12z" fill="#6f9c71" />
    </g>
  )
}

const TULIP = ['#e07b6f', '#f2a7a0', '#e9a24a', '#d86a8a']
function Tulip({ st, hue }: { st: number; hue: number }) {
  if (st === 0) return <Sprout />
  const h = 22 + st * 12, c = TULIP[hue % TULIP.length]
  return (
    <g>
      <path d={`M0 0 V${-h}`} stroke="#4f8a5b" strokeWidth="2.6" />
      <path d={`M0 -4 q-14 -6 -12 -${10 + st * 4} q6 6 12 ${6 + st * 4}z`} fill="#6aa36f" />
      {st >= 2 && <path d={`M0 -8 q12 -6 10 -${8 + st * 3} q-6 6 -10 ${4 + st * 3}z`} fill="#5f9466" />}
      {st >= 2 ? (
        <g transform={`translate(0 ${-h})`}>
          <path d={st >= 3 ? 'M-9 0 Q-11 -14 -5 -17 L0 -10 L5 -17 Q11 -14 9 0 Q0 6 -9 0z' : 'M-7 0 Q-8 -12 0 -15 Q8 -12 7 0 Q0 5 -7 0z'} fill={c} />
          {st >= 3 && <path d="M-3 -2 Q0 -16 3 -2z" fill="#fff" fillOpacity=".25" />}
        </g>
      ) : <ellipse cx="0" cy={-h - 3} rx="3.5" ry="6" fill="#8ab47e" />}
    </g>
  )
}

function Bells({ st }: { st: number }) {
  if (st === 0) return <Sprout />
  const h = 24 + st * 12
  return (
    <g>
      <path d={`M0 0 Q-2 ${-h * 0.6} 8 ${-h}`} stroke="#4f8a5b" strokeWidth="2.2" fill="none" />
      <path d="M0 -3 q-12 -3 -13 -13 q9 2 13 13z" fill="#6aa36f" />
      {Array.from({ length: Math.max(1, st) }, (_, k) => {
        const t = 0.55 + k * 0.17, bx = 8 * t * t + (-2) * 2 * t * (1 - t), by = -h * t
        return st >= 2 || k === 0 ? (
          <g key={k} transform={`translate(${bx + 3} ${by + 6})`}>
            <path d="M0 -6 v3" stroke="#4f8a5b" strokeWidth="1.4" />
            <path d="M-5 5 Q-5 -4 0 -4 Q5 -4 5 5 Q2.5 3 0 5 Q-2.5 3 -5 5z" fill={st >= 2 ? '#e8e6f6' : '#cfe0c8'} stroke="#b9b3d8" strokeWidth=".8" />
          </g>
        ) : null
      })}
    </g>
  )
}

function Tree({ st }: { st: number }) {
  if (st === 0) return <Sprout />
  const h = 20 + st * 16, r = 10 + st * 7
  return (
    <g>
      <path d={`M-${2 + st} 0 Q-1 ${-h / 2} -1.5 ${-h} L1.5 ${-h} Q1 ${-h / 2} ${2 + st} 0z`} fill="#7a5a3f" />
      <circle cx="0" cy={-h - r * 0.5} r={r} fill="#4f8a5b" />
      <circle cx={-r * 0.6} cy={-h - r * 0.1} r={r * 0.7} fill="#5f9a66" />
      <circle cx={r * 0.65} cy={-h - r * 0.2} r={r * 0.65} fill="#6aa36f" />
      {st >= 3 && [[-0.3, -0.9], [0.4, -0.6], [-0.7, -0.3], [0.2, -0.2]].map(([a, b], k) => <circle key={k} cx={a * r} cy={-h + b * r} r="2.6" fill="#f2a7a0" />)}
    </g>
  )
}

function Oak() {
  return (
    <g transform="translate(70 200)">
      <path d="M-9 0 Q-4 -60 -5 -95 L5 -95 Q4 -60 9 0z" fill="#6b4e36" />
      <circle cx="0" cy="-125" r="48" fill="#3f7a52" /><circle cx="-34" cy="-104" r="32" fill="#4f8a5b" /><circle cx="36" cy="-108" r="34" fill="#5f9a66" />
    </g>
  )
}

function Butterfly({ i, reduce }: { i: number; reduce: boolean }) {
  const c = ['#f2a7a0', '#f7c27a', '#9a86c8'][i]
  const base = [220, 470, 620][i]
  return (
    <motion.g initial={{ x: base, y: 120 + i * 14 }} animate={reduce ? undefined : { x: [base, base + 40, base - 20, base], y: [120 + i * 14, 100 + i * 10, 130, 120 + i * 14] }}
      transition={{ duration: 11 + i * 2, repeat: Infinity, ease: 'easeInOut' }}>
      <motion.g animate={reduce ? undefined : { scaleX: [1, 0.3, 1] }} transition={{ duration: 0.45, repeat: Infinity }}>
        <ellipse cx="-5" cy="-3" rx="5" ry="6" fill={c} /><ellipse cx="5" cy="-3" rx="5" ry="6" fill={c} />
        <ellipse cx="-3.5" cy="5" rx="3.4" ry="4" fill={c} opacity=".8" /><ellipse cx="3.5" cy="5" rx="3.4" ry="4" fill={c} opacity=".8" />
      </motion.g>
      <rect x="-.9" y="-7" width="1.8" height="15" rx=".9" fill="#3a3030" />
    </motion.g>
  )
}
