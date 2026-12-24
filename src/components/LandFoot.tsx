/** Two or three low hills along the foot of a coloured block, with room for something to stand on them: the ground every
    dark panel on the site shares. `children` are drawn between the far hills and the near one, in a 1200 by 220 picture whose
    middle is what a phone shows. */
export function LandFoot({ far, mid, near, className = 'h-40 sm:h-52', children }: { far: string; mid?: string; near: string; className?: string; children?: React.ReactNode }) {
  return (
    <svg viewBox="0 0 1200 220" preserveAspectRatio="xMidYMax slice" aria-hidden="true" className={`cut-art pointer-events-none absolute inset-x-0 bottom-0 w-full ${className}`}>
      <path d="M0 122 C150 74 330 96 520 122 S860 70 1010 88 S1160 104 1200 92 V220 H0Z" fill={far} />
      {mid && <path d="M0 152 C190 118 380 156 600 146 S980 112 1200 136 V220 H0Z" fill={mid} />}
      {children}
      <path d="M0 192 C220 168 430 198 660 186 S1030 172 1200 184 V220 H0Z" fill={near} />
    </svg>
  )
}
/** Someone seen from behind, sitting on a cushion: the same person in every drawing on the site. */
export const Sitter = ({ x, y, s = 1, shirt = '#f3ecdf', seat = '#4e7565', hair = '#2a1f1c' }: { x: number; y: number; s?: number; shirt?: string; seat?: string; hair?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-36 2C-38 -12 -18 -17 0 -15C18 -17 38 -12 36 2Z" fill={seat} /><path d="M-25 -3C-30 -30 -21 -47 0 -47C21 -47 30 -30 25 -3Q0 4 -25 -3Z" fill={shirt} />
    <path d="M0 -54V-46" stroke="#a86c4c" strokeWidth="11" strokeLinecap="round" /><circle cx="-14.5" cy="-60" r="3.4" fill="#b97a58" /><circle cx="14.5" cy="-60" r="3.4" fill="#b97a58" /><circle cy="-63" r="15" fill={hair} />
  </g>
)
