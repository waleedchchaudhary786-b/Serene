import { motion } from 'motion/react'
import { EXHALE } from '../../utils/motion'

/* Someone sitting at the mouth of a stone passage. At first there is one small light far off; every thing you choose moves
   the walls back and puts something of its own into the valley outside: a friend, a dawn, a tree, a lit house, a lamp, birds. */
const ARCH = 'M-1600 -1600 H2000 V2000 H-1600Z M100 300 V184 C100 128 152 108 200 66 C248 108 300 128 300 184 V300Z'
const WALLS: [string, number, number][] = [['#41584f', 0.17, 1.5], ['#31473f', 0.31, 1.95], ['#243730', 0.5, 2.5], ['#1a2a26', 0.76, 3.1], ['#121e1b', 1.12, 3.9]]
const slow = { duration: 1.4, ease: EXHALE }
const there = (yes: boolean, dy = 10) => ({ initial: false as const, animate: { opacity: yes ? 1 : 0, y: yes ? 0 : dy }, transition: { duration: 1.1, delay: yes ? 0.35 : 0, ease: EXHALE } })

/** Someone seen from behind, sitting on a cushion. */
const Sitter = ({ x, y, shirt, seat, hair = '#2a1f1c' }: { x: number; y: number; shirt: string; seat: string; hair?: string }) => (
  <g transform={`translate(${x} ${y}) scale(.92)`}>
    <path d="M-36 2C-38 -12 -18 -17 0 -15C18 -17 38 -12 36 2Z" fill={seat} /><path d="M-25 -3C-30 -30 -21 -47 0 -47C21 -47 30 -30 25 -3Q0 4 -25 -3Z" fill={shirt} />
    <path d="M0 -54V-46" stroke="#a86c4c" strokeWidth="11" strokeLinecap="round" /><circle cx="-14.5" cy="-60" r="3.4" fill="#b97a58" /><circle cx="14.5" cy="-60" r="3.4" fill="#b97a58" /><circle cy="-63" r="15" fill={hair} />
  </g>
)

export function TunnelScene({ on }: { on: boolean[] }) {
  const n = on.filter(Boolean).length, open = n / on.length
  return (
    <svg viewBox="0 0 400 400" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <motion.rect width="400" height="400" initial={false} animate={{ fill: on[1] ? '#efc39a' : open > 0.4 ? '#c98a6b' : '#8d6a62' }} transition={slow} />
      <motion.g initial={false} animate={{ y: on[1] ? 0 : 62 }} transition={{ duration: 2, ease: EXHALE }}><circle cx="236" cy="172" r="64" fill="#f7cf95" opacity=".3" /><circle cx="236" cy="172" r="38" fill="#f9dcae" /></motion.g>
      <motion.g {...there(on[5], 0)} fill="none" stroke="#5a3a34" strokeWidth="2.6" strokeLinecap="round"><path d="M120 120q8 -8 14 0q6 -8 14 0M150 98q6 -6 11 0q5 -6 11 0M98 92q5 -5 9 0q4 -5 9 0" /></motion.g>
      <path d="M-20 236 C60 190 130 214 200 222 S330 186 420 214 V320 H-20Z" fill="#7d9a86" /><path d="M-20 262 C70 232 150 252 230 250 S350 230 420 244 V320 H-20Z" fill="#4e7565" />
      {/* a tree */}
      <motion.g {...there(on[2])}><path d="M112 262V226" stroke="#5a3a28" strokeWidth="5" strokeLinecap="round" /><circle cx="112" cy="208" r="21" fill="#2f5d50" /><circle cx="99" cy="220" r="13" fill="#3a6f5f" /><circle cx="125" cy="219" r="12" fill="#28503f" /></motion.g>
      {/* a house with someone home */}
      <motion.g {...there(on[3])}><path d="M262 258V228L284 210L306 228V258Z" fill="#f3e2c4" /><path d="M256 232L284 207L312 232Z" fill="#b04a2e" /><rect x="279" y="236" width="10" height="12" rx="1.5" fill="#f0a94a" /></motion.g>
      <path d="M-20 286 C80 268 140 280 210 276 S340 266 420 274 V420 H-20Z" fill="#2f5d50" /><path d="M196 268 C210 280 176 288 186 300 H222 C212 288 230 280 202 268Z" fill="#e9c79a" opacity=".85" />
      {/* a lamp beside the path */}
      <motion.g {...there(on[4])}><circle cx="160" cy="250" r="22" fill="#f7cf95" opacity=".28" /><path d="M160 292V262" stroke="#1f3a33" strokeWidth="3.4" strokeLinecap="round" /><path d="M153 262h14l-2 -17h-10z" fill="#f7cf95" /><path d="M151 245h18l-9 -8z" fill="#1f3a33" /></motion.g>
      {WALLS.map(([fill, shut, wide], i) => (
        <motion.path key={i} d={ARCH} fillRule="evenodd" fill={fill} stroke="#f3ecdf" strokeOpacity=".13" strokeWidth="1.5" initial={false} animate={{ scale: shut + (wide - shut) * open }} transition={{ ...slow, delay: (4 - i) * 0.05 }} style={{ transformBox: 'view-box', transformOrigin: '200px 300px' }} />
      ))}
      <path d="M-10 300 H410 V410 H-10Z" fill="#101a18" />
      <motion.path d="M176 300 H224 L300 400 H100Z" fill="#f7cf95" initial={false} animate={{ opacity: 0.08 + open * 0.2, scaleX: 0.5 + open * 1.6 }} transition={slow} style={{ transformBox: 'view-box', transformOrigin: '200px 300px' }} />
      <motion.g initial={false} animate={{ x: on[0] ? -34 : 0 }} transition={slow}><Sitter x={200} y={326} shirt="#f3ecdf" seat="#4e7565" /></motion.g>
      <motion.g initial={false} animate={{ x: on[0] ? 0 : 60, opacity: on[0] ? 1 : 0 }} transition={slow}><Sitter x={238} y={326} shirt="#f2b47e" seat="#8a4a34" /></motion.g>
    </svg>
  )
}
