import { useReducedMotion } from 'motion/react'
import { motion } from '../../utils/loop'
import type { ComponentProps } from 'react'
import { EXHALE } from '../../utils/motion'

export type Area = { id: string; t: string; tense: string; x: number[] }

/* Someone sitting with you in an arch at dusk. The part being worked on really tightens (fists, elbows, shoulders, a scrunched
   face), then softens over the long release. Red gathers in while it is tense; green spreads out as it lets go. */
/** shoulder, elbow, wrist, then the hand's two ends and how thick it is, for the left arm (the right one is its mirror). */
const ARM: Record<string, number[]> = {
  rest: [104, 166, 88, 206, 82, 240, 81, 248, 79, 259, 12],
  hands: [104, 166, 86, 204, 81, 226, 80, 236, 81, 238, 19],
  arms: [104, 166, 74, 200, 74, 162, 74, 150, 75, 152, 18],
  shoulders: [104, 151, 88, 194, 84, 230, 83, 238, 82, 249, 12],
}
/** Where the glow sits while an area is tense (x, y) and while it is resting (x, y). */
const SPOT: Record<string, [number, number, number, number]> = { hands: [80, 237, 80, 254], arms: [88, 184, 95, 188], shoulders: [104, 152, 104, 166], face: [130, 114, 130, 114], stomach: [130, 222, 130, 222], legs: [122, 300, 116, 300], feet: [107, 342, 107, 342] }
const STARS = [[58, 82, 1.4], [82, 44, 1.1], [196, 58, 1.5], [214, 112, 1.1], [38, 146, 1.2], [226, 170, 1.3]]
const SIDES = [(x: number) => x, (x: number) => 260 - x]

export function UnclenchBody({ areas, step, phase, done, tense, relax }: { areas: Area[]; step: number; phase: 'tense' | 'relax'; done: boolean; tense: number; relax: number }) {
  const still = useReducedMotion()
  const on = step >= 0 && !done, tight = on && phase === 'tense', loose = on && phase === 'relax'
  const id = tight ? areas[step].id : '', move = { duration: still ? 0 : tight ? 0.7 : 2.6, ease: EXHALE }
  const a = ARM[id] ?? ARM.rest, up = id === 'shoulders', face = id === 'face', waist = id === 'stomach' ? 146 : 166
  const line = (key: string, props: ComponentProps<typeof motion.path>) => <motion.path key={key} fill="none" strokeLinecap="round" strokeLinejoin="round" initial={false} transition={move} {...props} />
  const now = on ? areas[step] : null
  const spots = now ? (now.x.length > 1 ? SIDES : [SIDES[0]]).map((m) => { const s = SPOT[now.id]; return [m(s[tight ? 0 : 2]), s[tight ? 1 : 3]] }) : []
  return (
    <svg viewBox="0 0 260 380" className="mx-auto w-full" style={{ maxWidth: 'min(20rem, 68vw)' }} aria-hidden="true">
      <defs><clipPath id="uncl-arch"><path d="M10 130 A120 120 0 0 1 250 130 V346 A26 26 0 0 1 224 372 H36 A26 26 0 0 1 10 346 Z" /></clipPath></defs>
      <g clipPath="url(#uncl-arch)">
        <motion.rect width={260} height={380} initial={false} animate={{ fill: tight ? '#3b2a2c' : '#1f3a33' }} transition={{ duration: tight ? 0.9 : 2.6 }} />
        {STARS.map(([x, y, r], k) => <motion.circle key={x} cx={x} cy={y} r={r} fill="#f3ecdf" initial={false} animate={{ opacity: still ? 0.6 : [0.25, 0.85, 0.25] }} transition={still ? { duration: 0 } : { duration: 3.4 + (k % 3), repeat: Infinity, delay: k * 0.5 }} />)}
        <motion.circle cx={130} cy={112} initial={false} animate={{ r: tight ? 50 : loose ? 66 : done ? 72 : 58, fill: tight ? '#c9573f' : loose || done ? '#f7cf95' : '#f2b47e' }} transition={{ duration: still ? 0 : tight ? 1.2 : 4, ease: EXHALE }} />
        {on && (
          <g transform="rotate(-90 130 112)" fill="none" strokeWidth={2.5} strokeLinecap="round">
            <circle cx={130} cy={112} r={80} stroke="#f3ecdf" opacity={0.16} />
            <motion.circle key={`${step}${phase}`} cx={130} cy={112} r={80} stroke="#f3ecdf" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: tight ? tense : relax, ease: 'linear' }} />
          </g>
        )}
        <path d="M0 318 Q70 276 140 306 Q200 328 260 292 V380 H0 Z" fill="#2f5d50" /><path d="M0 350 Q120 318 260 344 V380 H0 Z" fill="#4e7565" />
        <ellipse cx={130} cy={349} rx={46} ry={5} fill="#1f3a33" opacity={0.45} />
        <motion.g initial={false} animate={{ x: tight && !still ? [0, -0.7, 0.6, -0.5, 0] : 0 }} transition={tight && !still ? { duration: 0.3, repeat: Infinity, delay: 0.6 } : { duration: 0.3 }}>
          {SIDES.map((m, k) => line(`foot${k}`, { stroke: '#b97a58', strokeWidth: 10, animate: { d: id === 'feet' ? `M ${m(114)} 341 Q ${m(103)} 334 ${m(103)} 346` : `M ${m(114)} 342 Q ${m(108)} 344 ${m(101)} 345` } }))}
          {SIDES.map((m, k) => line(`leg${k}`, { stroke: k ? '#74a897' : '#7fb5a3', strokeWidth: 25, animate: { d: id === 'legs' ? `M ${m(118)} 262 L ${m(123)} 300 L ${m(117)} 328` : `M ${m(118)} 262 L ${m(116)} 300 L ${m(114)} 328` } }))}
          <motion.g initial={false} animate={{ y: still || tight ? 0 : loose ? [0, 3, 1] : [0, -1.6, 0] }} transition={tight || still ? { duration: 0.4 } : loose ? { duration: 3.2, ease: EXHALE } : { duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}>
            <path d="M130 132 V158" stroke="#a86c4c" strokeWidth={15} strokeLinecap="round" />
            <motion.path fill="#f3ecdf" initial={false} transition={move} animate={{ d: up
              ? `M 106 142 Q 130 150 154 142 Q 168 146 167 166 Q ${waist} 215 172 268 Q 130 280 88 268 Q ${260 - waist} 215 93 166 Q 92 146 106 142 Z`
              : `M 106 156 Q 130 150 154 156 Q 166 160 165 178 Q ${waist} 215 172 268 Q 130 280 88 268 Q ${260 - waist} 215 95 178 Q 94 160 106 156 Z` }} />
            <path d="M121 153 Q130 164 139 153 M130 160 V192" fill="none" stroke="#d49a4a" strokeWidth={2} strokeLinecap="round" />
            {[170, 180, 190].map((y) => <circle key={y} cx={130} cy={y} r={1.7} fill="#b97a58" />)}
            <path d="M90 262 Q130 273 170 262" fill="none" stroke="#d49a4a" strokeWidth={1.6} strokeLinecap="round" />
            {SIDES.map((m, k) => (
              <g key={k}>
                {line('hand', { stroke: '#b97a58', animate: { d: `M ${m(a[6])} ${a[7]} L ${m(a[8])} ${a[9]}`, strokeWidth: a[10] } })}
                {line('arm', { stroke: '#e3d8c4', strokeWidth: 18, animate: { d: `M ${m(a[0])} ${a[1]} L ${m(a[2])} ${a[3]} L ${m(a[4])} ${a[5]}` } })}
              </g>
            ))}
            <motion.g initial={false} animate={{ y: up ? 4 : loose ? 2 : 0, rotate: loose && !still ? [0, -2.5, 1.5, 0] : 0 }} transition={loose ? { duration: 5, ease: 'easeInOut' } : { duration: 0.7, ease: EXHALE }}>
              <circle cx={104} cy={114} r={5} fill="#a86c4c" /><circle cx={156} cy={114} r={5} fill="#a86c4c" /><circle cx={130} cy={112} r={26} fill="#b97a58" />
              <path d="M102 112 Q99 80 130 80 Q161 80 158 112 Q153 97 136 97 Q118 98 102 112 Z" fill="#2a1f1c" />
              {SIDES.map((m, k) => (
                <g key={k}>
                  <motion.circle cx={m(113)} cy={121} r={4.5} fill="#e2674f" initial={false} animate={{ opacity: face ? 0.6 : tight ? 0.15 : 0.35 }} transition={move} />
                  {line('brow', { stroke: '#2a1f1c', strokeWidth: 2, animate: { d: face ? `M ${m(112)} 103 Q ${m(119)} 104 ${m(125)} 108` : tight ? `M ${m(112)} 105 Q ${m(118)} 103 ${m(124)} 106` : `M ${m(112)} 105 Q ${m(118)} 101 ${m(124)} 104` } })}
                  {line('eye', { stroke: '#2a1f1c', strokeWidth: 2.2, animate: { d: face ? `M ${m(114)} 109 Q ${m(130)} 113 ${m(114)} 117` : tight ? `M ${m(114)} 113 Q ${m(119)} 111 ${m(124)} 113` : `M ${m(114)} 111 Q ${m(119)} 116 ${m(124)} 111` } })}
                </g>
              ))}
              {line('mouth', { stroke: '#2a1f1c', strokeWidth: 2.2, animate: { d: face ? 'M 121 127 Q 130 121 139 127' : tight ? 'M 124 126 Q 130 125 136 126' : 'M 122 124 Q 130 131 138 124' } })}
            </motion.g>
          </motion.g>
          {/* a small green light stays wherever you have already let go */}
          {areas.map((ar, k) => (done || k < step) && ar.id !== 'face' ? (ar.x.length > 1 ? SIDES : [SIDES[0]]).map((m, n) => (
            <motion.circle key={`${ar.id}${n}`} cx={m(SPOT[ar.id][2])} cy={SPOT[ar.id][3]} fill="#5fae95" initial={{ r: 12, opacity: 0 }} animate={{ r: 5, opacity: 0.75 }} transition={{ duration: 1.4, delay: done ? k * 0.12 : 0, ease: EXHALE }} />
          )) : null)}
          {spots.map(([x, y], n) => (
            <g key={`${step}${phase}${n}`}>
              <motion.circle cx={x} cy={y} fill={tight ? '#c2402c' : '#5fae95'} initial={{ r: tight ? 4 : 12, opacity: 0 }} animate={{ r: tight ? 12 : 20, opacity: tight ? 0.5 : 0.32 }} transition={{ duration: still ? 0 : tight ? 0.7 : relax * 0.6, ease: EXHALE }} />
              {!still && [0, 1, 2].map((k) => <motion.circle key={k} cx={x} cy={y} fill="none" stroke={tight ? '#e2674f' : '#a9dcc9'} strokeWidth={1.8} initial={{ r: tight ? 28 : 10, opacity: 0 }}
                animate={tight ? { r: [28, 11], opacity: [0, 0.9, 0] } : { r: [10, 40], opacity: [0, 0.75, 0] }} transition={{ duration: tight ? 1.5 : 4.2, delay: k * (tight ? 0.5 : 1.4), repeat: Infinity, ease: tight ? 'easeIn' : 'easeOut' }} />)}
              {!still && loose && [-9, 0, 8].map((dx, k) => <motion.circle key={`m${dx}`} cx={x + dx} r={1.8} fill="#f7cf95" initial={{ cy: y, opacity: 0 }} animate={{ cy: [y, y - 58], opacity: [0, 0.9, 0] }} transition={{ duration: 3.4, delay: 0.4 + k * 0.9, repeat: Infinity, ease: 'easeOut' }} />)}
            </g>
          ))}
        </motion.g>
      </g>
    </svg>
  )
}
