import { Ico, type IcoName } from '../components/Ico'
import { useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useReducedMotion } from 'motion/react'
import { motion } from '../utils/loop'
import { ArrowRight, Home, Search, LifeBuoy } from 'lucide-react'
import { BuddyFace } from '../components/chat/Face'
import { useHelp } from '../components/HelpContext'
import { INDEX } from '../components/Search'
import { buzz } from '../native'
import type { Expression } from '../services/buddyMood'

/* A page that isn't here. The companion is bobbing on still water, a little puzzled, and the 0 in 404 is
   Serene's own sun in its arch. It offers the closest real pages to what was typed, search, home and help. */

const ROOMS: { to: string; t: string; g: IcoName }[] = [
  { to: '/understand', t: 'Understand', g: 'mind' }, { to: '/loop', t: 'The Loop', g: 'cycle' }, { to: '/toolkit', t: 'Calm Toolkit', g: 'lotus' },
  { to: '/lifestyle', t: 'Daily Shifts', g: 'sprout' }, { to: '/community', t: 'Community', g: 'people' }, { to: '/companion', t: 'Companion', g: 'kiran' },
  { to: '/helplines', t: 'Helplines', g: 'call' },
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
  const reduce = useReducedMotion()
  const near = useMemo(() => suggest(pathname), [pathname])
  const [face, setFace] = useState<Expression>('curious')
  const ease = [0.22, 1, 0.36, 1] as const

  return (
    <div className="zone relative min-h-full overflow-hidden">
      <section className="mx-auto max-w-[84rem] px-5 pt-32 pb-10 sm:pt-40">
        <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }} className="label"><Ico n="compass" lead />404 · page not found</motion.p>

        {/* 4, the sun in its arch, 4 */}
        <h1 className="sr-only">Page not found</h1>
        <div aria-hidden="true" className="mt-4 flex items-end gap-2 font-serif text-[clamp(7rem,24vw,17rem)] leading-[0.8] text-ink sm:gap-4">
          <motion.span initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease }}>4</motion.span>
          <svg viewBox="0 0 32 32" className="mb-[0.06em] h-[0.92em] w-[0.92em] overflow-visible">
            <defs><clipPath id="nf-sky"><path d="M6.2 21 V13.2 a9.8 9.8 0 0 1 19.6 0 V21 Z" /></clipPath></defs>
            <motion.path d="M6.2 21 V13.2 a9.8 9.8 0 0 1 19.6 0 V21" fill="none" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round"
              initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.6, ease }} />
            <g clipPath="url(#nf-sky)">
              {/* the sun has slipped under the horizon, and keeps trying to rise */}
              <motion.circle cx="16" cy={27} r="5.6" fill="var(--disc)" initial={{ cy: 27 }}
                animate={reduce ? { cy: 21.5 } : { cy: [27, 20, 23, 21.5, 24, 21.5] }} transition={{ duration: 6, delay: 0.4, ease: 'easeInOut', repeat: Infinity, repeatType: 'mirror' }} />
            </g>
            <path d="M3.2 21h25.6" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round" />
            {[[24.4, 6.8, 1.3, 1], [27.4, 3.4, 1.1, 0.6]].map(([y, w, sw, o], k) => (
              <motion.path key={y} d={`M${16 - w / 2} ${y}h${w}`} stroke="var(--disc)" strokeWidth={sw} strokeLinecap="round" opacity={o}
                animate={reduce ? {} : { scaleX: [0.7, 1.2, 0.7] }} style={{ originX: '50%' }} transition={{ duration: 3 + k, repeat: Infinity, ease: 'easeInOut' }} />
            ))}
          </svg>
          <motion.span initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.15, ease }}>4</motion.span>
        </div>

        <div className="mt-8 grid items-end gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.3, ease }}>
            <h2 className="text-[2.2rem] leading-tight sm:text-[3rem]">This page has <span className="ital text-accent">drifted off.</span></h2>
            <p className="mt-3 max-w-[52ch] text-[1.08rem] text-muted">The link may be old, or a letter slipped. Nothing is broken on your side. Here are a few ways back.</p>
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
                        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent/12 text-accent"><Ico n={e.g} size={17} /></span>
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

          {/* the companion, bobbing on the water; drag it along, it wonders where the page went */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6, duration: 1 }} className="relative h-72 select-none sm:h-80">
            <svg aria-hidden="true" viewBox="0 0 400 120" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-28 w-full">
              {[0, 1, 2].map((k) => (
                <motion.path key={k} fill="none" stroke="var(--accent)" strokeOpacity={0.35 - k * 0.08} strokeWidth={2 - k * 0.4} strokeLinecap="round"
                  d={`M0 ${40 + k * 26} Q 50 ${32 + k * 26} 100 ${40 + k * 26} T 200 ${40 + k * 26} T 300 ${40 + k * 26} T 400 ${40 + k * 26}`}
                  animate={reduce ? {} : { x: [0, k % 2 ? 30 : -30, 0] }} transition={{ duration: 7 + k * 2, repeat: Infinity, ease: 'easeInOut' }} />
              ))}
            </svg>
            <motion.div drag="x" dragConstraints={{ left: -120, right: 120 }} dragElastic={0.2} dragSnapToOrigin
              onDragStart={() => { setFace('surprised'); buzz('tick') }} onDragEnd={() => setTimeout(() => setFace('curious'), 700)}
              onHoverStart={() => setFace('wink')} onHoverEnd={() => setFace('curious')}
              className="absolute bottom-10 left-1/2 -ml-[4.5rem] cursor-grab active:cursor-grabbing" style={{ touchAction: 'pan-y' }} aria-label="The Serene companion, floating" role="img">
              <motion.div animate={reduce ? {} : { y: [0, -10, 0], rotate: [-3, 3, -3] }} transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}>
                <BuddyFace size={144} force={face} />
              </motion.div>
              {/* its own ripple on the water */}
              {!reduce && <motion.span aria-hidden="true" className="absolute -bottom-3 left-1/2 h-3 w-28 -translate-x-1/2 rounded-[50%] border border-accent/40" animate={{ scaleX: [0.8, 1.15, 0.8], opacity: [0.6, 0.2, 0.6] }} transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }} />}
            </motion.div>
          </motion.div>
        </div>

        {/* every room, one tap away */}
        <motion.nav aria-label="All rooms" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9, duration: 0.8 }} className="mt-14 border-t border-line pt-6">
          <p className="label">or step into a room</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {ROOMS.map((r) => (
              <li key={r.to}><Link to={r.to} className="tap inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 px-4 no-underline hover:border-accent">
                <Ico n={r.g} size={18} className="shrink-0 text-accent" /><span className="text-ink">{r.t}</span></Link></li>
            ))}
          </ul>
        </motion.nav>
      </section>
    </div>
  )
}
