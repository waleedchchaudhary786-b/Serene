import { useId, type ReactNode } from 'react'

/* Nine feelings, each a small creature of its own: the shape tells you as much as the face does. Sadness hangs like a drop, anger
   squares its shoulders, shame sinks into itself, numbness is a smooth stone. One lamp lights them all, from the upper left. */
export type Feel = 'sad' | 'scared' | 'angry' | 'ashamed' | 'numb' | 'okay' | 'panic' | 'spiral' | 'awake'
type Tone = [light: string, mid: string, deep: string, ink: string]
const INK = '#2b1a15'

const Eye = ({ x, y, r = 6.2, look = [0, 0], tall = 1.12, id }: { x: number; y: number; r?: number; look?: [number, number]; tall?: number; id: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse rx={r} ry={r * tall} fill={INK} />
    <ellipse cx={look[0]} cy={look[1] + r * 0.42} rx={r * 0.66} ry={r * 0.52} fill={`url(#${id}i)`} />
    <circle cx={look[0] - r * 0.28} cy={look[1] - r * 0.4} r={r * 0.36} fill="#fff" /><circle cx={look[0] + r * 0.36} cy={look[1] + r * 0.3} r={r * 0.16} fill="#fff" opacity=".85" />
  </g>
)
const line = { fill: 'none', stroke: INK, strokeWidth: 2.7, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
const Cheeks = ({ x = 21, y = 11, o = 0.5, rx = 6.2 }: { x?: number; y?: number; o?: number; rx?: number }) => <g fill="#e2563f" opacity={o}><ellipse cx={-x} cy={y} rx={rx} ry={rx * 0.6} /><ellipse cx={x} cy={y} rx={rx} ry={rx * 0.6} /></g>
const Swirl = ({ x, flip }: { x: number; flip?: boolean }) => <g transform={`translate(${x} -3) scale(${flip ? -1 : 1} 1)`}><circle r="9" fill="#fff8ec" /><path className="ff-swirl" d="M0.4 0.5c1-1.500 3-.6 2.900 1.300-.1 2.300-2.900 3.300-4.800 1.900-2.500-1.800-2-5.700.8-7 3.600-1.700 7.400 1 7.200 4.900" {...line} strokeWidth={2.1} /></g>

const DRAW: Record<Feel, { tone: Tone; body: string; face: (id: string) => ReactNode; behind?: ReactNode; front?: ReactNode; move?: string }> = {
  sad: {
    tone: ['#c3d8f0', '#7f9fcb', '#46618f', '#2d4269'], body: 'M0 -45C5 -45 9 -36 17 -25C28 -11 38 -1 38 14C38 31 21 41 0 41S-38 31 -38 14C-38 -1 -28 -11 -17 -25C-9 -36 -5 -45 0 -45Z',
    face: (id) => <><Cheeks y={19} o={0.34} /><g className="ff-eyes"><Eye id={id} x={-13} y={7} look={[0, 1.200]} /><Eye id={id} x={13} y={7} look={[0, 1.200]} /></g><path d="M-22 -5.500Q-15 -9 -8.500 -10.500M22 -5.500Q15 -9 8.500 -10.500" {...line} /><path d="M-6.500 25.500Q0 19.500 6.500 25.500" {...line} /></>,
    front: <path className="ff-tear" d="M20 16c3.400 4.600 4.400 6.800 4.400 8.800a4.400 4.400 0 0 1 -8.800 0c0 -2 1 -4.200 4.400 -8.800Z" fill="#eaf5ff" stroke="#7f9fcb" strokeWidth=".8" />,
  },
  scared: {
    tone: ['#ffeccd', '#f3bf86', '#d28a50', '#9c5b2b'], body: 'M0 -43C20 -43 31 -24 33 -2C35 22 24 41 0 41S-35 22 -33 -2C-31 -24 -20 -43 0 -43Z', move: 'ff-shake',
    face: (id) => <><Cheeks y={12} o={0.4} /><circle cx="-12.500" cy="-4" r="10" fill="#fffaf0" /><circle cx="12.500" cy="-4" r="10" fill="#fffaf0" /><g className="ff-eyes"><Eye id={id} x={-12} y={-3.500} r={4.600} tall={1} /><Eye id={id} x={12} y={-3.500} r={4.600} tall={1} /></g><path d="M-21 -17.500Q-14 -23 -7.500 -20.500M21 -17.500Q14 -23 7.500 -20.500" {...line} /><path d="M-9 19.500q2.250 -4 4.500 0t4.500 0t4.500 0t4.500 0" {...line} /></>,
    front: <path className="ff-sweat" d="M27 -30c2.600 3.600 3.400 5.200 3.400 6.800a3.400 3.400 0 0 1 -6.800 0c0 -1.600 .8 -3.200 3.400 -6.800Z" fill="#d9eefb" stroke="#8fb6cf" strokeWidth=".7" />,
  },
  angry: {
    tone: ['#ffb48f', '#e0683f', '#a93a20', '#6f2110'], body: 'M-31 -29C-22 -40 -10 -33 0 -33S22 -40 31 -29C42 -16 44 12 36 26C29 38 14 38 0 38S-29 38 -36 26C-44 12 -42 -16 -31 -29Z',
    behind: <g fill="#f6e3d2" opacity=".85"><g className="ff-puff"><circle cx="-43" cy="-20" r="5" /><circle cx="-49" cy="-26" r="3.400" /></g><g className="ff-puff ff-puff2"><circle cx="43" cy="-20" r="5" /><circle cx="49" cy="-26" r="3.400" /></g></g>,
    face: (id) => <><Cheeks x={25} y={12} o={0.55} rx={7} /><g className="ff-eyes"><Eye id={id} x={-14} y={1} look={[0.600, 0]} /><Eye id={id} x={14} y={1} look={[-0.600, 0]} /></g><path d="M-25 -13L-7.500 -5.500M25 -13L7.500 -5.500" {...line} strokeWidth={4.200} /><path d="M-8 21.500Q0 15.500 8 21.500" {...line} /></>,
  },
  ashamed: {
    tone: ['#ffdcc8', '#e6a081', '#b8694a', '#7c3e27'], body: 'M-5 -35C17 -37 30 -20 32 0C33.500 16 45 22 42 32C40 39 24 39 0 39S-40 39 -42 32C-45 22 -34 17 -32 1C-30 -19 -22 -33.500 -5 -35Z',
    face: (id) => <><Cheeks x={19} y={13} o={0.78} rx={8.200} /><clipPath id={`${id}l`}><path d="M-21 -1.200Q-14 -5 -7 -1.200V14H-21ZM2 -1.200Q9 -5 16 -1.200V14H2Z" /></clipPath><g clipPath={`url(#${id}l)`}><Eye id={id} x={-14} y={3.500} r={5.600} look={[-1.700, 1.900]} /><Eye id={id} x={9} y={3.500} r={5.600} look={[-1.700, 1.900]} /></g><path d="M-21 -1.200Q-14 -5 -7 -1.200M2 -1.200Q9 -5 16 -1.200" {...line} strokeWidth={2.300} /><path d="M-23 -11Q-16 -15.500 -10 -16M18 -11Q11 -15.500 5 -16" {...line} /><path d="M-7 21.500q2.500 -2.400 5 0t4.500 -.4" {...line} /></>,
  },
  numb: {
    tone: ['#f5f7f0', '#cdd6ca', '#94a596', '#5f7265'], body: 'M-4 -28C22 -31 43 -17 45 4C46.500 24 28 34 2 34S-45 25 -45 5C-45 -14 -27 -26 -4 -28Z',
    face: (id) => <><Cheeks x={25} y={12} o={0.14} /><clipPath id={`${id}l`}><path d="M-24 1.400H24V16H-24Z" /></clipPath><g clipPath={`url(#${id}l)`}><Eye id={id} x={-14} y={2} r={5.800} look={[0, 0.800]} /><Eye id={id} x={14} y={2} r={5.800} look={[0, 0.800]} /></g><path d="M-21 1.400H-7M7 1.400H21" {...line} strokeWidth={2.300} /><path d="M-7 17.500H7" {...line} /></>,
  },
  okay: {
    tone: ['#cfe9d6', '#83b79c', '#437d67', '#24513f'], body: 'M0 -37C24 -37 39 -20 39 1S24 40 0 40S-39 23 -39 1S-24 -37 0 -37Z',
    behind: <g className="ff-sprout"><path d="M0 -34V-45" stroke="#3f6f52" strokeWidth="2.600" strokeLinecap="round" /><path d="M0 -43C-1 -51 -8 -54 -15 -52C-14 -45 -8 -41 0 -43ZM0 -44C1 -51 7 -55 14 -54C13 -47 8 -43 0 -44Z" fill="#6da67f" /></g>,
    face: () => <><Cheeks y={10} o={0.5} /><path className="ff-eyes" d="M-20 1Q-13 -8.500 -6 1M6 1Q13 -8.500 20 1" {...line} strokeWidth={3.200} /><path d="M-9.500 12.500Q0 23.500 9.500 12.500" {...line} strokeWidth={3} /></>,
  },
  panic: {
    tone: ['#ffe3cd', '#f2a47c', '#c9633f', '#8a3819'], body: 'M0 -42C21 -42 33 -24 34 -2C35 23 23 40 0 40S-35 23 -34 -2C-33 -24 -21 -42 0 -42Z', move: 'ff-shake ff-fast',
    face: (id) => <><circle cx="-13" cy="-6" r="10.800" fill="#fffaf0" /><circle cx="13" cy="-6" r="10.800" fill="#fffaf0" /><Eye id={id} x={-13} y={-6} r={3.900} tall={1} /><Eye id={id} x={13} y={-6} r={3.900} tall={1} /><path d="M-23 -21Q-15 -27 -8 -23M23 -21Q15 -27 8 -23" {...line} /><path d="M-9 13Q0 9 9 13Q11 26 0 27Q-11 26 -9 13Z" fill="#7a2c1b" stroke={INK} strokeWidth="2.200" strokeLinejoin="round" /></>,
    front: <path className="ff-beat" d="M-49 -22q-5 7 -2 15M49 -22q5 7 2 15" fill="none" stroke="#c9633f" strokeWidth="3" strokeLinecap="round" />,
  },
  spiral: {
    tone: ['#eadff2', '#b39bc8', '#77608f', '#493a5e'], body: 'M2 -40C26 -41 40 -22 39 0C38 24 22 40 -2 40S-40 22 -39 -1C-38 -24 -21 -39 2 -40Z', move: 'ff-sway',
    face: () => <><Cheeks y={15} o={0.32} /><Swirl x={-14} /><Swirl x={14} flip /><path d="M-23 -17Q-16 -21 -9 -18M23 -17Q16 -21 9 -18" {...line} /><path d="M-8 22q2.700 -4.500 5.300 0t5.300 0t5.300 0" {...line} /></>,
  },
  awake: {
    tone: ['#a9b9dd', '#5f74a8', '#34467a', '#1d2a50'], body: 'M0 -36C25 -36 41 -19 41 3S25 38 0 38S-41 24 -41 3S-25 -36 0 -36Z',
    face: (id) => <><path d="M-23 11Q-14 18 -5.500 11M5.500 11Q14 18 23 11" fill="none" stroke="#26365f" strokeWidth="2.200" strokeLinecap="round" opacity=".7" /><clipPath id={`${id}l`}><path d="M-24.500 -4Q-14 -10.500 -3.500 -4V14H-24.500ZM3.500 -4Q14 -10.500 24.500 -4V14H3.500Z" /></clipPath><g clipPath={`url(#${id}l)`}><circle cx="-14" cy="0" r="10" fill="#f7f4ec" /><circle cx="14" cy="0" r="10" fill="#f7f4ec" /><Eye id={id} x={-14} y={0.500} r={5} tall={1} look={[0, 0]} /><Eye id={id} x={14} y={0.500} r={5} tall={1} look={[0, 0]} /></g><path d="M-24.500 -4Q-14 -10.500 -3.500 -4M3.500 -4Q14 -10.500 24.500 -4" {...line} strokeWidth={2.300} /><path d="M-6 23.500Q0 21 6 23.500" {...line} /></>,
    front: <path className="ff-moon" d="M36 -46a10 10 0 1 0 11 14a8.400 8.400 0 0 1 -11 -14Z" fill="#f7d58a" />,
  },
}

export function FeelFace({ k, size = 40, still = false, className = '' }: { k: Feel; size?: number | string; still?: boolean; className?: string }) {
  const id = useId().replace(/\W/g, ''), d = DRAW[k], [a, b, c, e] = d.tone
  return (
    <svg viewBox="-54 -56 108 108" width={size} height={size} aria-hidden="true" className={`ff ${still ? 'ff-still' : ''} ${className}`} data-feel={k}>
      <defs>
        <radialGradient id={`${id}b`} cx="34%" cy="24%" r="86%"><stop offset="0" stopColor={a} /><stop offset=".48" stopColor={b} /><stop offset="1" stopColor={c} /></radialGradient>
        <radialGradient id={`${id}g`} cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#fff" stopOpacity=".8" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
        <linearGradient id={`${id}i`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#5b2f1d" /><stop offset="1" stopColor="#b8713f" /></linearGradient>
        <clipPath id={`${id}c`}><path d={d.body} /></clipPath>
      </defs>
      <g className={still ? undefined : d.move}>
        {d.behind}
        <path d={d.body} fill={`url(#${id}b)`} />
        <g clipPath={`url(#${id}c)`}>
          {/* light bounced back from the ground along the lower edge, and the shine near the lamp */}
          <path d={d.body} fill="none" stroke={e} strokeOpacity=".28" strokeWidth="9" transform="translate(-3 -4)" /><path d={d.body} fill="none" stroke={a} strokeOpacity=".35" strokeWidth="3" />
          <ellipse cx="-15" cy="-22" rx="15" ry="9" fill={`url(#${id}g)`} transform="rotate(-24 -15 -22)" />
        </g>
        {d.face(id)}
        {d.front}
      </g>
    </svg>
  )
}
