import { motion } from '../utils/loop'
import { useTurns } from '../utils/motion'
import { Sitter } from '../components/LandFoot'

/* What each questionnaire asks about. Low mood: rain over someone, and the sun that is still behind it.
   Worry: a small boat on choppy water that keeps rocking and stays up. */
const loop = (d: number, delay = 0) => ({ duration: d, repeat: Infinity, ease: 'easeInOut' as const, delay })

export function CheckArt({ id }: { id: 'mood' | 'worry' }) {
  const [ref, live, turn] = useTurns<HTMLDivElement>()
  const sky = id === 'mood' ? ['#4f6b86', '#e6c9a8'] : ['#2f4a63', '#a9c4cf']
  return (
    <div ref={ref} aria-hidden="true" dir="ltr" className="h-full w-full">
      <svg key={turn} viewBox="0 0 240 280" preserveAspectRatio="xMidYMax slice" className="block h-full w-full">
        <defs><linearGradient id={`ck-${id}`} x1="0" x2="0" y1="0" y2="1"><stop offset=".08" stopColor={sky[0]} /><stop offset=".75" stopColor={sky[1]} /></linearGradient></defs>
        <rect width="240" height="280" fill={`url(#ck-${id})`} />
        {id === 'mood' ? (
          <>
            <circle cx="160" cy="92" r="52" fill="#fbe0b4" opacity=".25" /><circle cx="160" cy="92" r="33" fill="#f7c873" />
            <path d="M0 196C44 172 92 184 136 186S208 168 240 178V280H0Z" fill="#6f8f86" /><path d="M0 232C60 214 140 236 240 222V280H0Z" fill="#355747" />
            <g stroke="#dfeaf2" strokeWidth="4.500" strokeLinecap="round">{[78, 102, 126, 150].map((x, k) => <motion.path key={x} d={`M${x} 150l-5 16`} animate={live ? { y: [0, 38], opacity: [0, 1, 0] } : { y: 14 + (k % 2) * 12 }} transition={live ? { duration: 2.4, repeat: Infinity, delay: k * 0.55, ease: 'linear' } : { duration: 0 }} />)}</g>
            <Sitter x={114} y={250} s={1.35} shirt="#e8955a" seat="#22392f" />
            <motion.g animate={live ? { x: [0, -16, 0] } : {}} transition={loop(12)}><path d="M58 144C36 142 34 112 58 110C60 84 98 78 110 98C132 88 152 104 146 122C166 124 164 146 148 146Z" fill="#f3ecdf" /><path d="M58 144C46 143 40 134 42 124C54 136 120 138 162 130C162 140 156 146 148 146Z" fill="#c9d3d8" /></motion.g>
          </>
        ) : (
          <>
            <circle cx="72" cy="86" r="38" fill="#f4ecd6" opacity=".18" /><circle cx="72" cy="86" r="20" fill="#f4ecd6" />
            <motion.path d="M-40 176q20 -18 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0V280H-40Z" fill="#6d94a8" animate={live ? { x: [0, 40] } : {}} transition={{ duration: 7, repeat: Infinity, ease: 'linear' }} />
            <motion.g style={{ transformBox: 'view-box', transformOrigin: '124px 214px' }} animate={live ? { rotate: [-7, 7, -7], y: [3, -4, 3] } : {}} transition={loop(4.4)}>
              <path d="M124 196V96" stroke="#5a3322" strokeWidth="6" strokeLinecap="round" /><path d="M130 100C162 122 172 152 170 182H130Z" fill="#fff3e2" /><path d="M118 118C98 136 90 158 88 182H118Z" fill="#e8955a" /><path d="M124 96l22 -9l-22 -8z" fill="#b04a2e" />
              <path d="M68 196H184C178 220 162 230 126 230S76 220 68 196Z" fill="#b04a2e" /><path d="M68 196H184L181 207H72Z" fill="#d98a5c" />
            </motion.g>
            <motion.path d="M-80 222q24 -20 48 0t48 0t48 0t48 0t48 0t48 0t48 0V280H-80Z" fill="#3f6680" animate={live ? { x: [0, 48] } : {}} transition={{ duration: 6, repeat: Infinity, ease: 'linear' }} />
            <path d="M-20 250q26 -16 52 0t52 0t52 0t52 0t52 0V280H-20Z" fill="#24394a" />
          </>
        )}
      </svg>
    </div>
  )
}
