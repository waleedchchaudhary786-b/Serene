/* Living art for each program, in the spirit of the rooms' art: simple shapes in the program's colours that move slowly.
   Exam calm: a desk lamp over a stack of books and a pencil. Ramadan: a crescent, stars and a swaying lantern.
   Results week: a path winding toward a rising sun, with an opened envelope. */
import { useReducedMotion } from 'motion/react'
import { motion } from '../../utils/loop'
import type { ProgramId } from '../../data/programs'

export function ProgramArt({ id, className = '' }: { id: ProgramId; className?: string }) {
  const reduce = !!useReducedMotion()
  return (
    <svg viewBox="0 0 240 240" className={className} aria-hidden="true">
      {id === 'exams' ? <Exams reduce={reduce} /> : id === 'ramadan' ? <Ramadan reduce={reduce} /> : <Results reduce={reduce} />}
    </svg>
  )
}

const float = (reduce: boolean, d = 0, amp = 6) => (reduce ? {} : { animate: { y: [0, -amp, 0] }, transition: { duration: 6, repeat: Infinity, ease: 'easeInOut' as const, delay: d } })

function Exams({ reduce }: { reduce: boolean }) {
  return (
    <g>
      <circle cx="120" cy="120" r="104" fill="#fff" opacity=".18" />
      {/* the lamp's light */}
      <motion.path d="M150 70 L96 176 L206 176 Z" fill="#fff4c9" opacity=".35" animate={reduce ? undefined : { opacity: [0.25, 0.45, 0.25] }} transition={{ duration: 5, repeat: Infinity }} />
      {/* lamp */}
      <path d="M58 178 L58 168 Q58 160 66 160 L92 160" stroke="#1d2320" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M92 160 L132 92" stroke="#1d2320" strokeWidth="5" strokeLinecap="round" />
      <path d="M118 84 L160 64 L170 86 Z" fill="#b04a2e" />
      <circle cx="150" cy="78" r="5" fill="#fff4c9" />
      {/* books */}
      <motion.g {...float(reduce, 0, 3)}>
        <rect x="96" y="150" width="92" height="16" rx="3" fill="#2f5d50" />
        <rect x="104" y="134" width="80" height="16" rx="3" fill="#b04a2e" />
        <rect x="100" y="118" width="86" height="16" rx="3" fill="#f3e2c4" stroke="#1d2320" strokeOpacity=".2" />
        <path d="M104 126 H178" stroke="#1d2320" strokeOpacity=".25" />
      </motion.g>
      {/* pencil */}
      <motion.g {...float(reduce, 1.2, 5)}>
        <g transform="rotate(-24 70 110)">
          <rect x="30" y="104" width="70" height="12" rx="2" fill="#f2b541" />
          <path d="M100 104 L114 110 L100 116 Z" fill="#f3e2c4" /><path d="M110 108 L114 110 L110 112Z" fill="#1d2320" />
          <rect x="24" y="104" width="8" height="12" rx="2" fill="#e07b6f" />
        </g>
      </motion.g>
      {/* a small sun of calm */}
      <motion.g {...float(reduce, 0.6, 4)}>
        <circle cx="62" cy="62" r="12" fill="#f9b52e" />
        {Array.from({ length: 8 }, (_, k) => <path key={k} transform={`rotate(${k * 45} 62 62)`} d="M60.8 44 L62 38 L63.2 44Z" fill="#f8a92c" />)}
      </motion.g>
      <rect x="40" y="176" width="170" height="6" rx="3" fill="#1d2320" opacity=".8" />
    </g>
  )
}

function Ramadan({ reduce }: { reduce: boolean }) {
  return (
    <g>
      <circle cx="120" cy="120" r="104" fill="#2c3f63" />
      {[[52, 58], [184, 48], [196, 120], [40, 140], [150, 30], [88, 36], [170, 190]].map(([x, y], k) => (
        <motion.path key={k} d={`M${x} ${y - 5} L${x + 1.4} ${y - 1.4} L${x + 5} ${y} L${x + 1.4} ${y + 1.4} L${x} ${y + 5} L${x - 1.4} ${y + 1.4} L${x - 5} ${y} L${x - 1.4} ${y - 1.4}Z`}
          fill="#f7e7b6" animate={reduce ? undefined : { opacity: [0.3, 1, 0.3] }} transition={{ duration: 3 + k * 0.4, repeat: Infinity, delay: k * 0.5 }} />
      ))}
      {/* crescent */}
      <motion.g {...float(reduce, 0, 4)}>
        <path d="M112 50 A 46 46 0 1 0 112 142 A 36 36 0 1 1 112 50 Z" fill="#f4e3b4" transform="translate(-14 4)" />
      </motion.g>
      {/* a hanging lantern that sways */}
      <motion.g style={{ originX: '160px', originY: '40px' }} animate={reduce ? undefined : { rotate: [-5, 5, -5] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}>
        <path d="M160 40 V 96" stroke="#d9b867" strokeWidth="2" />
        <circle cx="160" cy="142" r="34" fill="#f7c27a" opacity=".22" />
        <path d="M148 98 H172 L178 110 H142 Z" fill="#d9a441" />
        <path d="M142 110 H178 L174 160 H146 Z" fill="#f2b541" />
        <path d="M150 112 V158 M160 112 V158 M170 112 V158" stroke="#b57d22" strokeWidth="2" />
        <motion.rect x="152" y="122" width="16" height="26" rx="6" fill="#fff2c0" animate={reduce ? undefined : { opacity: [0.7, 1, 0.7] }} transition={{ duration: 2.4, repeat: Infinity }} />
        <path d="M146 160 H174 L168 170 H152 Z" fill="#d9a441" />
      </motion.g>
      <path d="M30 196 Q 120 176 210 196 L210 214 Q120 230 30 214Z" fill="#1d2b45" />
      <path d="M70 196 V170 Q80 156 90 170 V196 M150 196 V176 Q158 166 166 176 V196" fill="#24365a" />
    </g>
  )
}

function Results({ reduce }: { reduce: boolean }) {
  return (
    <g>
      <circle cx="120" cy="120" r="104" fill="#3f7563" />
      {/* rising sun */}
      <motion.g animate={reduce ? undefined : { y: [6, -2, 6] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}>
        <circle cx="120" cy="112" r="44" fill="#f9b52e" opacity=".25" />
        <circle cx="120" cy="112" r="28" fill="#f9b52e" />
      </motion.g>
      <path d="M20 128 Q 70 108 120 122 T 220 118 V 230 H20 Z" fill="#2f5d50" />
      {/* the path ahead */}
      <path d="M96 230 C 104 196 132 182 124 156 C 120 142 126 132 132 126" stroke="#f3e2c4" strokeWidth="14" fill="none" strokeLinecap="round" opacity=".9" />
      <path d="M96 230 C 104 196 132 182 124 156 C 120 142 126 132 132 126" stroke="#2f5d50" strokeWidth="2" strokeDasharray="6 8" fill="none" />
      {/* an opened envelope */}
      <motion.g {...float(reduce, 0.4, 6)}>
        <g transform="translate(150 150) rotate(-8)">
          <rect x="0" y="12" width="58" height="38" rx="4" fill="#fbf6ee" />
          <path d="M6 14 H52 V44 H6Z" fill="#fff" />
          <path d="M12 22 H44 M12 30 H38" stroke="#2f5d50" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M0 12 L29 -8 L58 12" fill="#e7dccb" />
        </g>
      </motion.g>
      <motion.g {...float(reduce, 1, 4)}><path d="M44 70 q 6 -6 12 0 q 6 -6 12 0" stroke="#eef5ef" strokeWidth="2" fill="none" strokeLinecap="round" /></motion.g>
    </g>
  )
}
