import { useMemo } from 'react'
import { useLive } from '../utils/motion'

/* An old city along the water at the end of every page: domes, minarets and rooftops in two soft layers, windows that light
   after dark, and a pair of kites leaning on the wind. Only the kites move, by transform. */
const dome = (x: number, w: number, y: number) => `M${x - w / 2} 200 V${y} C${x - w * 0.62} ${y - w * 0.42} ${x - w * 0.16} ${y - w * 0.52} ${x} ${y - w * 0.86} C${x + w * 0.16} ${y - w * 0.52} ${x + w * 0.62} ${y - w * 0.42} ${x + w / 2} ${y} V200 Z M${x - 1} ${y - w * 0.8} V${y - w * 1.02} h2 V${y - w * 0.8} Z`
const minaret = (x: number, h: number, w = 11) => `M${x - w / 2} 200 L${x - w * 0.38} ${200 - h} H${x + w * 0.38} L${x + w / 2} 200 Z M${x - w * 0.8} ${200 - h} h${w * 1.6} l-2 5 h${-w * 1.6 + 4} Z M${x - w * 0.34} ${200 - h} v-9 q${w * 0.34} -${w} ${w * 0.68} 0 v9 Z M${x - w * 0.7} ${200 - h * 0.62} h${w * 1.4} v4 h${-w * 1.4} Z`
const box = (x: number, w: number, y: number) => `M${x} 200 V${y} h${w} V200 Z`
const FAR = [box(0, 90, 158), box(84, 60, 146), dome(190, 52, 152), box(150, 90, 162), minaret(262, 104, 9), box(270, 120, 156), dome(420, 40, 150), box(384, 90, 160), box(470, 110, 150), minaret(600, 112, 9), box(610, 130, 160), dome(760, 60, 150), box(716, 100, 164), box(812, 90, 152), minaret(916, 100, 9), dome(980, 44, 154), box(930, 110, 162), box(1036, 120, 150), dome(1200, 54, 152), minaret(1254, 108, 9), box(1150, 110, 162), box(1260, 100, 154), box(1350, 90, 148)].join('')
const NEAR = [box(0, 120, 176), dome(60, 40, 176), box(118, 86, 168), minaret(330, 146), dome(392, 58, 158), dome(470, 92, 150), dome(548, 58, 158), box(344, 252, 160), minaret(610, 146), box(618, 130, 178), box(740, 74, 166), box(812, 110, 176), minaret(1010, 122), dome(1070, 70, 164), box(1018, 106, 168), minaret(1132, 122), box(1140, 90, 178), box(1228, 82, 168), dome(1350, 48, 174), box(1306, 134, 176)].join('')

/** The front of each building: from x, to x, the height of its roof, and how dim it is when it stands further back. */
const WALLS: [number, number, number, number?][] = [[0, 118, 176], [118, 204, 168], [204, 240, 162, 0.55], [270, 324, 156, 0.55], [618, 740, 178], [740, 814, 166], [814, 922, 176], [930, 1004, 162, 0.55], [1018, 1124, 168], [1140, 1228, 178], [1228, 1310, 168], [1310, 1440, 176]]

export function Skyline() {
  const [ref, live] = useLive<HTMLDivElement>('60px')
  // windows sit in tidy rows on each building's own wall, never on the sky, and most of them are dark
  const windows = useMemo(() => {
    const out: [number, number, number][] = []
    let n = 0
    const r = () => { const v = Math.sin(++n * 12.9898 + 78.233) * 43758.5453; return v - Math.floor(v) }
    const rows = [163, 171.5, 180]
    for (const [a, b, top, dim = 1] of WALLS) {
      const count = Math.floor((b - a - 17) / 12) + 1, x0 = (a + b - 12 * (count - 1) - 3) / 2
      for (const y of rows) if (y >= top + 2) for (let k = 0; k < count; k++) { const on = r(), glow = r(); out.push([x0 + 12 * k, y, dim * (on > 0.3 ? 0.6 + 0.4 * glow : 0.16)]) }
    }
    for (const y of rows.slice(1)) for (const x of [354, 366, 378, 434.5, 502.5, 559, 571, 583]) out.push([x, y, 0.6 + 0.4 * r()])
    return out
  }, [])
  return (
    <div ref={ref} aria-hidden="true" dir="ltr" className={`skyline ${live ? '' : 'is-asleep'}`}>
      <svg viewBox="0 0 1440 200" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full">
        <path d={FAR} className="sky-far" /><path d={NEAR} className="sky-near" />
        {/* arched doorways cut into the great dome's front */}
        <path d="M452 200 V176 q0 -10 18 -18 q18 8 18 18 V200 Z M398 200 V182 q0 -7 11 -12 q11 5 11 12 V200 Z M520 200 V182 q0 -7 11 -12 q11 5 11 12 V200 Z" className="sky-door" />
        <g className="sky-windows">{windows.map(([x, y, o], i) => <rect key={i} x={x} y={y} width="3" height="4.5" rx="1" opacity={o} />)}</g>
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
