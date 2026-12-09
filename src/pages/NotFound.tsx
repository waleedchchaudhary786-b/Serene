import { useMemo } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowRight, Home, Search, LifeBuoy } from 'lucide-react'
import Pond from '../components/notfound/Pond'
import { useHelp } from '../components/HelpContext'
import { INDEX } from '../components/Search'

/* A page that isn't here. The 4, the 0 and the 4 float in a little pond you can shake (see Pond), with Kiran setting
   into the water behind them. Below, it offers the closest real pages to what was typed, search, home and help. */

const ROOMS = [
  { to: '/understand', t: 'Understand', g: '◎' }, { to: '/loop', t: 'The Loop', g: '∞' }, { to: '/toolkit', t: 'Calm Toolkit', g: '◌' },
  { to: '/lifestyle', t: 'Daily Shifts', g: '✦' }, { to: '/community', t: 'Community', g: '⌂' }, { to: '/companion', t: 'Companion', g: '☉' },
  { to: '/helplines', t: 'Helplines', g: '☎' },
]

// how many single-letter edits turn one word into another, so a typo like "tookit" still finds "toolkit"
function distance(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) d[0][j] = j
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
  return d[a.length][b.length]
}
const COMMON = new Set(['help', 'page', 'the', 'my', 'how', 'to', 'and', 'for', 'with', 'index', 'html', 'www'])
function suggest(path: string) {
  const words = decodeURIComponent(path).toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 1)
  if (!words.length) return []
  const stem = (t: string) => t.replace(/ies$/, 'y').replace(/s$/, '')
  const near = (w: string, t: string) => stem(w) === stem(t) || distance(stem(w), stem(t)) <= Math.max(1, Math.floor(w.length / 4))
  const scored = INDEX.filter((e) => e.to).map((e) => {
    const hay = `${e.to} ${e.t} ${e.sub} ${e.kw ?? ''}`.toLowerCase()
    const tokens = hay.split(/[^a-z0-9]+/).filter(Boolean)
    const titleTokens = e.t.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean), slug = e.to!.replace(/^\//, '')
    let s = 0
    for (const w of words) {
      const weight = COMMON.has(w) ? 1 : 4 // everyday words like "help" or "page" count for less
      if (slug && near(w, slug) && !e.state) s += 3 // "/helpline" is almost "/helplines": the page itself comes first
      if (titleTokens.some((t) => near(w, t))) s += 2 // a match in the page's own name counts most
      if (tokens.some((t) => stem(t) === stem(w))) s += weight
      else if (hay.includes(w)) s += weight - 0.5
      else if (tokens.some((t) => near(w, t))) s += weight - 0.5
    }
    return { e, s }
  }).filter((x) => x.s > 0).sort((a, b) => b.s - a.s || a.e.t.length - b.e.t.length)
  const seen = new Set<string>()
  return scored.filter(({ e }) => { const k = e.t; if (seen.has(k)) return false; seen.add(k); return true }).slice(0, 4).map((x) => x.e)
}

export default function NotFound() {
  const { pathname } = useLocation()
  const help = useHelp()
  const near = useMemo(() => suggest(pathname), [pathname])
  const ease = [0.22, 1, 0.36, 1] as const

  return (
    <div className="zone relative min-h-full overflow-hidden">
      <section className="mx-auto max-w-[84rem] px-5 pt-28 pb-10 sm:pt-36">
        {/* the pond: shake it and the 404 sloshes about; the heading sits inside so the spray can fly over it */}
        <Pond>
          <div className="pointer-events-none mx-auto max-w-[44rem] pb-8 text-center sm:pb-10">
            <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }} className="label justify-center">404 · drifted off</motion.p>
            <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.1, ease }} className="mt-3 text-[2.6rem] leading-[1.05] sm:text-[4.2rem]">
              This page is <span className="ital text-accent">lost at sea.</span>
            </motion.h1>
            <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.2, ease }} className="mx-auto mt-3 max-w-[46ch] text-[1.05rem] text-muted">
              It drifted off somewhere quiet. Give the water a shake and see what floats up, or let the little paper boat carry you home.
            </motion.p>
          </div>
        </Pond>

        <div className="mt-10">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.3, ease }}>
            <p className="max-w-[60ch] text-[1.08rem] text-muted">The link may be old, or a letter slipped. Nothing is broken on your side. Here are a few ways back.</p>
            <p className="mt-4 inline-flex max-w-full items-center gap-2 truncate rounded-full border border-line bg-surface/70 px-3 py-1.5 font-mono text-[0.75rem] text-muted">
              <span className="size-1.5 shrink-0 rounded-full bg-alert" />{decodeURIComponent(pathname)}
            </p>

            {near.length > 0 && (
              <div className="mt-8">
                <p className="label">maybe you meant</p>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {near.map((e, i) => (
                    <motion.li key={e.t} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 + i * 0.08, duration: 0.6, ease }}>
                      <Link to={e.to!} state={e.state} className="tilt card group flex items-center gap-3 p-3.5 no-underline">
                        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent/12 font-mono text-accent">{e.g}</span>
                        <span className="min-w-0 flex-1"><span className="block truncate font-semibold text-ink">{e.t}</span><span className="block truncate text-[0.85rem] text-muted">{e.sub}</span></span>
                        <ArrowRight size={16} className="shrink-0 text-muted transition-transform duration-500 group-hover:translate-x-1" />
                      </Link>
                    </motion.li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-8 flex flex-wrap gap-2">
              <Link to="/" className="btn btn-accent no-underline"><Home size={16} />Back home</Link>
              <button type="button" onClick={help.search} className="btn btn-ghost"><Search size={16} />Search Serene</button>
              <button type="button" onClick={help.open} className="btn btn-ghost text-alert"><LifeBuoy size={16} />I need help now</button>
            </div>
          </motion.div>

        </div>

        {/* every room, one tap away */}
        <motion.nav aria-label="All rooms" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9, duration: 0.8 }} className="mt-14 border-t border-line pt-6">
          <p className="label">or step into a room</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {ROOMS.map((r) => (
              <li key={r.to}><Link to={r.to} className="tap inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 px-4 no-underline hover:border-accent">
                <span aria-hidden="true" className="font-mono text-accent">{r.g}</span><span className="text-ink">{r.t}</span></Link></li>
            ))}
          </ul>
        </motion.nav>
      </section>
    </div>
  )
}
