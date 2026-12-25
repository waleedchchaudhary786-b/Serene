import { NavSky } from './NavSky'
import { Ico, PLACE_ICON } from './Ico'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { NavLink, Link, useLocation } from 'react-router-dom'
import { AnimatePresence, useMotionValueEvent } from 'motion/react'
import { useScroll } from '../utils/scroll'
import { motion } from '../utils/loop'
import { LifeBuoy, Search as SearchIcon, Settings2, ShieldCheck, X } from 'lucide-react'
import { useStaffRole } from '../services/staffSession'
import { Wordmark } from './Wordmark'
import { ThemeToggle } from './ThemeToggle'
import { LangToggle } from './LangToggle'
import { SearchButton } from './SearchButton'
import { useHelp } from './HelpContext'
import { NAV } from './nav'
import { PLACES, useSeen } from '../data/places'
import { Flame } from './practice/Flame'
import { usePractice } from './practice/usePractice'
import { EXHALE, LIQUID } from '../utils/motion'
import { HELPLINES } from '../data/helplines'
import { useFling } from '../utils/fling'
import { pauseScroll } from './SmoothScroll'

const loadFind = () => import('./find/Results').then((m) => ({ default: m.FindResults }))
const FindResults = lazy(loadFind)

/* what each room holds, in the menu */
const ROOM_NOTE: Record<string, string> = {
  '/understand': 'Plain guides to heavy thoughts, low mood, anxiety and sleep.', '/loop': 'See how stress, worry and bad nights feed each other.',
  '/toolkit': 'Six tools that work in minutes.', '/lifestyle': 'Small habits for however much energy you have.',
  '/community': 'Lanterns from people who get it.', '/topics': 'Grief, OCD, homesickness, addiction and more.',
}
const HELP: [string, string, string, string?][] = [
  ['/safe', 'I’m not safe right now', 'One calm page with everything you need', 'text-alert'], ['/helplines', 'Crisis helplines', 'Free, confidential support', 'text-exit-ink'],
  ['/companion', 'Support companion', 'Talk about how you feel'], ['/someone', 'Worried about someone', 'Five steps to help a friend or family member'],
  ['/family', 'Talking with family', 'Words for Ammi and Abbu, myths and what is true'], ['/check', 'Mood and worry check', 'Private two-minute check-in · PHQ-9 and GAD-7'],
  ['/care', 'Your first visit', 'Who does what, questions to ask, and a note to take'],
]
const ABOUT = [['/evidence', 'Our sources'], ['/about', 'About & safety policy'], ['/privacy', 'Privacy policy']]
const later = (delay: number) => ({ shut: { opacity: 0, transition: { duration: 0.15 } }, open: { opacity: 1, transition: { delay, duration: 0.5 } } })

const INK = {
  dark: { '--mark': '#f3ecdf', '--ink': '#f3ecdf', '--muted': 'rgba(243,236,223,0.75)', '--line': 'rgba(243,236,223,0.3)' },
  light: { '--ink': '#1d2320', '--muted': 'rgba(29,35,32,0.7)', '--line': 'rgba(29,35,32,0.2)' },
} as unknown as Record<'dark' | 'light', React.CSSProperties>

/** A small unlit lantern beside anything in the menu they have not opened yet. */
const New = ({ to, seen }: { to: string; seen: string[] }) => seen.includes(to) ? null : <span className="menu-new" role="img" aria-label="not opened yet" />

export function Navbar() {
  const seen = useSeen()
  const practice = usePractice()
  const staff = useStaffRole()
  const { open, search, space, reset } = useHelp()
  const [menu, setMenu] = useState(false)
  const [q, setQ] = useState('') // what is typed in the menu's own search box
  const find = useRef<HTMLInputElement>(null)
  const finding = q.trim().length > 0
  useEffect(() => { if (!menu) setQ('') }, [menu])
  const away = useFling<HTMLDivElement>(['right', 'left'], (way) => { if ((way === 'right') !== (document.documentElement.dir === 'rtl')) setMenu(false) }, 80)
  const [solid, setSolid] = useState(false)
  const { scrollY } = useScroll()
  useMotionValueEvent(scrollY, 'change', (v) => setSolid(v > 40))
  const loc = useLocation()
  // Over a dark room (in day theme) or a pale one (in night theme), the see-through navbar swaps its ink so it stays readable.
  const [tone, setTone] = useState<'dark' | 'light' | null>(null)
  useEffect(() => {
    /* Watches a one-pixel line at the navbar's middle. The browser reports only when a toned section crosses it,
       instead of us asking "what is under the navbar?" on every scroll frame, which was costly on phones. */
    const under = new Set<HTMLElement>()
    let io: IntersectionObserver | null = null
    const pick = () => {
      let t: 'dark' | 'light' | null = null
      // the innermost toned section wins, like the old check did
      for (const el of under) if (![...under].some((o) => o !== el && el.contains(o))) t = (el.dataset.tone as 'dark' | 'light') ?? null
      setTone(t)
    }
    const watch = () => {
      io?.disconnect(); under.clear()
      io = new IntersectionObserver((entries) => {
        for (const e of entries) { const el = e.target as HTMLElement; if (e.isIntersecting) under.add(el); else under.delete(el) }
        pick()
      }, { rootMargin: `-36px 0px -${Math.max(0, innerHeight - 37)}px 0px` })
      document.querySelectorAll<HTMLElement>('[data-tone]').forEach((el) => { if (!el.closest('header')) io!.observe(el) })
      pick()
    }
    const timers = [60, 400, 800, 1300, 2000].map((ms) => setTimeout(watch, ms)) // the next page arrives under the curtain
    addEventListener('resize', watch)
    const mo = new MutationObserver(watch); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-serene'] })
    return () => { timers.forEach(clearTimeout); removeEventListener('resize', watch); mo.disconnect(); io?.disconnect() }
  }, [loc.pathname])
  useEffect(() => setMenu(false), [loc.pathname])
  // while the menu is open, the floating companion steps out of its way
  useEffect(() => { document.documentElement.toggleAttribute('data-menu', menu); return () => document.documentElement.removeAttribute('data-menu') }, [menu])
  // the Explore button on phones opens this menu too
  useEffect(() => { const f = () => setMenu((m) => !m); addEventListener('serene-menu', f); return () => removeEventListener('serene-menu', f) }, [])
  useEffect(() => {
    if (!menu) return
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenu(false) }
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  }, [menu])
  useEffect(() => { if (!menu) return; pauseScroll(true); return () => pauseScroll(false) }, [menu])

  return (
    <>
      <motion.header initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 1, ease: EXHALE, delay: 0.1 }}
        className="fixed inset-x-0 top-0 z-50 px-2 pt-[calc(0.5rem+env(safe-area-inset-top))] sm:px-4 sm:pt-[calc(1rem+env(safe-area-inset-top))]">
        <nav aria-label="Main" data-tone-over={tone ?? undefined}
          style={!(solid || menu || loc.pathname === '/safe') && tone ? INK[tone] : undefined}
          className={`nv-bar mx-auto flex max-w-[84rem] items-center gap-1 rounded-full py-1.5 pr-1.5 pl-3 transition-[background-color,border-color,box-shadow,color] duration-500 ease-[var(--ease-exhale)] sm:pl-5
            ${solid || menu || loc.pathname === '/safe' ? 'border border-line bg-surface/82 shadow-[0_10px_40px_-18px_rgba(20,25,22,0.35)] backdrop-blur-md' : 'border border-transparent'}`}>
          <NavSky on={solid && !menu && loc.pathname !== '/safe'} />
          <span className="shrink-0"><Wordmark /></span>
          <ul className="mx-auto hidden items-center lg:flex">
            {NAV.map((n) => (
              <li key={n.to}>
                <NavLink to={n.to} className={({ isActive }) => `relative tap nav-room inline-flex items-center rounded-full px-4 text-[0.93rem] no-underline transition-colors duration-500 ${isActive ? 'text-on-accent' : 'nav-idle text-ink/[0.88] hover:text-ink'}`}>
                  {({ isActive }) => (<>
                    {isActive && <motion.span layoutId="nav-pill" className="absolute inset-y-1 inset-x-0" transition={LIQUID}><span className="drop block h-full w-full rounded-full bg-accent" /></motion.span>}
                    <span className="relative">{n.label}</span>
                  </>)}
                </NavLink>
              </li>
            ))}
          </ul>
          <div className="ml-auto flex items-center gap-1.5 lg:ml-0">
            <SearchButton onOpen={() => { setMenu(false); search() }} />
            {/* on phones the language switch lives in the menu, so it never crowds the name */}
            <span className="hidden sm:inline-flex"><LangToggle /></span>
            {/* on phones the theme switch lives in the menu too: finding things matters more often than changing the light */}
            <span className="hidden sm:inline-flex"><ThemeToggle /></span>
            {/* staff who are signed in get a way back to their room from anywhere */}
            {staff && (
              <Link to="/staff" aria-label="Staff room" title="Staff room" className="tap inline-flex h-9 items-center gap-1.5 rounded-full border border-line px-2.5 text-[0.8rem] font-semibold text-ink no-underline transition-colors hover:border-accent hover:text-accent">
                <ShieldCheck size={15} aria-hidden /><span className="hidden md:inline">Staff</span>
              </Link>
            )}
            {/* the streak, one tap from anywhere */}
            <Link to="/progress" aria-label={`Your progress: ${practice.streak} day streak`} className="nv-extra tap hidden items-center gap-1 rounded-full px-1.5 text-ink no-underline md:inline-flex">
              <Flame size={17} streak={practice.streak} lit={practice.litToday} pending />
              <span className="font-mono text-[0.85rem] tabular-nums">{practice.streak}</span>
            </Link>
            <button type="button" onClick={space} aria-label="Your space: settings" aria-haspopup="dialog" className="nv-extra tap hidden items-center justify-center rounded-full text-ink/75 transition-colors hover:text-ink sm:inline-flex">
              <motion.span whileHover={{ rotate: 90 }} transition={{ duration: 0.6, ease: EXHALE }} className="inline-flex"><Settings2 size={19} /></motion.span>
            </button>
            <button type="button" onClick={open} className="btn btn-alert whitespace-nowrap px-4 sm:px-5" aria-haspopup="dialog">
              <motion.span animate={{ scale: [1, 1.15, 1] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }} className="inline-flex"><LifeBuoy size={17} aria-hidden="true" /></motion.span>
              <span className="sm:hidden">Help now</span><span className="hidden sm:inline">Need help now?</span>
            </button>
            <button type="button" onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-controls="menu" aria-label={menu ? 'Close menu' : 'Open menu'}
              className="menu-btn tap relative inline-flex items-center justify-center rounded-full text-ink">
              <span className="menu-word">Menu</span>
              <span className="relative block h-3 w-6">
                <motion.span className="absolute top-0 left-0 h-[1.5px] w-6 bg-ink" animate={menu ? { y: 5, rotate: 45 } : { y: 0, rotate: 0 }} transition={{ duration: 0.45, ease: EXHALE }} />
                <motion.span className="absolute top-0 left-0 h-[1.5px] w-6 bg-ink" animate={menu ? { y: 5, rotate: -45, scaleX: 1, x: 0 } : { y: 10, rotate: 0, scaleX: 0.667, x: -4 }} style={{ transformOrigin: '50% 50%' }} transition={{ duration: 0.45, ease: EXHALE }} />
              </span>
            </button>
          </div>
        </nav>
      </motion.header>

      <AnimatePresence>
        {menu && (
          <motion.div ref={away.ref} {...away.drag} id="menu" data-lenis-prevent data-finding={finding || undefined} className="menu-panel fixed inset-0 z-40 flex flex-col overflow-y-auto px-5 pt-[calc(7rem+env(safe-area-inset-top))] pb-28"
            initial="shut" animate="open" exit="shut">
            {/* The reveal is a big disc of the page colour growing from the menu button. It only scales, which the
                graphics chip does on its own; animating a clip-path redrew the whole screen every frame and stuttered. */}
            <motion.span aria-hidden="true" className="pointer-events-none fixed -z-10 rounded-full bg-bg"
              style={{ width: '300vmax', height: '300vmax', right: 'calc(2.5rem - 150vmax)', top: 'calc(2.2rem - 150vmax)', willChange: 'transform' }}
              // a whole transform string (not 'scale') lets the browser run this on the graphics chip, so a busy moment
              // while the menu renders cannot make the disc stutter
              variants={{ shut: { transform: 'scale(0)', transition: { duration: 0.55, ease: [0.55, 0, 0.45, 1], delay: 0.12 } }, open: { transform: 'scale(1)', transition: { duration: 0.95, ease: [0.65, 0, 0.35, 1] } } }} />
            {/* type here and the menu itself turns into the results */}
            <motion.label variants={{ shut: { opacity: 0, transition: { duration: 0.15 } }, open: { opacity: 1, transition: { delay: 0.25, duration: 0.5 } } }} className="menu-search">
              <SearchIcon size={18} aria-hidden="true" className="shrink-0 text-accent" />
              <input ref={find} value={q} onFocus={() => { void loadFind() }} onChange={(e) => setQ(e.target.value)} placeholder="Type a feeling, a question or a city" aria-label="Search" dir="auto" type="text" inputMode="search" enterKeyHint="go" autoComplete="off" autoCorrect="off" spellCheck={false} className="fd-in" />
              {q && <button type="button" onClick={() => { setQ(''); find.current?.focus() }} aria-label="Clear search" className="fd-x tap"><X size={18} aria-hidden="true" /></button>}
            </motion.label>
            {finding && <div className="menu-found"><Suspense fallback={null}><FindResults q={q} setQ={setQ} input={find} onDone={() => setMenu(false)} wide /></Suspense></div>}
            <motion.div className="mb-2 flex sm:hidden" variants={{ shut: { opacity: 0, transition: { duration: 0.15 } }, open: { opacity: 1, transition: { delay: 0.25, duration: 0.5 } } }}><LangToggle wide /><span className="ms-2 inline-flex"><ThemeToggle /></span></motion.div>
            <ul className="menu-rooms">
              {[...NAV, { to: '/topics', label: 'Deeper guides' }].map((n, i) => (
                <motion.li key={n.to} variants={{ shut: { opacity: 0, y: 18, transition: { duration: 0.15 } }, open: { opacity: 1, y: 0, transition: { delay: 0.3 + i * 0.07, duration: 0.7, ease: EXHALE } } }}
                  className="border-b border-line">
                  <NavLink to={n.to} onClick={() => setMenu(false)} className={({ isActive }) => `flex items-baseline gap-4 py-3 no-underline ${isActive ? 'text-accent' : 'text-ink'}`}>
                    <Ico n={PLACE_ICON[n.to]} size={22} className="menu-num self-center text-accent" />
                    <span className="min-w-0"><span className="menu-room serif block">{n.label}<New to={n.to} seen={seen} /></span><span className="menu-note mt-1 block text-[0.88rem] text-muted">{ROOM_NOTE[n.to]}</span></span>
                  </NavLink>
                </motion.li>
              ))}
              {seen.length < PLACES.length && <motion.li variants={later(0.75)} className="menu-key text-[0.85rem] text-muted"><span className="menu-new" aria-hidden="true" /> means you haven’t opened it yet</motion.li>}
            </ul>
            <motion.div className="menu-help" variants={later(0.5)}>
              <p className="label mb-3">get help</p>
              <div className="mh-now">
                <NavLink to={HELP[0][0]} onClick={() => setMenu(false)} className="mh-safe no-underline">
                  <span className="mh-arch" aria-hidden="true"><Ico n={PLACE_ICON[HELP[0][0]]} size={24} /></span>
                  <span className="min-w-0"><span className="mh-name serif block">{HELP[0][1]}</span><span className="menu-note mt-1 block text-[0.88rem] text-muted">{HELP[0][2]}</span></span>
                </NavLink>
                <div className="mh-calls">
                  {HELPLINES.filter((h) => h.kind === 'emergency').map((h) => (
                    <a key={h.id} href={`tel:${h.tel}`} className="btn btn-alert mh-call no-underline">
                      <span className="mh-num serif">{h.phone}</span>
                      <span className="mh-who"><Ico n="call" size={13} stroke={2.2} /><span>{h.name.split(' ')[0]}</span></span>
                    </a>
                  ))}
                </div>
              </div>
              <ul className="menu-helps mt-2">
                {HELP.slice(1).map(([to, name, note, tone]) => (
                  <li key={to} className="border-b border-line">
                    <NavLink to={to} onClick={() => setMenu(false)} className={({ isActive }) => `menu-row mh-row no-underline ${tone ?? (isActive ? 'text-accent' : 'text-ink')}`}>
                      <span className={`mh-arch ${tone ?? 'text-accent'}`} aria-hidden="true"><Ico n={PLACE_ICON[to]} size={19} /></span>
                      <span className="min-w-0"><span className="mh-name block font-semibold">{name}<New to={to} seen={seen} /></span><span className="menu-note block text-[0.85rem] text-muted">{note}</span></span>
                    </NavLink>
                  </li>
                ))}
              </ul>
            </motion.div>
            <motion.div className="menu-corner" variants={later(0.62)}>
              <p className="label mb-3">your corner</p>
              <Link to="/progress" onClick={() => setMenu(false)} className="mb-3 flex items-center gap-3 rounded-2xl border border-line px-4 py-3 no-underline">
                <Flame size={24} streak={practice.streak} lit={practice.litToday} pending />
                <span className="flex-1"><span className="block text-ink">Your progress</span><span className="block text-[0.8rem] text-muted">{practice.streak ? `${practice.streak} day streak · ${practice.todayPoints} of 50 today` : 'Light your first flame'}</span></span>
                <span className="text-muted">→</span>
              </Link>
              <div className="mb-3 grid grid-cols-2 gap-2">
                <Link to="/mirror" onClick={() => setMenu(false)} className="flex items-center gap-2.5 rounded-2xl border border-line px-4 py-3 text-ink no-underline"><Ico n="mirror" size={20} className="text-accent" /><span>Your mirror<New to="/mirror" seen={seen} /></span></Link>
                <Link to="/programs" onClick={() => setMenu(false)} className="flex items-center gap-2.5 rounded-2xl border border-line px-4 py-3 text-ink no-underline"><Ico n="calendar" size={20} className="text-accent" /><span>Programs<New to="/programs" seen={seen} /></span></Link>
                <Link to="/sitting" onClick={() => setMenu(false)} className="col-span-2 flex items-center gap-2.5 rounded-2xl border border-line px-4 py-3 text-ink no-underline"><Ico n="quarter" size={20} className="text-accent" /><span className="min-w-0 flex-1">One sitting<New to="/sitting" seen={seen} /><span className="block text-[0.8rem] text-muted">Fifteen quiet minutes, and one small plan</span></span></Link>
              </div>
            </motion.div>
            <motion.div variants={later(0.7)} className="menu-reset grid grid-cols-2 gap-2">
              <button type="button" onClick={() => { setMenu(false); reset() }} className="btn btn-ghost"><Ico n="timer" size={17} />One-minute reset</button>
              <button type="button" onClick={() => { setMenu(false); space() }} className="btn btn-ghost"><Settings2 size={16} aria-hidden="true" />Your space</button>
            </motion.div>
            <motion.div variants={later(0.78)} className="menu-about">
              <p className="label mb-3">about serene</p>
              <ul className="menu-helps">
                {[...ABOUT, ['/staff', staff ? 'Staff room' : 'Staff sign in']].map(([to, name]) => (
                  <li key={to} className="border-b border-line">
                    <NavLink to={to} onClick={() => setMenu(false)} className={({ isActive }) => `menu-row mh-row no-underline ${isActive ? 'text-accent' : to === '/staff' ? 'text-muted' : 'text-ink'}`}>
                      <span className={`mh-arch ${to === '/staff' ? 'text-muted' : 'text-accent'}`} aria-hidden="true"><Ico n={PLACE_ICON[to] ?? 'shield'} size={19} /></span>
                      <span className="mh-name block min-w-0 font-semibold">{name}</span>
                    </NavLink>
                  </li>
                ))}
              </ul>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
