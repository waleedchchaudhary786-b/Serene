import { useMemo } from 'react'
import { useLive } from '../utils/motion'

/* An old city along the water at the end of every page: domes, minarets and rooftops in two soft layers, windows that light
   after dark, and a pair of kites leaning on the wind. Only the kites move, by transform. */
const dome = (x: number, w: number, y: number) => `M${x - w / 2} 200 V${y} C${x - w * 0.62} ${y - w * 0.42} ${x - w * 0.16} ${y - w * 0.52} ${x} ${y - w * 0.86} C${x + w * 0.16} ${y - w * 0.52} ${x + w * 0.62} ${y - w * 0.42} ${x + w / 2} ${y} V200 Z M${x - 1} ${y - w * 0.8} V${y - w * 1.02} h2 V${y - w * 0.8} Z`
const minaret = (x: number, h: number, w = 11) => `M${x - w / 2} 200 L${x - w * 0.38} ${200 - h} H${x + w * 0.38} L${x + w / 2} 200 Z M${x - w * 0.8} ${200 - h} h${w * 1.6} l-2 5 h${-w * 1.6 + 4} Z M${x - w * 0.34} ${200 - h} v-9 q${w * 0.34} -${w} ${w * 0.68} 0 v9 Z M${x - w * 0.7} ${200 - h * 0.62} h${w * 1.4} v4 h${-w * 1.4} Z`
const box = (x: number, w: number, y: number) => `M${x} 200 V${y} h${w} V200 Z`
const FAR = [box(0, 90, 158), box(84, 60, 146), dome(190, 52, 152), box(150, 90, 162), minaret(262, 104, 9), box(270, 120, 156), dome(420, 40, 150), box(384, 90, 160), box(470, 110, 150), minaret(600, 112, 9), box(610, 130, 160), dome(760, 60, 150), box(716, 100, 164), box(812, 90, 152), minaret(916, 100, 9), dome(980, 44, 154), box(930, 110, 162), box(1036, 120, 150), dome(1200, 54, 152), minaret(1254, 108, 9), box(1150, 110, 162), box(1260, 100, 154), box(1350, 90, 148)].join('')
const NEAR = [box(0, 120, 176), dome(60, 40, 176), box(118, 86, 168), minaret(330, 146), dome(392, 58, 158), dome(470, 92, 150), dome(548, 58, 158), box(344, 252, 160), minaret(610, 146), box(618, 130, 178), box(740, 74, 166), box(812, 110, 176), minaret(1010, 122), dome(1070, 70, 164), box(1018, 106, 168), minaret(1132, 122), box(1140, 90, 178), box(1228, 82, 168), dome(1350, 48, 174), box(1306, 134, 176)].join('')

export function Skyline() {
  const [ref, live] = useLive<HTMLDivElement>('60px')
  const windows = useMemo(() => Array.from({ length: 46 }, (_, i) => { const r = (k: number) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v) }; return [Math.round(r(1) * 1430), Math.round(178 + r(2) * 16), r(3)] as const }), [])
  return (
    <div ref={ref} aria-hidden="true" dir="ltr" className={`skyline ${live ? '' : 'is-asleep'}`}>
      <svg viewBox="0 0 1440 200" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full">
        <path d={FAR} className="sky-far" /><path d={NEAR} className="sky-near" />
        {/* arched doorways cut into the great dome's front */}
        <path d="M452 200 V176 q0 -10 18 -18 q18 8 18 18 V200 Z M398 200 V182 q0 -7 11 -12 q11 5 11 12 V200 Z M520 200 V182 q0 -7 11 -12 q11 5 11 12 V200 Z" className="sky-door" />
        <g className="sky-windows">{windows.map(([x, y, o], i) => <rect key={i} x={x} y={y} width="3" height="4.5" rx="1" opacity={0.35 + o * 0.65} />)}</g>
      </svg>
      {[['12%', '4%', '#d8573b', '#efb23f', 0], ['80%', '16%', '#3f9a83', '#f4d28a', -3.2]].map(([left, top, a, b, delay]) => (
        <svg key={left as string} viewBox="0 0 60 150" className="kite" style={{ left, top, animationDelay: `${delay}s` }}>
          <path d="M30 34 C28 80 44 110 20 150" fill="none" stroke="var(--ink)" strokeOpacity=".28" strokeWidth="1" />
          <path d="M30 4 L52 26 L30 52 L8 26 Z" fill={a as string} /><path d="M30 4 L52 26 L30 26 Z M30 26 L30 52 L8 26 Z" fill={b as string} /><path d="M30 4 V52 M8 26 Q30 14 52 26" fill="none" stroke="#4a2f1c" strokeOpacity=".55" strokeWidth="1.2" /><path d="M24 50 L30 64 L36 50 Z" fill={a as string} />
        </svg>
      ))}
    </div>
  )
}
