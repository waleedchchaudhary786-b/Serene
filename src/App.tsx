import { useEffect, useState } from 'react'
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { initNative } from './native'
import { AnimatePresence } from 'motion/react'
import { Navbar } from './components/Navbar'
import { Footer } from './components/Footer'
import { MobileSafetyBar } from './components/MobileSafetyBar'
import { HelpSheet } from './components/HelpSheet'
import { HelpCtx } from './components/HelpContext'
import { useQuickExitShortcut } from './components/QuickExit'
import { PageTransition } from './utils/motion'
import { SmoothScroll } from './components/SmoothScroll'
import { Cursor } from './components/Cursor'
import { Intro } from './components/Intro'
import { BackToTop } from './components/BackToTop'
import { NightNudge } from './components/NightNudge'
import { RouteCurtain } from './components/RouteCurtain'
import { SearchPalette, useSearchShortcut } from './components/Search'
import Home from './pages/Home'
import Helplines from './pages/Helplines'
import About from './pages/About'
import Privacy from './pages/Privacy'
import Soon from './pages/Soon'
import Understand from './pages/Understand'
import Loop from './pages/Loop'
import Toolkit from './pages/Toolkit'
import Lifestyle from './pages/Lifestyle'
import Community from './pages/Community'
import Companion from './pages/Companion'
import Evidence from './pages/Evidence'

const ROOMS = [
  ['/understand', Understand], ['/loop', Loop], ['/toolkit', Toolkit],
  ['/lifestyle', Lifestyle], ['/community', Community], ['/companion', Companion],
] as const

export default function App() {
  const [help, setHelp] = useState(false)
  const [search, setSearch] = useState(false)
  useSearchShortcut(() => setSearch(true))
  const loc = useLocation()
  useQuickExitShortcut()
  const nav = useNavigate()
  useEffect(() => { initNative(() => nav(-1)) }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <HelpCtx.Provider value={{ open: () => setHelp(true), search: () => setSearch(true) }}>
      <div className="grain flex min-h-[100dvh] flex-col pt-[env(safe-area-inset-top)] pb-[calc(4.25rem+env(safe-area-inset-bottom))] lg:pb-0">
        <SmoothScroll /><Intro /><Cursor />
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-surface focus:px-4 focus:py-2">Skip to content</a>
        <Navbar />
        <main id="main" className="flex flex-1 flex-col">
          <AnimatePresence mode="wait">
            <Routes location={loc} key={loc.pathname}>
              <Route path="/" element={<PageTransition><Home /></PageTransition>} />
              <Route path="/helplines" element={<PageTransition><Helplines /></PageTransition>} />
              <Route path="/about" element={<PageTransition><About /></PageTransition>} />
              <Route path="/privacy" element={<PageTransition><Privacy /></PageTransition>} />
              <Route path="/evidence" element={<PageTransition><Evidence /></PageTransition>} />
              {ROOMS.map(([path, Page]) => <Route key={path} path={path} element={<PageTransition><Page /></PageTransition>} />)}
              <Route path="*" element={<PageTransition><Soon index="§" label="Not found" title="This page drifted off" purpose="The link may be old. Everything that matters is in the menu above." /></PageTransition>} />
            </Routes>
          </AnimatePresence>
        </main>
        <Footer />
        <MobileSafetyBar />
        <BackToTop />
        <NightNudge />
        <RouteCurtain />
        <SearchPalette open={search} onClose={() => setSearch(false)} />
        <HelpSheet open={help} onClose={() => setHelp(false)} />
      </div>
    </HelpCtx.Provider>
  )
}
