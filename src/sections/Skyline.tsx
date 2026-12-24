import { useMemo } from 'react'
import { useLive } from '../utils/motion'

/* An old city along the water at the end of every page: domes, minarets and rooftops in two soft layers, and
   arched windows that light after dark. It stands at the end of the home page's garden, and in the footer everywhere else. */
const dome = (x: number, w: number, y: number) => `M${x - w / 2} 200 V${y} C${x - w * 0.62} ${y - w * 0.42} ${x - w * 0.16} ${y - w * 0.52} ${x} ${y - w * 0.86} C${x + w * 0.16} ${y - w * 0.52} ${x + w * 0.62} ${y - w * 0.42} ${x + w / 2} ${y} V200 Z M${x - 1} ${y - w * 0.8} V${y - w * 1.02} h2 V${y - w * 0.8} Z`
const minaret = (x: number, h: number, w = 11) => `M${x - w / 2} 200 L${x - w * 0.38} ${200 - h} H${x + w * 0.38} L${x + w / 2} 200 Z M${x - w * 0.8} ${200 - h} h${w * 1.6} l-2 5 h${-w * 1.6 + 4} Z M${x - w * 0.34} ${200 - h} v-9 q${w * 0.34} -${w} ${w * 0.68} 0 v9 Z M${x - w * 0.7} ${200 - h * 0.62} h${w * 1.4} v4 h${-w * 1.4} Z`
const box = (x: number, w: number, y: number) => `M${x} 200 V${y} h${w} V200 Z`
// rooms, tanks, pavilions and battlements on the roofs, the shaded side of each dome, and fine lines along the edges
const rect = (e: number, t: number, n: number, r: number) => `M${e} ${t} h${n} v${r} h${-n} Z`
/** a small room on a roof, with a ledge */
const room = (e: number, t: number, n: number, r: number) => rect(e,t-r,n,r)+rect(e-2,t-r-2,n+4,2.6)
/** a water tank on legs */
const tank = (e: number, t: number) => rect(e+1,t-4,1.6,4)+rect(e+10.4,t-4,1.6,4)+`M${e} ${t-3.5} v-8 q0 -2.2 2.2 -2.2 h8.6 q2.2 0 2.2 2.2 v8 Z`
/** a little open pavilion */
const kiosk = (e: number, t: number) => rect(e-11,t-2,22,2.5)+rect(e-9,t-13,2,12)+rect(e-1,t-13,2,12)+rect(e+7,t-13,2,12)+rect(e-12,t-15,24,2.6)+`M${e-8} ${t-14.6} C${e-10.5} ${t-21} ${e-3} ${t-22.5} ${e} ${t-28} C${e+3} ${t-22.5} ${e+10.5} ${t-21} ${e+8} ${t-14.6} Z`+rect(e-.7,t-32,1.4,6)
/** the row of pointed stones along a wall */
const teeth = (e: number, t: number, n: number) => {let r=Math.floor(t/7),i=e+(t-r*7)/2+1.7;return Array.from({length:r},(_,t)=>`M${i+t*7} ${n+.3} v-2.9 l1.8 -2.4 l1.8 2.4 v2.9 Z`).join(``)}
/** a seam down the side of a dome */
const rib = (e: number, t: number, n: number, r: number) => `M${e+r*t*.5} ${n} C${e+r*t*.62} ${n-t*.42} ${e+r*t*.16} ${n-t*.52} ${e} ${n-t*.86}`
const DOMES = [[60,40,176],[392,58,158],[470,92,150],[548,58,158],[1070,70,164],[1350,48,174]]
const TOWERS = [[330,146],[610,146],[1010,122],[1132,122]]
const SHADE = DOMES.map(([e,t,n])=>`M${e} ${n-t*.86} C${e+t*.16} ${n-t*.52} ${e+t*.62} ${n-t*.42} ${e+t/2} ${n} H${e+t*.2} C${e+t*.248} ${n-t*.42} ${e+t*.064} ${n-t*.52} ${e} ${n-t*.86} Z`).join(``)+TOWERS.map(([e,t])=>`M${e+.8} 200 V${200-t} H${e+4.2} L${e+5.5} 200 Z`).join(``)
const TRIM = DOMES.map(([e,t,n])=>[-.72,-.38,0,.38].map(r=>rib(e,t,n,r)).join(``)+`M${e-t/2} ${n} h${t}`).join(``)+TOWERS.map(([e,t])=>[.3,.45,.82].map(n=>`M${e-4.8} ${200-t*n} h9.6`).join(``)).join(``)+[[0,118,176],[118,86,168],[344,252,160],[622,118,178],[740,74,166],[814,108,176],[1018,106,168],[1140,88,178],[1228,82,168],[1310,130,176]].map(([e,t,n])=>`M${e} ${n+.4} h${t}`).join(``)
const FACE = rect(446,147,48,53)+teeth(446,48,147)+[443,493].map(e=>`M${e} 200 V141 l2 -5 l2 5 V200 Z`).join(``)
const FAR = [box(0, 90, 158), box(84, 60, 146), dome(190, 52, 152), box(150, 90, 162), minaret(262, 104, 9), box(270, 120, 156), dome(420, 40, 150), box(384, 90, 160), box(470, 110, 150), minaret(600, 112, 9), box(610, 130, 160), dome(760, 60, 150), box(716, 100, 164), box(812, 90, 152), minaret(916, 100, 9), dome(980, 44, 154), box(930, 110, 162), box(1036, 120, 150), dome(1200, 54, 152), minaret(1254, 108, 9), box(1150, 110, 162), box(1260, 100, 154), box(1350, 90, 148), room(98, 146, 24, 12), tank(24, 158), room(292, 156, 28, 13), room(664, 160, 32, 14), tank(852, 152), room(1062, 150, 34, 13), kiosk(1296, 154), room(1392, 148, 24, 12)].join('')
const NEAR = [box(0, 120, 176), dome(60, 40, 176), box(118, 86, 168), minaret(330, 146), dome(392, 58, 158), dome(470, 92, 150), dome(548, 58, 158), box(344, 252, 160), minaret(610, 146), box(618, 130, 178), box(740, 74, 166), box(812, 110, 176), minaret(1010, 122), dome(1070, 70, 164), box(1018, 106, 168), minaret(1132, 122), box(1140, 90, 178), box(1228, 82, 168), dome(1350, 48, 174), box(1306, 134, 176), rect(-2, 174, 122, 2.6), teeth(118, 86, 168), room(128, 168, 30, 16), tank(178, 168), teeth(344, 252, 160), rect(618, 176, 122, 2.6), room(640, 178, 34, 18), kiosk(710, 178), teeth(740, 74, 166), tank(788, 166), rect(814, 174, 110, 2.6), kiosk(844, 176), room(880, 176, 26, 14), teeth(1018, 106, 168), rect(1140, 176, 88, 2.6), kiosk(1184, 178), teeth(1228, 82, 168), room(1240, 168, 28, 18), tank(1286, 168), rect(1310, 174, 132, 2.6), kiosk(1408, 176)].join('')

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
    for (const [x, y] of [[136, 157], [146, 157], [649, 165.5], [661, 165.5], [891, 167], [1247, 155], [1257, 155]]) out.push([x, y, 0.6 + 0.4 * r()])
    return out
  }, [])
  return (
    <div ref={ref} aria-hidden="true" dir="ltr" className={`skyline ${live ? '' : 'is-asleep'}`}>
      <svg viewBox="0 0 1440 200" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full">
        <path d={FAR} className="sky-far" /><path d={NEAR} className="sky-near" /><path d={SHADE} className="sky-shade" /><path d={TRIM} className="sky-trim" /><path d={FACE} className="sky-face" />
        <path d="M473 46.5 a4.5 4.5 0 1 0 2.5 7.5 a4.2 4.2 0 0 1 -2.5 -7.5 Z" className="sky-door" />
        {/* arched doorways cut into the great dome's front */}
        <path d="M452 200 V176 q0 -10 18 -18 q18 8 18 18 V200 Z M398 200 V182 q0 -7 11 -12 q11 5 11 12 V200 Z M520 200 V182 q0 -7 11 -12 q11 5 11 12 V200 Z" className="sky-door" />
        <g className="sky-windows">{windows.map(([x, y, o], i) => <path key={i} d={`M${x - 0.2} ${y + 5} v-3.6 a1.7 1.9 0 0 1 3.4 0 v3.6 Z`} opacity={o} />)}</g>
      </svg>
    </div>
  )
}
