import { useState } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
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
import Home from './pages/Home'
import Helplines from './pages/Helplines'
import About from './pages/About'
import Soon from './pages/Soon'

const SOON = [
  ['/understand', '01', 'Understand', 'Understand', 'Clear, stigma-free guides to suicidal thoughts, anxiety and sleep loss.'],
  ['/loop', '02', 'The Loop', 'The mind–sleep–stress loop', 'See how worry, bad nights and pressure feed each other, and where to break the cycle.'],
  ['/toolkit', '03', 'Calm Toolkit', 'Calm toolkit', 'Breathing, grounding and a brain dump that never leaves your device.'],
  ['/lifestyle', '04', 'Daily Shifts', 'Daily shifts', 'Small habits sorted by how much energy you have today.'],
  ['/community', '05', 'Community', 'Community reflections', 'Small wins and a weekly check-in, gently moderated.'],
  ['/companion', '◌', 'Companion', 'Support companion', 'A reflective listening space. Not a therapist, and helplines are always one tap away.'],
] as const

export default function App() {
  const [help, setHelp] = useState(false)
  const loc = useLocation()
  useQuickExitShortcut()

  return (
    <HelpCtx.Provider value={{ open: () => setHelp(true) }}>
      <div className="grain flex min-h-[100dvh] flex-col pb-[calc(4.25rem+env(safe-area-inset-bottom))] lg:pb-0">
        <SmoothScroll /><Intro /><Cursor />
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-surface focus:px-4 focus:py-2">Skip to content</a>
        <Navbar />
        <main id="main" className="flex flex-1 flex-col">
          <AnimatePresence mode="wait">
            <Routes location={loc} key={loc.pathname}>
              <Route path="/" element={<PageTransition><Home /></PageTransition>} />
              <Route path="/helplines" element={<PageTransition><Helplines /></PageTransition>} />
              <Route path="/about" element={<PageTransition><About /></PageTransition>} />
              {SOON.map(([path, index, label, title, purpose]) => (
                <Route key={path} path={path} element={<PageTransition><Soon index={index} label={label} title={title} purpose={purpose} /></PageTransition>} />
              ))}
              <Route path="*" element={<PageTransition><Soon index="§" label="Not found" title="This page drifted off" purpose="The link may be old. Everything that matters is in the menu above." /></PageTransition>} />
            </Routes>
          </AnimatePresence>
        </main>
        <Footer />
        <MobileSafetyBar />
        <HelpSheet open={help} onClose={() => setHelp(false)} />
      </div>
    </HelpCtx.Provider>
  )
}
