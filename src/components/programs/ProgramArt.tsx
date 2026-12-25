/* The place each program happens in, painted like every other window on Serene and moving slowly.
   Exam calm: a desk by the window with the lamp on. Ramadan: the crescent over the mosque and a swaying lantern.
   Results week: a road going up to a rising sun, and the envelope already open. */
import { useReducedMotion } from 'motion/react'
import { motion } from '../../utils/loop'
import type { ProgramId } from '../../data/programs'

const SKY: Record<ProgramId, [string, string]> = { exams: ['#cf7f55', '#fbe0b2'], ramadan: ['#16213d', '#6a76a6'], results: ['#5f9a86', '#fbe3b0'] }

export function ProgramArt({ id, className = '' }: { id: ProgramId; className?: string }) {
  const reduce = !!useReducedMotion(), [top, foot] = SKY[id]
  return (
    <svg viewBox="0 0 240 280" preserveAspectRatio="xMidYMax slice" className={`block ${className}`} aria-hidden="true">
      <defs><linearGradient id={`pg-${id}`} x1="0" x2="0" y1="0" y2="1"><stop offset=".05" stopColor={top} /><stop offset=".74" stopColor={foot} /></linearGradient></defs>
      <rect width="240" height="280" fill={`url(#pg-${id})`} />
      {id === 'exams' ? <Exams reduce={reduce} /> : id === 'ramadan' ? <Ramadan reduce={reduce} /> : <Results reduce={reduce} />}
    </svg>
  )
}

const float = (reduce: boolean, d = 0, amp = 6) => (reduce ? {} : { animate: { y: [0, -amp, 0] }, transition: { duration: 6, repeat: Infinity, ease: 'easeInOut' as const, delay: d } })

function Exams({ reduce }: { reduce: boolean }) {
  return (
    <g>
      {/* outside: a small sun of calm over the hills */}
      <motion.g {...float(reduce, 0.6, 4)}>
        <circle cx="72" cy="104" r="34" fill="#fff0c9" opacity=".35" /><circle cx="72" cy="104" r="19" fill="#f9b52e" />
        {Array.from({ length: 8 }, (_, k) => <path key={k} transform={`rotate(${k * 45} 72 104)`} d="M70 80 L72 71 L74 80Z" fill="#f8a92c" />)}
      </motion.g>
      <path d="M0 176C40 146 84 160 124 166S206 146 240 158V280H0Z" fill="#c98b6b" /><path d="M0 200C50 184 100 198 150 192S214 182 240 188V280H0Z" fill="#9d5f43" />
      {/* the lamp's light */}
      <motion.path d="M158 116 L84 226 L226 226 Z" fill="#fff4c9" animate={reduce ? { opacity: 0.4 } : { opacity: [0.3, 0.55, 0.3] }} transition={{ duration: 5, repeat: Infinity }} />
      <path d="M0 226H240V280H0Z" fill="#5a3322" /><path d="M0 226H240V234H0Z" fill="#7f4a34" />
      <path d="M40 226 Q40 216 52 216 H72 Q84 216 84 226Z M62 216 L104 152 L142 106" fill="none" stroke="#2a1f1c" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" /><circle cx="104" cy="152" r="6" fill="#2a1f1c" />
      <path d="M124 108 L166 84 L182 112 Z" fill="#b04a2e" stroke="#b04a2e" strokeWidth="6" strokeLinejoin="round" /><circle cx="158" cy="110" r="7" fill="#fff4c9" />
      <motion.g {...float(reduce, 0, 3)}>
        <rect x="112" y="206" width="106" height="20" rx="4" fill="#2f5d50" /><rect x="120" y="186" width="92" height="20" rx="4" fill="#d49a4a" /><rect x="116" y="166" width="98" height="20" rx="4" fill="#f3e2c4" />
        <path d="M124 176H204M128 196H146M122 216H142" stroke="#1d2320" strokeOpacity=".28" strokeWidth="2.4" strokeLinecap="round" />
      </motion.g>
      <motion.g {...float(reduce, 1.2, 4)}>
        <g transform="translate(20 252) rotate(-8)"><rect width="74" height="12" rx="2" fill="#f2b541" /><path d="M74 0 L90 6 L74 12 Z" fill="#f3e2c4" /><path d="M85 4 L90 6 L85 8Z" fill="#1d2320" /><rect x="-8" width="9" height="12" rx="2" fill="#e8955a" /></g>
      </motion.g>
    </g>
  )
}

function Ramadan({ reduce }: { reduce: boolean }) {
  return (
    <g>
      {[[34, 92], [206, 96], [214, 150], [30, 150], [120, 36], [84, 54], [146, 176]].map(([x, y], k) => (
        <motion.path key={k} d={`M${x} ${y - 5} L${x + 1.4} ${y - 1.4} L${x + 5} ${y} L${x + 1.4} ${y + 1.4} L${x} ${y + 5} L${x - 1.4} ${y + 1.4} L${x - 5} ${y} L${x - 1.4} ${y - 1.4}Z`}
          fill="#f7e7b6" animate={reduce ? undefined : { opacity: [0.3, 1, 0.3] }} transition={{ duration: 3 + k * 0.4, repeat: Infinity, delay: k * 0.5 }} />
      ))}
      <motion.g {...float(reduce, 0, 4)}><circle cx="88" cy="122" r="56" fill="#f4e3b4" opacity=".1" /><path d="M96 84 A 40 40 0 1 0 118 152 A 32 32 0 1 1 96 84 Z" fill="#f4e3b4" /></motion.g>
      {/* the mosque on the far hill, its windows lit */}
      <path d="M0 214C44 196 92 208 136 204S206 192 240 200V280H0Z" fill="#2c3a62" />
      <path d="M58 226V200C58 180 76 176 84 164C92 176 110 180 110 200V226Z M42 226V176H50V226Z M118 226V176H126V226Z M40 178L46 160L52 178Z M116 178L122 160L128 178Z" fill="#1d2b4c" />
      <path d="M78 226V208a6 7 0 0 1 12 0V226Z" fill="#f7c873" /><path d="M64 218V208a3.500 4 0 0 1 7 0V218ZM97 218V208a3.500 4 0 0 1 7 0V218Z" fill="#f7c873" opacity=".8" />
      <path d="M0 236C60 220 130 240 240 226V280H0Z" fill="#101a33" />
      {/* a hanging lantern that sways */}
      <motion.g style={{ originX: '176px', originY: '0px' }} animate={reduce ? undefined : { rotate: [-5, 5, -5] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}>
        <path d="M176 0 V 94" stroke="#d9b867" strokeWidth="2.4" /><circle cx="176" cy="146" r="46" fill="#f7c27a" opacity=".2" />
        <path d="M162 98 H190 L199 113 H153 Z" fill="#d9a441" /><path d="M153 113 H199 L193 176 H159 Z" fill="#f2b541" />
        <motion.rect x="166" y="126" width="20" height="34" rx="9" fill="#fff2c0" animate={reduce ? undefined : { opacity: [0.7, 1, 0.7] }} transition={{ duration: 2.4, repeat: Infinity }} />
        <path d="M163 116 V174 M189 116 V174" stroke="#b57d22" strokeWidth="2.4" /><path d="M159 176 H193 L185 188 H167 Z" fill="#d9a441" />
      </motion.g>
    </g>
  )
}

function Results({ reduce }: { reduce: boolean }) {
  return (
    <g>
      <motion.g animate={reduce ? undefined : { y: [8, -3, 8] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}>
        <circle cx="132" cy="126" r="62" fill="#f9b52e" opacity=".18" /><circle cx="132" cy="126" r="46" fill="#f9b52e" opacity=".28" /><circle cx="132" cy="126" r="30" fill="#f9b52e" />
      </motion.g>
      <motion.g {...float(reduce, 1, 4)}><path d="M54 92 q 8 -8 15 0 q 8 -8 15 0 M88 72 q 6 -6 11 0 q 6 -6 11 0" stroke="#fff6e4" strokeWidth="3" fill="none" strokeLinecap="round" /></motion.g>
      <path d="M0 150C40 126 84 138 126 144S208 128 240 138V280H0Z" fill="#6f9f86" /><path d="M0 178C50 158 104 176 156 168S214 156 240 162V280H0Z" fill="#4e7565" /><path d="M0 216C60 198 130 222 240 204V280H0Z" fill="#2f5d50" />
      {/* the road ahead: wide here, narrow by the time it reaches the light */}
      <path d="M28 280C54 246 128 236 116 208C108 190 124 176 136 150L142 150C134 178 126 190 140 208C160 240 120 254 98 280Z" fill="#f3e2c4" />
      <path d="M64 276C86 248 138 240 128 208C122 192 130 180 138 156" stroke="#c98b6b" strokeWidth="2.600" strokeDasharray="7 8" strokeLinecap="round" fill="none" />
      <motion.g {...float(reduce, 0.4, 6)}>
        <g transform="translate(152 206) rotate(-7)">
          <path d="M0 14 L36 -14 L72 14 V58 H0Z" fill="#d9c9ae" /><rect x="8" y="-16" width="56" height="54" rx="3" fill="#fff" /><path d="M17 -4 H50 M17 6 H55 M17 16 H42" stroke="#2f5d50" strokeWidth="3.200" strokeLinecap="round" />
          <path d="M0 14 L36 40 L72 14 V54 a4 4 0 0 1 -4 4 H4 a4 4 0 0 1 -4 -4Z" fill="#fbf6ee" /><path d="M2 57 L28 34 M70 57 L44 34" stroke="#e0d2b8" strokeWidth="2" />
        </g>
      </motion.g>
    </g>
  )
}
