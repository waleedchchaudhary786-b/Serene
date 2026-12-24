import { Ico, type IcoName } from '../Ico'

/* A badge shows what it was for: a flame with the number of days, a star with the points, a sunrise for the very first. */
const PLAIN: Record<string, IcoName> = { first: 'morning', 'four-ways': 'all', 'full-day': 'kiran' }
export function BadgeIcon({ id, size }: { id: string; size: number }) {
  if (PLAIN[id]) return <Ico n={PLAIN[id]} size={size} />
  const [kind, n] = id.split('-')
  return (
    <span className="grid justify-items-center leading-none" data-no-tr>
      <Ico n={kind === 'streak' ? 'flame' : 'star'} size={size * 0.82} />
      <span className="font-mono font-semibold" style={{ fontSize: size * 0.42, marginTop: size * 0.03 }}>{Number(n) >= 1000 ? `${Number(n) / 1000}k` : n}</span>
    </span>
  )
}
