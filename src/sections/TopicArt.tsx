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
      <path d="M10 130 h140" opacity=".5" />
      <path d="M22 130 C22 104 34 93 56 93 C78 93 90 104 90 130 Z" fill={C} fillOpacity=".22" />
      <path d="M38 130 V115 M74 130 V115" strokeWidth="2.4" opacity=".75" />
      <motion.g animate={l ? { rotate: [0, 6, 0] } : {}} transition={loop(7)} style={{ transformBox: 'view-box' as const, transformOrigin: '56px 86px' }}>
        <circle cx="56" cy="66" r="19" fill={C} fillOpacity=".12" />
        <path d="M52 68 q3.5 3 7 0 M64 68 q3 3 6 0 M59 77 q3 -1.6 6 0" strokeWidth="2.4" />
      </motion.g>
      <circle cx="80" cy="47" r="2.2" fill={C} stroke="none" opacity=".7" />
      <circle cx="89" cy="39" r="3.2" fill={C} stroke="none" opacity=".85" />
      <motion.path
        d="M100 32 C98 12 128 8 130 24 C132 40 106 42 108 28 C110 14 144 14 143 31 C142 46 116 48 112 38 C109 28 130 22 135 33"
        strokeWidth="2.6"
        animate={l ? { pathLength: [0.4, 1, 0.4] } : { pathLength: 1 }}
        transition={loop(9)}
      />
      {[
        [114, 0],
        [128, 1.2],
      ].map(([t, n]) => (
        <motion.path
          key={t}
          d={`M${t} 90 q-6 -6 0 -12 t0 -12`}
          stroke="var(--glow)"
          strokeWidth="2.6"
          animate={l ? { opacity: [0.2, 0.95, 0.2], y: [2, -3, 2] } : { opacity: 0.7 }}
          transition={loop(4.6, n)}
        />
      ))}
      <path d="M106 106 q3 -10 15 -10 t15 10 z" fill="var(--glow)" fillOpacity=".75" stroke="none" />
      <path d="M99 106 h44 q-1 22 -16 22 h-12 q-15 0 -16 -22 z" fill={C} fillOpacity=".25" />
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
  // a cage with its door open, and the bird that was in it on its way to the sun
  habit: (l) => (
    <g className="hb" data-on={l ? '' : undefined}>
      <g className="hb-sun" fill={C} stroke="none"><circle className="hb-halo" cx="126" cy="50" r="35" fillOpacity=".09" /><circle cx="126" cy="50" r="25" fillOpacity=".2" /></g>
      <path d="M2 17 C26 7 58 12 98 5" />
      <path d="M26 11 q3 -10 13 -11 q-1 10 -13 11 z M84 8 q8 2 10 11 q-10 -1 -10 -11 z M14 13 q-1 9 6 14 q4 -9 -6 -14 z" fill={C} fillOpacity=".3" strokeWidth="2" />
      <g className="hb-cage">
        <path d="M62 10 V36" strokeWidth="2" /><circle cx="62" cy="42" r="6" strokeWidth="2.4" />
        <path d="M32 124 V78 A30 30 0 0 1 92 78 V124 Z" fill={C} fillOpacity=".08" />
        <path d="M62 48 V124 M62 48 C50 52 47 64 47 78 V124 M62 48 C74 52 77 64 77 78 V84 M32 84 H92" strokeWidth="2" opacity=".75" />
        <rect x="26" y="124" width="72" height="9" rx="4.5" fill={C} fillOpacity=".28" />
        <path className="hb-door" d="M92 84 H118 V124 H92 M105 84 V124 M92 104 H118" strokeWidth="2.2" />
      </g>
      {[[105.5, 99], [110, 90], [113.6, 81], [117, 72]].map(([x, y], k) => <circle key={x} className="hb-dot" cx={x} cy={y} r="1.5" fill={C} stroke="none" style={{ '--k': k } as React.CSSProperties} />)}
      {[[92, 30, 1], [106, 17, 0.72]].map(([x, y, s], k) => <g key={x} transform={`translate(${x} ${y}) scale(${s})`}><g className="hb-far" style={{ '--k': k } as React.CSSProperties}><path className="hb-farwing" d="M-9 -3 Q-4 -7 0 0 Q4 -7 9 -3" strokeWidth="2.4" /></g></g>)}
      <g className="hb-fly"><g className="hb-soar" fill="var(--glow)" stroke="none">
        <path className="hb-wing" d="M6 -4 C8 -13 4 -20 -3 -23 C-5 -15 -3 -7 0 -1 Z" opacity=".6" />
        <path d="M-15 7 L-9 0 C-5 -5 0 -7 5 -7 C7 -11 13 -11 14 -6 L18 -4.4 L14 -3 C13 4 5 8 -3 6 Z" /><circle cx="10.4" cy="-6.2" r="1.1" fill="var(--g)" />
        <path className="hb-wing" d="M4 -2 C1 -13 -8 -19 -17 -19 C-14 -11 -9 -3 -4 1 Z" />
      </g></g>
    </g>
  ),
  // a pan of milk coming up to the boil over a flame, then settling
  anger: (l) => (
    <>
      <path d="M36 72 h84 l-7 44 q-1 6 -8 6 h-54 q-7 0 -8 -6 z" fill={C} fillOpacity=".2" /><path d="M120 82 q26 -4 24 10" />
      <motion.path d="M40 72 q4 -18 18 -14 q6 -14 22 -8 q16 -8 22 8 q14 -2 16 14 z" fill={C} fillOpacity=".55" stroke="none" animate={l ? { scaleY: [0.25, 0.35, 1.15, 0.25], opacity: [0.7, 0.9, 1, 0.7] } : { scaleY: 0.6 }} transition={loop(7)} style={{ transformBox: 'fill-box' as const, transformOrigin: '50% 100%' }} />
      {[54, 78, 102].map((x, k) => <motion.path key={x} d={`M${x} 148 q-9 -8 0 -20 q9 12 0 20 z`} fill="var(--glow)" stroke="none" animate={l ? { scaleY: [0.7, 1.15, 0.7] } : {}} transition={loop(1.6, k * 0.3)} style={{ transformBox: 'fill-box' as const, transformOrigin: '50% 100%' }} />)}
      <path d="M22 150 h116" opacity=".5" />
    </>
  ),
  // one still house, and a second, wavering outline of it that slowly comes back into line
  real: (l) => (
    <>
      <path d="M22 130 h116" opacity=".5" /><path d="M52 130 V78 L80 52 L108 78 V130 Z" fill={C} fillOpacity=".2" /><rect x="71" y="96" width="18" height="34" rx="9" fill="var(--glow)" stroke="none" />
      <motion.path d="M52 130 V78 L80 52 L108 78 V130 Z" strokeDasharray="3 8" animate={l ? { x: [0, 13, -11, 0], rotate: [0, 5, -4, 0], opacity: [0.2, 0.85, 0.85, 0.2] } : { opacity: 0.4 }} transition={loop(11)} style={mid} />
      {[[26, 58], [132, 46], [120, 26], [40, 32]].map(([x, y], k) => <motion.circle key={k} cx={x} cy={y} r="3" fill={C} stroke="none" animate={l ? { opacity: [0.2, 0.9, 0.2] } : { opacity: 0.6 }} transition={loop(4.4, k * 0.7)} />)}
    </>
  ),
  // two hands of different ages holding one small lamp
  carer: (l) => (
    <>
      <motion.circle cx="80" cy="62" r="34" fill="var(--glow)" stroke="none" animate={l ? { opacity: [0.14, 0.34, 0.14], scale: [0.88, 1.1, 0.88] } : { opacity: 0.22 }} transition={loop(5)} style={mid} />
      <path d="M58 84 q22 14 44 0 q-3 14 -22 14 t-22 -14 z" fill={C} fillOpacity=".35" />
      <motion.path d="M80 82 q-12 -10 0 -28 q12 18 0 28 z" fill="var(--glow)" stroke="none" animate={l ? { scaleY: [1, 1.14, 0.96, 1] } : {}} transition={loop(2.6)} style={{ transformBox: 'fill-box' as const, transformOrigin: '50% 100%' }} />
      <path d="M14 118 q20 -2 30 -14 q8 -9 18 -6 q8 3 2 10 l-8 9 q18 6 32 -2" /><path d="M146 118 q-20 -2 -30 -14 q-8 -9 -18 -6 q-8 3 -2 10 l8 9 q-10 5 -20 2" /><path d="M14 138 q34 8 66 -6 q32 14 66 6" opacity=".6" />
    </>
  ),
}
