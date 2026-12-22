import { motion } from '../utils/loop'
import { useTurns } from '../utils/motion'

const loop = (d: number) => ({ duration: d, repeat: Infinity, ease: 'easeInOut' as const })

/** Small living illustrations, one per room. Each moves slowly and differently. */
type Kind = 'understand' | 'loop' | 'toolkit' | 'lifestyle' | 'community'
export function RoomArt({ kind }: { kind: Kind }) {
  // the drawings only move while you can see them
  const [ref, live, turn] = useTurns<HTMLDivElement>()
  return <div ref={ref} className="h-full w-full"><Art key={turn} kind={kind} r={!live} /></div>
}

function Art({ kind, r }: { kind: Kind; r: boolean }) {
  const c = 'var(--on-room)'
  if (kind === 'understand') return (
    <svg viewBox="0 0 200 200" className="h-full w-full">
      {[[80, 90], [120, 90], [100, 125]].map(([x, y], i) => (
        <motion.circle key={i} cx={x} cy={y} r="46" fill={c} fillOpacity=".14" stroke={c} strokeOpacity=".7"
          animate={r ? {} : { cx: [x, x + (i - 1) * 8, x], cy: [y, y + (i === 2 ? 8 : -6), y] }} transition={loop(7 + i)} />
      ))}
      <motion.circle cx="100" cy="102" r="5" fill={c} animate={r ? {} : { scale: [1, 1.6, 1] }} transition={loop(4)} />
    </svg>
  )
  if (kind === 'loop') return (
    <motion.div className="h-full w-full" animate={r ? {} : { rotate: 360 }} transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}>
      <svg viewBox="0 0 200 200" className="h-full w-full">
        <circle cx="100" cy="100" r="62" fill="none" stroke={c} strokeOpacity=".35" strokeDasharray="3 7" />
        {[0, 120, 240].map((a, i) => {
          const x = 100 + 62 * Math.cos((a * Math.PI) / 180), y = 100 + 62 * Math.sin((a * Math.PI) / 180)
          return <circle key={i} cx={x} cy={y} r={i === 0 ? 13 : 10} fill={c} fillOpacity={0.9 - i * 0.25} />
        })}
        <path d="M100 82 v36 M82 100 h36" stroke={c} strokeOpacity=".5" strokeLinecap="round" />
      </svg>
    </motion.div>
  )
  if (kind === 'toolkit') return (
    <svg viewBox="0 0 200 200" className="h-full w-full">
      {[0, 1, 2, 3].map((i) => (
        <motion.circle key={i} cx="100" cy="100" r="20" fill="none" stroke={c}
          animate={r ? { r: 30 + i * 18, opacity: 0.5 } : { r: [16, 92], opacity: [0.8, 0] }}
          transition={r ? { duration: 0 } : { duration: 6, repeat: Infinity, delay: i * 1.5, ease: 'easeOut' }} />
      ))}
      <circle cx="100" cy="100" r="12" fill={c} />
    </svg>
  )
  if (kind === 'lifestyle') return (
    <svg viewBox="0 0 200 200" className="h-full w-full">
      <path id="arc" d="M30 140 A 72 72 0 0 1 170 140" fill="none" stroke={c} strokeOpacity=".4" strokeDasharray="2 6" />
      <path d="M20 140 H180" stroke={c} strokeOpacity=".7" />
      {[0, 1, 2].map((i) => <path key={i} d={`M${50 + i * 12} ${154 + i * 8} H${150 - i * 12}`} stroke={c} strokeOpacity={0.5 - i * 0.12} />)}
      <motion.circle r="13" fill={c} style={{ offsetPath: "path('M30 140 A 72 72 0 0 1 170 140')" } as React.CSSProperties}
        animate={r ? { offsetDistance: '50%' } : { offsetDistance: ['0%', '100%'] }} transition={r ? { duration: 0 } : { duration: 10, repeat: Infinity, ease: 'easeInOut', repeatType: 'mirror' }} />
    </svg>
  )
  const pts = [[40, 60], [90, 40], [150, 70], [120, 120], [60, 140], [160, 150], [100, 90]]
  const edges = [[0, 1], [1, 6], [6, 2], [6, 3], [3, 5], [3, 4], [4, 0]]
  return (
    <svg viewBox="0 0 200 200" className="h-full w-full">
      {edges.map(([a, b], i) => (
        <motion.line key={i} x1={pts[a][0]} y1={pts[a][1]} x2={pts[b][0]} y2={pts[b][1]} stroke={c} strokeOpacity=".5"
          initial={{ pathLength: r ? 1 : 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ delay: 0.3 + i * 0.15, duration: 0.9 }} />
      ))}
      {pts.map(([x, y], i) => (
        <motion.circle key={i} cx={x} cy={y} r={i === 6 ? 8 : 5} fill={c}
          animate={r ? {} : { opacity: [0.5, 1, 0.5] }} transition={loop(3 + (i % 3))} />
      ))}
    </svg>
  )
}
