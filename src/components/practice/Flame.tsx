/** The streak flame. Grows and warms as a streak lengthens: amber, then deep orange, then a hot blue heart at 30 days.
    Grey and still when today's flame is not lit yet and there is no streak. */
const OUTER = 'M32 2C34 14 50 24 51 46 52 63 43 77 32 77 20 77 12 66 12 50 12 38 19 31 22 22 25 30 27 33 30 33 29 22 27 12 32 2Z'
const MID = 'M32 24C34 33 44 40 44 53 44 65 38 72 32 72 25 72 20 65 20 56 20 48 25 44 27 38 29 44 30 45 31 45 30 38 30 31 32 24Z'
const CORE = 'M32 45C34 50 39 55 39 61 39 67 35 71 32 71 28 71 25 67 25 62 25 56 30 52 32 45Z'

export function tierOf(streak: number) { return streak >= 30 ? 3 : streak >= 7 ? 2 : streak >= 1 ? 1 : 0 }
const COLORS = [
  ['var(--line)', 'var(--line)', 'var(--line)', 'transparent'],
  ['#f0a04b', '#f7c35f', '#fff0b8', 'rgba(247,170,80,0.45)'],
  ['#e5622c', '#f59a3a', '#ffe08a', 'rgba(240,120,50,0.5)'],
  ['#d9452b', '#f6923a', '#8fd3ff', 'rgba(250,110,60,0.55)'],
] as const

export function Flame({ size = 40, streak, lit, embers = false, pending = false }: { size?: number; streak: number; lit: boolean; embers?: boolean; pending?: boolean }) {
  const t = lit || streak > 0 ? Math.max(1, tierOf(streak)) : 0
  const [o, m, c, glow] = COLORS[t]
  // a streak that is alive but not yet lit today shows warm but dimmer, waiting
  const dim = !lit && streak > 0
  const layer = (d: string, fill: string, cls: string) => (
    <svg viewBox="0 0 64 80" className={`flame-l ${cls}`} aria-hidden><path d={d} fill={fill} /></svg>
  )
  return (
    <span className={`relative inline-block shrink-0 ${lit ? 'flame-lit' : ''} ${dim && pending ? 'flame-pending' : ''}`}
      style={{ width: size, height: size * 1.25, opacity: dim ? 0.6 : 1 }} aria-hidden>
      {t > 0 && <span className="flame-glow absolute -inset-[30%] rounded-full" style={{ background: `radial-gradient(closest-side, ${glow}, transparent)` }} />}
      {layer(OUTER, o, 'flame-l1')}
      {t > 0 && layer(MID, m, 'flame-l2')}
      {t > 0 && layer(CORE, c, 'flame-l3')}
      {embers && lit && [0, 1, 2, 3].map((i) => (
        <span key={i} className="flame-ember" style={{ left: `${38 + i * 8}%`, animationDelay: `${i * 0.65}s`, ['--dx' as string]: `${(i % 2 ? -1 : 1) * (6 + i * 3)}px` }} />
      ))}
    </span>
  )
}
