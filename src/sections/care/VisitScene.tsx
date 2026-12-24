import type { ReactNode } from 'react'

/* The same quiet room five times over, once for each part of a first visit: two chairs, a window, and the light outside
   growing a little warmer each time. */
const WALL = ['#c9d3c6', '#e6c7a2', '#b9cabd', '#eccfa6', '#d9b98c'], SKY = ['#6d9384', '#7fa391', '#e6b98f', '#efc39a', '#f3d3a4']

function Seated({ x, shirt, chair, skin, hair, scarf, children }: { x: number; shirt: string; chair: string; skin: string; hair: string; scarf?: string; children?: ReactNode }) {
  return (
    <g transform={`translate(${x} 158)`}>
      <path d="M-30 14V24M30 14V24" stroke="#5a3a28" strokeWidth="5" strokeLinecap="round" />
      <rect x="-35" y="-64" width="70" height="70" rx="22" fill={chair} /><rect x="-41" y="-18" width="82" height="34" rx="12" fill={chair} /><rect x="-41" y="-18" width="82" height="34" rx="12" fill="#1d2320" opacity=".12" />
      <path d="M-13 -4V30M13 -4V30" stroke="#2b3a36" strokeWidth="13" strokeLinecap="round" />
      <path d="M-23 -2C-26 -36 -20 -54 0 -54C20 -54 26 -36 23 -2Q0 6 -23 -2Z" fill={shirt} />
      <path d="M0 -62V-52" stroke={skin} strokeWidth="10" strokeLinecap="round" /><ellipse cy="-73" rx="13" ry="15" fill={skin} />
      {scarf ? <path d="M-15 -62C-21 -94 21 -94 15 -62C24 -50 24 -40 21 -28C12 -38 6 -44 2 -52C12 -58 13 -80 0 -83C-13 -80 -12 -58 -4 -52C-12 -44 -18 -42 -22 -30C-24 -44 -22 -54 -15 -62Z" fill={scarf} />
        : <path d="M-14 -72C-16 -94 16 -94 14 -72C10 -82 4 -84 -3 -82C-9 -81 -12 -78 -14 -72Z" fill={hair} />}
      {children}
    </g>
  )
}
const Bubble = ({ x, y, r = 25, tail, children }: { x: number; y: number; r?: number; tail: -1 | 1; children: ReactNode }) => (
  <g transform={`translate(${x} ${y})`}><g className="vs-float"><circle r={r} fill="#fff8ea" /><circle cx={tail * (r - 3)} cy={r + 1} r="4.6" fill="#fff8ea" /><circle cx={tail * (r + 5)} cy={r + 9} r="2.8" fill="#fff8ea" />{children}</g></g>
)

export function VisitScene({ k, className = '' }: { k: number; className?: string }) {
  const line = { fill: 'none', stroke: '#b04a2e', strokeWidth: 3, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  return (
    <div className={`cut-art relative aspect-[8/5] overflow-hidden rounded-[1.5rem] ${className}`} aria-hidden="true">
      <svg viewBox="0 0 320 200" className="absolute inset-0 h-full w-full">
        <rect width="320" height="200" fill={WALL[k]} /><rect y="164" width="320" height="36" fill="#a06a3c" /><ellipse cx="160" cy="184" rx="138" ry="11" fill="#b04a2e" opacity=".55" />
        {/* the window */}
        <clipPath id={`vs${k}`}><path d="M130 112V62C130 44 144 36 160 24C176 36 190 44 190 62V112Z" /></clipPath>
        <g clipPath={`url(#vs${k})`}><rect x="126" y="20" width="70" height="96" fill={SKY[k]} /><circle cx="166" cy={92 - k * 9} r="13" fill="#fbe6c2" /><path d="M120 100C140 84 156 96 172 90S196 88 204 92V116H120Z" fill="#4e7565" /></g>
        <path d="M130 112V62C130 44 144 36 160 24C176 36 190 44 190 62V112Z" fill="none" stroke="#fff8ea" strokeWidth="4.5" strokeLinejoin="round" /><path d="M124 113H196" stroke="#fff8ea" strokeWidth="5" strokeLinecap="round" />
        {/* a small table between the chairs, with water and tissues */}
        <path d="M160 160V182" stroke="#5a3a28" strokeWidth="5" strokeLinecap="round" /><ellipse cx="160" cy="158" rx="27" ry="6" fill="#8a5a2b" />
        <path d="M144 141h9l-1.4 14h-6.2z" fill="#fff8ea" opacity=".85" /><rect x="160" y="146" width="19" height="10" rx="2" fill="#2f5d50" /><path d="M165 146c1-8 4-4 5-10c3 4 2 7 5 10z" fill="#fff8ea" />
        <Seated x={72} shirt="#f3ecdf" chair="#4e7565" skin="#c98b6b" hair="#2a1f1c" />
        <Seated x={248} shirt="#d49a4a" chair="#b04a2e" skin="#b97a58" hair="#2a1f1c" scarf="#2f5d50">
          {k === 0 && <g className="vs-wave"><path d="M-19 -38C-30 -42 -34 -54 -34 -64" stroke="#d49a4a" strokeWidth="9.5" strokeLinecap="round" fill="none" /><circle cx="-34" cy="-70" r="5.6" fill="#b97a58" /></g>}
        </Seated>
        {k === 0 && <Bubble x={206} y={42} tail={1} r={22}><path d="M-10 -4H10M-10 4H4" {...line} stroke="#2f5d50" /></Bubble>}
        {k === 1 && <Bubble x={112} y={42} tail={-1}><path className="vs-draw" pathLength="1" d="M-14 6C-16 -10 2 -14 4 -2C6 10 -10 10 -8 0C-6 -12 14 -10 13 3C12 12 0 13 -3 7" {...line} /></Bubble>}
        {k === 2 && <><Bubble x={36} y={38} tail={1} r={20}><path d="M3 -10A10 10 0 1 0 10 4A8 8 0 0 1 3 -10Z" fill="#4e7565" /></Bubble><Bubble x={96} y={30} tail={-1} r={20}><path d="M-9 9V-1L0 -9L9 -1V9Z" fill="#b04a2e" /><rect x="-2.6" y="2" width="5.2" height="7" fill="#fff8ea" /></Bubble><Bubble x={218} y={34} tail={1} r={20}><path d="M0 -5C-4 -8 -9 -8 -11 -7V7C-9 6 -4 6 0 9C4 6 9 6 11 7V-7C9 -8 4 -8 0 -5ZM0 -5V9" fill="#d49a4a" stroke="#fff8ea" strokeWidth="1.5" /></Bubble></>}
        {k === 3 && <Bubble x={112} y={40} tail={-1}><path d="M-6 -5C-6 -14 8 -13 7 -4C6 1 0 1 0 7" {...line} strokeWidth="3.6" /><circle cy="13.5" r="2.4" fill="#b04a2e" /></Bubble>}
        {k === 4 && <g transform="translate(221 9) scale(.92)"><rect x="-2" width="48" height="48" rx="5" fill="#fff8ea" /><path d="M-2 5a5 5 0 0 1 5-5h38a5 5 0 0 1 5 5v7h-48z" fill="#b04a2e" />{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <circle key={i} cx={6 + (i % 4) * 10.6} cy={22 + Math.floor(i / 4) * 14} r="2.6" fill="#4e7565" opacity=".55" />)}<circle className="vs-draw" pathLength="1" cx="27.2" cy="36" r="7" {...line} strokeWidth="2.4" /></g>}
      </svg>
    </div>
  )
}
