import { useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useReducedMotion } from 'motion/react'
import { motion } from '../utils/loop'
import { Home, Search, LifeBuoy } from 'lucide-react'
import { BuddyFace } from '../components/chat/Face'
import { useHelp } from '../components/HelpContext'
import { useTheme } from '../theme/ThemeProvider'
import { PlaceWindow } from '../sections/RoomScene'
import { PLACES } from '../data/places'
import { INDEX } from '../services/find'
import { EXHALE, Reveal } from '../utils/motion'
import { buzz } from '../native'
import type { Expression } from '../services/buddyMood'

/* A page that isn't here. The 404 stands on the far bank of a still lake, its 0 is Serene's own arch with the sun trying to rise,
   and the companion has drifted off in a paper boat. A signpost on the near bank points to the closest real pages to what was
   typed; then search, home, help, and a window for every main room. */

const ROOMS = ['/understand', '/loop', '/toolkit', '/lifestyle', '/community', '/companion', '/helplines'].map((to) => PLACES.find((p) => p.to === to)!)
const USUAL = ['/toolkit', '/companion', '/helplines'].map((to) => PLACES.find((p) => p.to === to)!)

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
  const best = scored[0]?.s ?? 0 // only pages nearly as close as the closest one
  return scored.filter((x) => x.s >= best * 0.6).filter(({ e }) => { const k = e.t; if (seen.has(k)) return false; seen.add(k); return true }).slice(0, 4).map((x) => x.e)
}

/** 4, the sun in its arch, 4. Drawn twice: standing on the bank, and faintly upside down in the water. */
function Four({ still }: { still?: boolean }) {
  const id = still ? 'nf-low' : 'nf-sky'
  const Digit = ({ x, delay }: { x: number; delay: number }) => (
    <motion.text x={x} y="203" textAnchor="middle" className="nf-digit" initial={still ? false : { opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.1, delay, ease: EXHALE }}>4</motion.text>
  )
  return (
    <svg viewBox="0 0 560 206" className={still ? 'nf-four nf-low' : 'nf-four'} aria-hidden="true">
      <defs><clipPath id={id}><path d="M200 204V98a80 80 0 0 1 160 0V204Z" /></clipPath></defs>
      <Digit x={102} delay={0.1} /><Digit x={458} delay={0.22} />
      <g clipPath={`url(#${id})`}>
        <path d="M200 0H360V206H200Z" className="nf-in" />
        {/* the sun has slipped under the horizon, and keeps trying to rise */}
        {still ? <circle cx="280" cy="140" r="42" className="nf-disc" /> : <motion.circle cx="280" cy={196} r="42" className="nf-disc" initial={{ cy: 196 }} animate={{ cy: [196, 128, 156, 142, 164, 142] }} transition={{ duration: 6, delay: 0.4, ease: 'easeInOut', repeat: Infinity, repeatType: 'mirror' }} />}
        <path d="M200 172C228 156 254 164 284 172S338 168 360 156V206H200Z" className="nf-h1" /><path d="M200 190C236 178 272 194 306 186S344 180 360 184V206H200Z" className="nf-h2" />
      </g>
      <motion.path d="M200 204V98a80 80 0 0 1 160 0V204" className="nf-frame" initial={still ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.6, ease: EXHALE }} />
    </svg>
  )
}

export default function NotFound() {
  const { pathname } = useLocation()
  const help = useHelp()
  const reduce = useReducedMotion()
  const night = useTheme().theme === 'night'
  const near = useMemo(() => suggest(pathname), [pathname])
  // never fewer than three signs: the usual places fill the gaps
  const signs: { to: string; t: string; sub: string; state?: unknown }[] = near.map((e) => ({ to: e.to!, t: e.t, sub: e.sub, state: e.state }))
  for (const p of USUAL) if (signs.length < 3 && !signs.some((x) => x.to === p.to)) signs.push({ to: p.to, t: p.t, sub: p.s })
  const [face, setFace] = useState<Expression>('curious')
  const typed = useMemo(() => { try { return decodeURIComponent(pathname) } catch { return pathname } }, [pathname])

  return (
    <div className="nf" data-night={night || undefined}>
      <header className="nf-top" data-tone={night ? 'dark' : 'light'}>
        <h1 className="sr-only">Page not found</h1>
        <span className="nf-halo" aria-hidden="true" />
        {night && <svg className="cb-stars nf-stars" viewBox="0 0 400 120" preserveAspectRatio="xMidYMin slice" aria-hidden="true">{[[24, 64], [70, 92], [118, 40], [262, 58], [318, 88], [368, 46], [296, 32], [150, 76], [214, 28]].map(([x, y], i) => <circle key={x} cx={x} cy={y} r={i % 3 ? 0.8 : 1.2} />)}</svg>}
        <svg className="nf-hills" viewBox="0 0 1200 160" preserveAspectRatio="none" aria-hidden="true"><path className="nf-f1" d="M0 70C150 20 330 30 500 62S860 100 1000 52S1150 24 1200 36V160H0Z" /><path className="nf-f2" d="M0 118C180 92 360 128 560 120S980 84 1200 112V160H0Z" /></svg>
        <div className="nf-stand"><Four /></div>
        <div className="nf-lake">
          <Four still />
          <svg aria-hidden="true" viewBox="0 0 400 120" preserveAspectRatio="none" className="nf-waves">
            {[0, 1, 2].map((k) => (
              <motion.path key={k} fill="none" strokeWidth={2 - k * 0.4} strokeOpacity={0.55 - k * 0.12} strokeLinecap="round" vectorEffect="non-scaling-stroke"
                d={`M-40 ${22 + k * 30} Q -15 ${15 + k * 30} 10 ${22 + k * 30} T 60 ${22 + k * 30} T 110 ${22 + k * 30} T 160 ${22 + k * 30} T 210 ${22 + k * 30} T 260 ${22 + k * 30} T 310 ${22 + k * 30} T 360 ${22 + k * 30} T 410 ${22 + k * 30} T 460 ${22 + k * 30}`}
                animate={{ x: [0, k % 2 ? 30 : -30, 0] }} transition={{ duration: 7 + k * 2, repeat: Infinity, ease: 'easeInOut' }} />
            ))}
          </svg>
        </div>
        {/* the companion, adrift; pull the boat along, it wonders where the page went */}
        <div className="nf-adrift">
          <motion.div drag="x" dragConstraints={{ left: -110, right: 110 }} dragElastic={0.2} dragSnapToOrigin
            onDragStart={() => { setFace('surprised'); buzz('tick') }} onDragEnd={() => { buzz('snap'); setTimeout(() => setFace('curious'), 700) }}
            onHoverStart={() => setFace('wink')} onHoverEnd={() => setFace('curious')}
            className="nf-boat" style={{ touchAction: 'pan-y' }} aria-label="The Serene companion, drifting in a paper boat" role="img">
            {!reduce && <motion.span aria-hidden="true" className="nf-ripple" animate={{ scaleX: [0.85, 1.12, 0.85], opacity: [0.7, 0.25, 0.7] }} transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }} />}
            <motion.div animate={reduce ? {} : { y: [0, -6, 0], rotate: [-3, 3, -3] }} transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}>
              <span className="nf-face"><BuddyFace size={104} force={face} /></span>
              <svg viewBox="0 0 200 74" className="nf-hull" aria-hidden="true"><path d="M4 12L58 26H142L196 12L160 70H40Z" fill="#fff6e4" /><path d="M58 26L100 70H40L4 12Z" fill="#ead9bb" /><path d="M142 26L100 70H160L196 12Z" fill="#dcc8a4" /><path d="M58 26H142L100 70Z" fill="#fbeed6" /></svg>
            </motion.div>
          </motion.div>
        </div>
        <svg className="nf-shore" viewBox="0 0 1200 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0 46C210 10 400 22 612 40S1010 66 1200 26V91H0Z" /></svg>
      </header>

      <section className="nf-main">
        <div className="nf-cols">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.3, ease: EXHALE }}>
            <h2 className="nf-h">This page has <span className="ital text-accent">drifted off.</span></h2>
            <p className="nf-p">The link may be old, or a letter slipped. Nothing is broken on your side. Here are a few ways back.</p>
            <p className="nf-typed" data-no-tr dir="ltr"><i aria-hidden="true" /><span>{typed}</span></p>
            <div className="nf-acts">
              <Link to="/" className="btn btn-accent no-underline"><Home size={16} />Back home</Link>
              <button type="button" onClick={help.search} className="btn btn-ghost"><Search size={16} />Search Serene</button>
              <button type="button" onClick={help.open} className="btn btn-ghost text-alert"><LifeBuoy size={16} />I need help now</button>
            </div>
          </motion.div>

          {/* the signpost: the closest real pages to what was typed */}
          <nav className="nf-post" aria-labelledby="nf-signs">
            <h3 id="nf-signs">{near.length ? 'Maybe you meant' : 'Good places to go'}</h3>
            <ul className="nf-signs">
              {signs.map((e, i) => (
                <motion.li key={e.t} initial={{ opacity: 0, rotate: i % 2 ? 9 : -9, y: -14 }} animate={{ opacity: 1, rotate: 0, y: 0 }} transition={{ type: 'spring', stiffness: 170, damping: 11, delay: 0.55 + i * 0.13 }}>
                  <Link to={e.to} state={e.state} className="nf-board" onClick={() => buzz('snap')}><b>{e.t}</b><span>{e.sub}</span></Link>
                </motion.li>
              ))}
            </ul>
            <svg className="nf-foot" viewBox="0 0 260 46" aria-hidden="true"><path d="M20 46C40 14 92 6 132 8S224 18 242 46Z" /><path d="M58 24C54 14 50 10 46 6M62 22C62 12 63 8 66 2M190 26C190 16 193 11 198 5M196 27C200 20 204 17 210 14" /></svg>
          </nav>
        </div>

        {/* every room, one tap away */}
        <Reveal>
          <nav aria-label="All rooms" className="nf-rooms">
            <h3>Or step into a room</h3>
            <ul>
              {ROOMS.map((r) => (
                <li key={r.to}><Link to={r.to} className="nf-room"><span className="nf-sill"><span className="nf-win" style={{ background: r.bg }}><PlaceWindow to={r.to} bg={r.bg} fg={r.fg} className="h-full w-full" /></span></span>{r.short ?? r.t}</Link></li>
              ))}
            </ul>
          </nav>
        </Reveal>
      </section>
    </div>
  )
}
