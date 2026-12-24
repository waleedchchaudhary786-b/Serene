import { lazy, Suspense, useEffect, useState } from 'react'
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { initNative } from './native'
import { AnimatePresence, MotionConfig } from 'motion/react'
import { Navbar } from './components/Navbar'
import { Footer } from './components/Footer'
import { MobileSafetyBar } from './components/MobileSafetyBar'
import { PreviewCallNote } from './components/PreviewCallNote'
import { HelpSheet } from './components/HelpSheet'
import { HelpCtx } from './components/HelpContext'
import { useQuickExitShortcut } from './components/QuickExit'
import { PageTransition } from './utils/motion'
import { SmoothScroll } from './components/SmoothScroll'
import { Cursor } from './components/Cursor'
import { Intro } from './components/Intro'
import { Dock } from './components/BackToTop'
import { NightNudge } from './components/NightNudge'
import { RouteCurtain } from './components/RouteCurtain'
import { Island } from './components/Island'
import { PullToBreathe } from './components/PullToBreathe'
import { WhatsNew } from './components/WhatsNew'
import { FarRest } from './components/FarRest'
import { ReadingProgress } from './components/ReadingProgress'
import { Celebrate } from './components/practice/Celebrate'
import { useSearchShortcut } from './components/SearchButton'
import Home from './pages/Home'
import { OfflineNote } from './components/OfflineNote'
import { usePrefs } from './services/prefs'
import { countView } from './services/traffic'
import { noteVisit } from './services/resume'
import { lightPlace } from './data/places'
import { useLang } from './i18n/lang'
import { t as tr } from './i18n/translate'

/* each page names itself in the browser tab and in search results */
const TITLES: Record<string, string> = {
  '/understand': 'Understand', '/loop': 'The Loop', '/toolkit': 'Calm Toolkit', '/lifestyle': 'Daily Shifts', '/community': 'Community',
  '/companion': 'Support companion', '/helplines': 'Helplines & care', '/about': 'About', '/privacy': 'Privacy', '/evidence': 'Our sources',
  '/safe': 'You’re not alone', '/someone': 'Worried about someone', '/family': 'Talking with family', '/check': 'Mood and worry check',
  '/progress': 'Your progress', '/mirror': 'Your mirror', '/sitting': 'One sitting', '/programs': 'Programs', '/topics': 'Deeper guides', '/care': 'Your first visit', '/staff': 'Staff room',
}

// Every page except Home loads on demand, so a phone has far less to parse before the first screen.
// Once the app is idle they all load quietly in the background, so moving between rooms (and using them offline) stays instant.
const pages = {
  Staff: () => import('./pages/Staff'),
  Helplines: () => import('./pages/Helplines'), About: () => import('./pages/About'), Privacy: () => import('./pages/Privacy'),
  NotFound: () => import('./pages/NotFound'), Understand: () => import('./pages/Understand'), Loop: () => import('./pages/Loop'),
  Toolkit: () => import('./pages/Toolkit'), Lifestyle: () => import('./pages/Lifestyle'), Community: () => import('./pages/Community'),
  Companion: () => import('./pages/Companion'), Evidence: () => import('./pages/Evidence'),
  Safe: () => import('./pages/Safe'), Someone: () => import('./pages/Someone'),
  Check: () => import('./pages/Check'), Family: () => import('./pages/Family'), Progress: () => import('./pages/Progress'),
  Topics: () => import('./pages/Topics'), Care: () => import('./pages/Care'),
  Sitting: () => import('./pages/Sitting'), Mirror: () => import('./pages/Mirror'), Programs: () => import('./pages/Programs'),
}
const Helplines = lazy(pages.Helplines), About = lazy(pages.About), Privacy = lazy(pages.Privacy), NotFound = lazy(pages.NotFound)
const Understand = lazy(pages.Understand), Loop = lazy(pages.Loop), Toolkit = lazy(pages.Toolkit), Lifestyle = lazy(pages.Lifestyle)
const Community = lazy(pages.Community), Companion = lazy(pages.Companion), Evidence = lazy(pages.Evidence)
// Overlays that open on demand load on first use, and are fetched quietly once the page is idle,
// so the one-minute reset is still instant when someone reaches for it.
const loadSearch = () => import('./components/Search'), loadReset = () => import('./components/Reset'), loadSpace = () => import('./components/YourSpace'), loadChai = () => import('./components/Chai')
const SearchPalette = lazy(() => loadSearch().then((m) => ({ default: m.SearchPalette })))
const Reset = lazy(() => loadReset().then((m) => ({ default: m.Reset })))
const Chai = lazy(() => loadChai().then((m) => ({ default: m.Chai })))
const YourSpace = lazy(() => loadSpace().then((m) => ({ default: m.YourSpace })))
const Staff = lazy(pages.Staff), Progress = lazy(pages.Progress), Mirror = lazy(pages.Mirror), Programs = lazy(pages.Programs)
const Sitting = lazy(pages.Sitting), Topics = lazy(pages.Topics), Care = lazy(pages.Care)
const Safe = lazy(pages.Safe), Someone = lazy(pages.Someone), Check = lazy(pages.Check), Family = lazy(pages.Family)

function prefetchAll() {
  // One page at a time, each in a quiet moment, so background loading never competes with scrolling or a tap.
  const w = window as Window & { requestIdleCallback?: (f: (d: { timeRemaining: () => number }) => void, o?: { timeout: number }) => number }
  const queue = Object.values(pages)
  const idle = (f: () => void) => w.requestIdleCallback ? w.requestIdleCallback(f, { timeout: 6000 }) : setTimeout(f, 400)
  let last = 0
  addEventListener('scroll', () => { last = performance.now() }, { passive: true })
  const next = () => {
    if (!queue.length) return
    if (performance.now() - last < 600) { setTimeout(() => idle(next), 600); return } // wait for scrolling to stop
    queue.shift()!().catch(() => {}).finally(() => idle(next))
  }
  setTimeout(() => idle(next), 1500)
}

/** While a page's code arrives: a breathing dot, never a blank screen. */
function Loading() {
  return (
    <div className="grid min-h-[70dvh] place-items-center" role="status" aria-label="Loading">
      <span className="block size-3 animate-pulse rounded-full bg-accent" />
    </div>
  )
}

const ROOMS = [
  ['/understand', Understand], ['/loop', Loop], ['/toolkit', Toolkit],
  ['/lifestyle', Lifestyle], ['/community', Community], ['/companion', Companion],
] as const

export default function App() {
  const [help, setHelp] = useState(false)
  const [search, setSearch] = useState(false)
  const [reset, setReset] = useState(false)
  const [space, setSpace] = useState(false)
  const [chai, setChai] = useState(false)
  // an overlay stays mounted once it has been opened, so its closing animation still plays
  const [seen, setSeen] = useState({ search: false, reset: false, space: false, chai: false })
  useEffect(() => { if (search || reset || space || chai) setSeen((x) => ({ search: x.search || search, reset: x.reset || reset, space: x.space || space, chai: x.chai || chai })) }, [search, reset, space, chai])
  useEffect(() => {
    const idle = (window as Window & { requestIdleCallback?: (f: () => void) => number }).requestIdleCallback ?? ((f: () => void) => setTimeout(f, 2500))
    idle(() => { loadReset(); loadSearch(); loadSpace(); loadChai() })
  }, [])
  const prefs = usePrefs()
  useEffect(prefetchAll, [])
  useSearchShortcut(() => setSearch(true))
  const loc = useLocation()
  useEffect(() => { countView(loc.pathname); noteVisit(loc.pathname); lightPlace(loc.pathname) }, [loc.pathname])
  const { lang, ready } = useLang()
  useEffect(() => {
    const n = TITLES[loc.pathname] ?? (loc.pathname.startsWith('/programs/') ? 'Programs' : loc.pathname.startsWith('/topics/') ? 'Deeper guides' : '')
    document.title = n ? `${(lang === 'ur' && tr(n)) || n} · Serene` : (lang === 'ur' && tr('Serene · a quieter place to land')) || 'Serene · a quieter place to land'
  }, [loc.pathname, lang, ready]) // ready: again once the Urdu words have loaded
  useQuickExitShortcut()
  const nav = useNavigate()
  useEffect(() => { initNative(() => nav(-1)) }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <HelpCtx.Provider value={{ open: () => setHelp(true), search: () => setSearch(true), reset: () => setReset(true), space: () => setSpace(true), chai: () => setChai(true) }}>
    <MotionConfig reducedMotion={prefs.calm ? 'always' : 'user'}>
      <div className="grain flex min-h-[100dvh] flex-col pt-[env(safe-area-inset-top)] pb-[calc(4.25rem+env(safe-area-inset-bottom))] lg:pb-0">
        <SmoothScroll /><FarRest /><Intro /><Cursor />
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-surface focus:px-4 focus:py-2">Skip to content</a>
        <Navbar />
        <main id="main" className="flex flex-1 flex-col">
          <Suspense fallback={<Loading />}>
          <AnimatePresence mode="wait">
            <Routes location={loc} key={loc.pathname}>
              <Route path="/" element={<PageTransition><Home /></PageTransition>} />
              <Route path="/helplines" element={<PageTransition><Helplines /></PageTransition>} />
              <Route path="/about" element={<PageTransition><About /></PageTransition>} />
              <Route path="/privacy" element={<PageTransition><Privacy /></PageTransition>} />
              <Route path="/evidence" element={<PageTransition><Evidence /></PageTransition>} />
              <Route path="/safe" element={<PageTransition><Safe /></PageTransition>} />
              <Route path="/someone" element={<PageTransition><Someone /></PageTransition>} />
              <Route path="/check" element={<PageTransition><Check /></PageTransition>} />
              <Route path="/family" element={<PageTransition><Family /></PageTransition>} />
              <Route path="/topics" element={<PageTransition><Topics /></PageTransition>} />
              <Route path="/topics/:id" element={<PageTransition><Topics /></PageTransition>} />
              <Route path="/care" element={<PageTransition><Care /></PageTransition>} />
              <Route path="/staff" element={<PageTransition><Staff /></PageTransition>} />
              <Route path="/progress" element={<PageTransition><Progress /></PageTransition>} />
              <Route path="/mirror" element={<PageTransition><Mirror /></PageTransition>} />
              <Route path="/sitting" element={<PageTransition><Sitting /></PageTransition>} />
              <Route path="/programs" element={<PageTransition><Programs /></PageTransition>} />
              <Route path="/programs/:id" element={<PageTransition><Programs /></PageTransition>} />
              {ROOMS.map(([path, Page]) => <Route key={path} path={path} element={<PageTransition><Page /></PageTransition>} />)}
              <Route path="*" element={<PageTransition><NotFound /></PageTransition>} />
            </Routes>
          </AnimatePresence>
          </Suspense>
        </main>
        <Footer />
        <MobileSafetyBar />
        {import.meta.env.VITE_ROUTER === 'memory' && <PreviewCallNote />}
        <Dock />
        <ReadingProgress />
        <Celebrate />
        <Island />
        <PullToBreathe />
        <WhatsNew />
        <NightNudge />
        <RouteCurtain />
        {(seen.search || search) && <Suspense fallback={null}><SearchPalette open={search} onClose={() => setSearch(false)} /></Suspense>}
        <HelpSheet open={help} onClose={() => setHelp(false)} />
        {(seen.reset || reset) && <Suspense fallback={null}><Reset open={reset} onClose={() => setReset(false)} /></Suspense>}
        {(seen.chai || chai) && <Suspense fallback={null}><Chai open={chai} onClose={() => setChai(false)} /></Suspense>}
        {(seen.space || space) && <Suspense fallback={null}><YourSpace open={space} onClose={() => setSpace(false)} /></Suspense>}
        <OfflineNote />
      </div>
    </MotionConfig>
    </HelpCtx.Provider>
  )
}
