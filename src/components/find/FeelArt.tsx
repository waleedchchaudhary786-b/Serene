/* Eight small windows for the search box: one plain picture for each thing people come here with. */
export type Feel = 'sleep' | 'panic' | 'low' | 'angry' | 'spiral' | 'lonely' | 'family' | 'exam'
const A = 'M0 84V36a36 36 0 0 1 72 0V84Z'
const SCENE: Record<Feel, { bg: string; art: React.ReactNode }> = {
  // a moon still up, and a bed nobody is asleep in
  sleep: { bg: '#1d2b45', art: <><path d="M46 14a12 12 0 1 0 10 18 10 10 0 0 1-10-18Z" fill="#f7cf95" /><g fill="#f3ecdf"><circle cx="20" cy="26" r="1.2" /><circle cx="30" cy="15" r="1" /><circle cx="60" cy="44" r="1.1" /></g>
    <path d="M10 76V50h4v12h44a5 5 0 0 1 5 5v9h-4v-5H14v5Z" fill="#c98b6b" /><path d="M16 62v-3a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v3Z" fill="#fff6e4" /><path d="M33 62v-5h20a5 5 0 0 1 5 5Z" fill="#4e7565" /></> },
  // a sea with the waves too close together
  panic: { bg: '#c4603f', art: <><circle cx="36" cy="28" r="10" fill="#f7cf95" /><path d="M0 50q6-14 12 0t12 0 12 0 12 0 12 0 12 0V84H0Z" fill="#8f3a22" /><path d="M0 62q6-13 12 0t12 0 12 0 12 0 12 0 12 0V84H0Z" fill="#1f3a33" /><path d="M29 52h14l-4 7h-7Z" fill="#fff6e4" /><path d="M36 34v17M37 36l8 12h-8Z" fill="#fff6e4" stroke="#fff6e4" strokeWidth="1.2" /></> },
  // rain that has settled over one hill
  low: { bg: '#5d7686', art: <><path d="M16 38a8 8 0 0 1 3-15 12 12 0 0 1 23-2 9 9 0 0 1 14 9 6 6 0 0 1-2 8Z" fill="#e9e2d2" /><path d="M22 44l-3 8M32 44l-3 8M42 44l-3 8M52 44l-3 8" stroke="#dfe8ea" strokeWidth="2" strokeLinecap="round" /><path d="M0 70c14-12 30-13 44-6 10 5 20 5 28 2V84H0Z" fill="#2f4552" /></> },
  // heat coming off a small mountain
  angry: { bg: '#e8955a', art: <><path d="M36 12c2 9 12 13 12 24a12 12 0 0 1-24 0c0-5 3-8 5-11 1 4 3 5 4 5 2-5 0-11 3-18Z" fill="#b04a2e" /><path d="M36 30c1 4 5 6 5 10a5 5 0 0 1-10 0c0-4 4-5 5-10Z" fill="#f7cf95" /><path d="M2 84 26 50h20l24 34Z" fill="#5a2f22" /></> },
  // one thought, going round
  spiral: { bg: '#5b3b46', art: <><path d="M37 36c-3-3 2-8 7-4 6 5 2 14-6 15-11 1-17-10-12-19 6-11 24-11 30 1 4 8 2 17-3 23" fill="none" stroke="#f2b47e" strokeWidth="3.4" strokeLinecap="round" /><path d="M0 72c16-9 28-6 40-3s22 2 32-3V84H0Z" fill="#33202a" /></> },
  // one lit window in a dark house
  lonely: { bg: '#2d4a63', art: <><circle cx="54" cy="24" r="6" fill="#f3ecdf" opacity=".85" /><path d="M0 70c20-8 52-8 72 0V84H0Z" fill="#1a2d3e" /><path d="M20 74V46l16-13 16 13v28Z" fill="#14222f" /><path d="M31 62v-8a5 5 0 0 1 10 0v8Z" fill="#f7cf95" /></> },
  // doors close together
  family: { bg: '#ebb78c', art: <><circle cx="36" cy="22" r="9" fill="#fff6e4" /><path d="M6 76V54l13-11 13 11v22Z" fill="#b04a2e" /><path d="M40 76V54l13-11 13 11v22Z" fill="#2f5d50" /><path d="M23 76V48l13-11 13 11v28Z" fill="#fff6e4" /><path d="M31 76V62a5 5 0 0 1 10 0v14Z" fill="#8f3a22" /><path d="M0 75h72v9H0Z" fill="#7a3f28" /></> },
  // a stack of books with the light on
  exam: { bg: '#4e7565', art: <><path d="M50 74V34L38 24" fill="none" stroke="#1f3a33" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /><path d="m41 18-13 9 9 9Z" fill="#f2b47e" /><path d="M30 32 12 62h28l-4-24Z" fill="#f7cf95" opacity=".4" /><path d="M10 74v-6h32v6Z" fill="#b04a2e" /><path d="M13 68v-6h28v6Z" fill="#fff6e4" /><path d="M9 62v-6h29v6Z" fill="#d49a4a" /><path d="M0 74h72v10H0Z" fill="#1f3a33" /></> },
}
export function FeelArt({ k }: { k: Feel }) {
  const s = SCENE[k]
  return (
    <svg viewBox="0 0 72 84" className="fd-feel-win" aria-hidden="true">
      <clipPath id={`fd-${k}`}><path d={A} /></clipPath>
      <g clipPath={`url(#fd-${k})`}><rect width="72" height="84" fill={s.bg} /><g className="fd-feel-in">{s.art}</g></g>
    </svg>
  )
}

/** Dark or light words, whichever reads on this colour. */
export const inkOn = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.27 ? '#1d2320' : '#fff6e4'
}
/** The window on the best match: the same sun and hills as the rest of Serene, with what the page is for standing in it. */
export function BestArt({ dark }: { dark: boolean }) {
  const o = dark ? '#000' : '#fff'
  return (
    <svg viewBox="0 0 120 120" preserveAspectRatio="xMidYMax slice" className="fd-best-scene" aria-hidden="true">
      <circle cx="60" cy="54" r="33" fill={dark ? '#fff6e4' : '#f2b47e'} opacity={dark ? 0.62 : 0.95} />
      <path d="M0 88c26-16 48-12 68-4 20 7 36 5 52-3v39H0Z" fill={o} opacity=".13" /><path d="M0 101c30-12 62-10 120-2v21H0Z" fill={o} opacity=".16" />
    </svg>
  )
}
