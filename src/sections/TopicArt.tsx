import { motion } from '../utils/loop'
import { useTurns } from '../utils/motion'
import type { TopicId } from '../data/topics'

/* One small living drawing per guide, in the card's own ink. They rest while off screen. */
const loop = (d: number, delay = 0) => ({ duration: d, repeat: Infinity, ease: 'easeInOut' as const, delay })
const C = 'currentColor'
const mid = { transformBox: 'fill-box' as const, transformOrigin: '50% 50%' }

export function TopicArt({ id }: { id: TopicId }) {
  const [ref, live, turn] = useTurns<HTMLDivElement>()
  return <div ref={ref} aria-hidden="true" dir="ltr" className="h-full w-full"><svg key={turn} viewBox="0 0 160 160" className="h-full w-full overflow-visible" fill="none" stroke={C} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">{ART[id](live)}</svg></div>
}

const ART: Record<TopicId, (l: boolean) => React.ReactNode> = {
  // an empty chair, and a lamp that still glows beside it
  grief: (l) => (
    <>
      <path d="M44 62 v70 M44 98 h44 v34 M44 62 q-2 -22 6 -30" />
      <path d="M116 132 v-56" /><path d="M100 76 h32 l-8 -24 h-16 z" fill={C} fillOpacity=".25" />
      <motion.circle cx="116" cy="78" r="26" fill={C} stroke="none" animate={l ? { opacity: [0.1, 0.28, 0.1], scale: [0.9, 1.12, 0.9] } : { opacity: 0.18 }} transition={loop(5)} style={mid} />
      <path d="M26 132 h112" opacity=".5" />
    </>
  ),
  // ripples from one moment, growing quieter
  trauma: (l) => (
    <>
      <circle cx="80" cy="80" r="8" fill={C} stroke="none" />
      {[0, 1, 2].map((k) => <motion.circle key={k} cx="80" cy="80" r="62" animate={l ? { scale: [0.16, 1], opacity: [0.9, 0] } : { opacity: 0.3 }} transition={l ? { duration: 6, repeat: Infinity, delay: k * 2, ease: 'easeOut' } : { duration: 0 }} style={mid} />)}
      <path d="M24 132 q14 -10 28 0 t28 0 t28 0 t28 0" opacity=".6" />
    </>
  ),
  // a bead going round the same knot
  ocd: (l) => (
    <>
      <path d="M80 80 C 40 30 16 60 34 86 C 50 108 70 92 80 80 C 90 68 110 52 126 74 C 144 100 120 130 80 80 Z" opacity=".5" />
      <motion.circle r="7" fill={C} stroke="none" style={{ offsetPath: "path('M80 80 C 40 30 16 60 34 86 C 50 108 70 92 80 80 C 90 68 110 52 126 74 C 144 100 120 130 80 80 Z')" } as React.CSSProperties}
        animate={l ? { offsetDistance: ['0%', '100%'] } : { offsetDistance: '30%' }} transition={l ? { duration: 7, repeat: Infinity, ease: 'linear' } : { duration: 0 }} />
      <path d="M126 74 q18 -26 22 -44" strokeDasharray="2 7" />
    </>
  ),
  // a cradle rocking under a small moon
  baby: (l) => (
    <>
      <motion.g animate={l ? { rotate: [-5, 5, -5] } : {}} transition={loop(5)} style={{ transformBox: 'view-box' as const, transformOrigin: '80px 40px' }}>
        <path d="M38 84 h84 q-4 34 -42 34 t-42 -34 z" fill={C} fillOpacity=".2" /><path d="M44 124 q36 18 72 0" /><path d="M58 84 q6 -20 24 -18 q14 2 16 18" />
      </motion.g>
      <motion.path d="M122 26 a16 16 0 1 0 12 24 a13 13 0 0 1 -12 -24 z" fill={C} stroke="none" animate={l ? { opacity: [0.5, 1, 0.5] } : {}} transition={loop(6)} />
    </>
  ),
  // a phone, and a shield that settles over it
  online: (l) => (
    <>
      <rect x="48" y="20" width="64" height="116" rx="14" /><path d="M72 32 h16" />
      <motion.g animate={l ? { y: [-3, 3, -3] } : {}} transition={loop(5)}><path d="M80 56 l26 9 v17 q0 20 -26 31 q-26 -11 -26 -31 v-17 z" fill={C} fillOpacity=".25" /><path d="M69 84 l8 8 l15 -17" /></motion.g>
      {[[26, 52], [134, 44], [24, 104], [138, 112]].map(([x, y], k) => <motion.path key={k} d={`M${x - 5} ${y - 5} l10 10 M${x + 5} ${y - 5} l-10 10`} animate={l ? { opacity: [0.7, 0, 0.7] } : { opacity: 0.4 }} transition={loop(4, k * 0.7)} />)}
    </>
  ),
  // a mirror that shows a flower, not a body
  food: (l) => (
    <>
      <ellipse cx="80" cy="66" rx="40" ry="48" /><path d="M80 114 v24 M60 138 h40" />
      <path d="M80 98 v-26" />
      {[0, 72, 144, 216, 288].map((a, k) => <motion.ellipse key={a} cx={80 + 12 * Math.cos((a - 90) * Math.PI / 180)} cy={56 + 12 * Math.sin((a - 90) * Math.PI / 180)} rx="7" ry="7" fill={C} fillOpacity=".3" animate={l ? { scale: [0.86, 1.12, 0.86] } : {}} transition={loop(5, k * 0.25)} style={mid} />)}
      <circle cx="80" cy="56" r="4" fill={C} stroke="none" />
    </>
  ),
  // two cups of chai, side by side
  men: (l) => (
    <>
      <path d="M22 122 h116" opacity=".5" />
      {[44, 98].map((x, k) => (
        <g key={x}>
          <path d={`M${x - 16} 82 h32 l-4 38 h-24 z`} fill={C} fillOpacity=".22" /><path d={`M${x + 14.5} 90 q13 1 11 11 q-2 9 -13 8`} />
          <motion.path d={`M${x - 5} 70 q-7 -9 0 -18 t0 -18`} animate={l ? { pathLength: [0, 1, 1], opacity: [0, 0.8, 0], y: [6, 0, -8] } : { opacity: 0.4 }} transition={loop(4.6, k * 1.1)} />
          <motion.path d={`M${x + 6} 68 q-7 -8 0 -16 t0 -14`} animate={l ? { pathLength: [0, 1, 1], opacity: [0, 0.6, 0], y: [6, 0, -8] } : { opacity: 0.3 }} transition={loop(5.2, 0.8 + k)} />
        </g>
      ))}
    </>
  ),
  // two windows far apart, and one thread of light between them
  away: (l) => (
    <>
      <path d="M12 128 V86 l20 -16 l20 16 V128 Z M108 128 V74 l20 -16 l20 16 V128 Z" fill={C} fillOpacity=".16" /><path d="M4 128 h152" opacity=".5" />
      {[[25, 96], [121, 86]].map(([x, y], k) => <motion.rect key={x} x={x} y={y} width="14" height="16" rx="3" fill={C} stroke="none" animate={l ? { opacity: [0.45, 1, 0.45] } : { opacity: 0.8 }} transition={loop(4, k * 2)} />)}
      <path d="M32 66 Q80 -6 128 54" strokeDasharray="2 9" opacity=".7" />
      <motion.circle r="5" fill={C} stroke="none" style={{ offsetPath: "path('M32 66 Q80 -6 128 54')" } as React.CSSProperties} animate={l ? { offsetDistance: ['0%', '100%', '0%'] } : { offsetDistance: '50%' }} transition={l ? loop(9) : { duration: 0 }} />
    </>
  ),
  // a ring that opens, and something small flying out of it
  habit: (l) => (
    <>
      <motion.path d="M114 100 A42 42 0 1 1 104 54" strokeWidth="5" animate={l ? { rotate: [0, 10, 0] } : {}} transition={loop(8)} style={{ transformBox: 'view-box' as const, transformOrigin: '80px 82px' }} />
      {[[70, 88, 1], [96, 62, 0.8], [124, 36, 0.62]].map(([x, y, q], k) => (
        <motion.path key={k} d={`M${x - 10 * q} ${y - 4 * q} q${6 * q} ${-7 * q} ${10 * q} ${4 * q} q${4 * q} ${-11 * q} ${11 * q} ${-7 * q}`} animate={l ? { opacity: [0.15, 1, 0.15], y: [4, -4, 4] } : {}} transition={loop(4.5, k * 0.6)} />
      ))}
    </>
  ),
}
