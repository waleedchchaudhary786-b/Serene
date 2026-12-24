import { motion } from '../utils/loop'
import { useTurns } from '../utils/motion'

/* The drawing on each "one small thing for today" card. Each shows the very thing it asks for, and the same picture is
   waiting where the card leads: the breathing sun, the feelings wheel, the worry jar, the paper plane. */
export type Thing = 'breathe' | 'name' | 'walk' | 'kind' | 'wake' | 'untangle' | 'message' | 'worry' | 'five'
const loop = (d: number, delay = 0) => ({ duration: d, repeat: Infinity, ease: 'easeInOut' as const, delay })
const C = 'currentColor', mid = { transformBox: 'fill-box' as const, transformOrigin: '50% 50%' }

export function ThingArt({ id }: { id: Thing }) {
  const [ref, live, turn] = useTurns<HTMLDivElement>()
  return <div ref={ref} aria-hidden="true" dir="ltr" className="h-full w-full"><svg key={turn} viewBox="0 0 160 160" className="h-full w-full overflow-visible" fill="none" stroke={C} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">{ART[id](live)}</svg></div>
}

const ART: Record<Thing, (l: boolean) => React.ReactNode> = {
  // the breathing sun: it swells quickly and sinks slowly, while a line round it marks the longer breath out
  breathe: (l) => (
    <>
      <path d="M8 118 q18 -22 36 0" strokeWidth="5" opacity=".55" /><path d="M48 118 q52 40 104 0" strokeWidth="5" />
      <motion.g animate={l ? { scale: [0.84, 1.14, 0.84] } : {}} transition={{ duration: 10, times: [0, 0.38, 1], repeat: Infinity, ease: 'easeInOut' }} style={{ transformBox: 'view-box', transformOrigin: '80px 60px' }}>
        <circle cx="80" cy="60" r="22" fill={C} fillOpacity=".85" stroke="none" />
        {Array.from({ length: 10 }, (_, k) => <path key={k} transform={`rotate(${k * 36} 80 60)`} d="M80 30 v-9" />)}
        <path d="M71 59 q4 4 8 0 M83 59 q4 4 8 0" stroke="var(--card)" strokeWidth="2.4" />
      </motion.g>
    </>
  ),
  // a wheel of feelings: one petal at a time lights up and is named
  name: (l) => (
    <>
      {[0, 60, 120, 180, 240, 300].map((a, k) => (
        <motion.path key={a} transform={`rotate(${a} 80 80)`} d="M80 66 C58 46 62 22 80 16 C98 22 102 46 80 66Z" fill={C} initial={{ fillOpacity: 0.12 }} animate={l ? { fillOpacity: [0.12, 0.85, 0.12] } : { fillOpacity: k ? 0.15 : 0.8 }} transition={l ? { duration: 9, times: [0, 0.09, 0.2], repeat: Infinity, delay: k * 1.5, ease: 'easeInOut' } : { duration: 0 }} />
      ))}
      <circle cx="80" cy="80" r="9" fill={C} stroke="none" />
    </>
  ),
  // footprints crossing a hill
  walk: (l) => (
    <>
      <path d="M8 132 Q80 92 152 120" opacity=".5" /><circle cx="118" cy="46" r="16" fill={C} fillOpacity=".2" />
      {[[30, 112, -8], [50, 88, -14], [74, 96, -4], [94, 72, -8], [118, 88, 6]].map(([x, y, a], k) => (
        <motion.g key={k} transform={`translate(${x} ${y}) rotate(${a + 62})`} initial={{ opacity: 0.2 }} animate={l ? { opacity: [0.15, 1, 1, 0.15] } : { opacity: 0.9 }} transition={l ? { duration: 6, times: [0, 0.08, 0.75, 1], repeat: Infinity, delay: k * 0.55 } : { duration: 0 }}>
          <path d="M0 -13 C7 -13 7 -2 4.5 3 H-4.5 C-7 -2 -7 -13 0 -13Z M-4 7 H4 C4.5 14 -4.5 14 -4 7Z" fill={C} stroke="none" />
        </motion.g>
      ))}
    </>
  ),
  // the same words said twice: to a friend, then to yourself
  kind: (l) => (
    <>
      <path d="M18 26 h72 a12 12 0 0 1 12 12 v28 a12 12 0 0 1 -12 12 H46 l-16 14 v-14 H18 a12 12 0 0 1 -12 -12 V38 a12 12 0 0 1 12 -12Z" fill={C} fillOpacity=".14" />
      <path d="M142 72 a12 12 0 0 1 12 12 v28 a12 12 0 0 1 -12 12 h-8 v14 l-16 -14 H78 a12 12 0 0 1 -12 -12 v-14" />
      {[[54, 52, 1], [112, 100, 0.86]].map(([x, y, s], k) => <motion.path key={k} d={`M${x} ${y + 13 * s} C${x - 22 * s} ${y - 2 * s} ${x - 10 * s} ${y - 17 * s} ${x} ${y - 5 * s} C${x + 10 * s} ${y - 17 * s} ${x + 22 * s} ${y - 2 * s} ${x} ${y + 13 * s}Z`} fill={C} stroke="none" animate={l ? { scale: [0.9, 1.12, 0.9] } : {}} transition={loop(3.4, k * 1.7)} style={mid} />)}
    </>
  ),
  // an alarm clock whose face is the morning
  wake: (l) => (
    <>
      <circle cx="80" cy="84" r="52" /><path d="M34 34 l18 -14 M126 34 l-18 -14 M44 126 l-10 14 M116 126 l10 14" />
      <clipPath id="ta-wake"><circle cx="80" cy="84" r="49" /></clipPath>
      <g clipPath="url(#ta-wake)"><motion.circle cx="80" cy="104" r="22" fill={C} fillOpacity=".55" stroke="none" animate={l ? { y: [22, 0, 0, 22] } : {}} transition={{ duration: 9, times: [0, 0.35, 0.8, 1], repeat: Infinity, ease: 'easeInOut' }} /><path d="M28 106 q26 -10 52 0 t52 0 V140 H28Z" fill={C} fillOpacity=".25" /></g>
      <path d="M80 84 V56 M80 84 l-18 10" strokeWidth="4" />
    </>
  ),
  // one end of the tangle, pulled straight
  untangle: (l) => (
    <>
      <path d="M60 92 C24 84 26 38 62 36 C98 34 98 88 62 82 C34 76 44 46 72 54 C100 62 88 104 58 104 C28 104 14 70 40 56" />
      <motion.path d="M40 56 C60 40 104 60 98 88 C94 108 116 112 152 112" strokeWidth="5" initial={{ pathLength: 0 }} animate={l ? { pathLength: [0, 1, 1, 0] } : { pathLength: 1 }} transition={l ? { duration: 8, times: [0, 0.4, 0.85, 1], repeat: Infinity, ease: 'easeInOut' } : { duration: 0 }} />
    </>
  ),
  // a paper plane on its way
  message: (l) => (
    <>
      <path d="M8 126 C38 142 62 122 60 100 S86 72 98 78" strokeDasharray="1 9" opacity=".65" />
      <motion.g animate={l ? { x: [0, 8, 0], y: [0, -9, 0], rotate: [0, -4, 0] } : {}} transition={loop(5)}><path d="M72 62 L150 24 L118 100 L102 72Z" fill={C} fillOpacity=".2" /><path d="M150 24 L102 72 L100 98 L112 84" /></motion.g>
    </>
  ),
  // a jar with its lid on, and the worries folded inside
  worry: (l) => (
    <>
      <path d="M52 30 h56 M56 30 v14 C38 52 32 62 32 76 v44 a16 16 0 0 0 16 16 h64 a16 16 0 0 0 16 -16 V76 c0 -14 -6 -24 -24 -32 V30" /><path d="M48 18 h64 v12 H48Z" fill={C} fillOpacity=".3" />
      {[[50, 112, -8, 0], [82, 114, 6, 0.4], [66, 92, 12, 0.8]].map(([x, y, a, d]) => <motion.g key={x} animate={l ? { y: [-46, 0, 0], opacity: [0, 1, 1] } : {}} transition={{ duration: 9, times: [0, 0.14, 1], repeat: Infinity, delay: d * 2, ease: 'easeOut' }}><path transform={`rotate(${a} ${x} ${y})`} d={`M${x} ${y} h26 v15 h-26Z M${x} ${y} l13 9 l13 -9`} fill={C} fillOpacity=".2" /></motion.g>)}
    </>
  ),
  // an open eye, and the five things it finds
  five: (l) => (
    <>
      <path d="M18 92 Q80 34 142 92 Q80 146 18 92Z" /><circle cx="80" cy="92" r="19" fill={C} fillOpacity=".28" /><circle cx="80" cy="92" r="8" fill={C} stroke="none" />
      {[[22, 46], [50, 24], [80, 16], [110, 24], [138, 46]].map(([x, y], k) => <motion.circle key={x} cx={x} cy={y} r="6" fill={C} stroke="none" animate={l ? { opacity: [0.2, 1, 1, 0.2], scale: [0.7, 1.15, 1, 0.7] } : {}} transition={{ duration: 7.5, times: [0, 0.1, 0.8, 1], repeat: Infinity, delay: k * 0.7 }} style={mid} />)}
    </>
  ),
}
