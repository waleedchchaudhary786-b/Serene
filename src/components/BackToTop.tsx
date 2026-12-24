import { useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useSpring } from 'motion/react'
import { useScroll } from '../utils/scroll'
import { ArrowUp } from 'lucide-react'
import { scrollToTop } from './SmoothScroll'
import { EXHALE, useMedia } from '../utils/motion'
import { ChatBuddy } from './chat/Buddy'

/** Bottom-right button back to the top. Its ring fills as you scroll down the page. */
export function Dock() {
  // the chat companion and the back-to-top button share one corner; the chat slides aside when the arrow appears
  return (
    <div className="dock pointer-events-none fixed right-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-40 flex items-center gap-3 lg:right-6 lg:bottom-6 [&>*]:pointer-events-auto">
      <ChatBuddy />
      <BackToTop />
    </div>
  )
}

export function BackToTop() {
  const { scrollY, scrollYProgress } = useScroll()
  const [show, setShow] = useState(false)
  // On phones the arrow sits over the text, so it only comes out when you start scrolling back up (the way people
  // reach for "top"), and tucks away again as you read on down. Computers keep it out past the first screen.
  const touch = useMedia('(pointer: coarse)')
  const last = useRef(0)
  useMotionValueEvent(scrollY, 'change', (v) => {
    const d = v - last.current
    if (!touch) setShow(v > 700)
    else if (v < 700) setShow(false)
    else if (d < -6) setShow(true)
    else if (d > 6) setShow(false)
    if (Math.abs(d) > 6) last.current = v
  })
  const ring = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })
  return (
    <AnimatePresence>
      {show && (
        <motion.button key="top" type="button" onClick={() => scrollToTop(true)} aria-label="Back to top"
          initial={{ opacity: 0, scale: 0.6, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.6, y: 20 }}
          whileHover={{ y: -4 }} whileTap={{ scale: 0.92 }} transition={{ duration: 0.5, ease: EXHALE }}
          className="group relative grid h-14 w-14 place-items-center rounded-full border border-line bg-surface/85 text-ink shadow-[0_14px_40px_-16px_rgba(20,25,22,0.45)] backdrop-blur-md">
          <svg viewBox="0 0 56 56" className="absolute inset-0 -rotate-90" aria-hidden="true">
            <motion.circle cx="28" cy="28" r="25" fill="none" stroke="var(--glow)" strokeWidth="2.5" strokeLinecap="round" style={{ pathLength: ring }} />
          </svg>
          <ArrowUp size={19} className="transition-transform duration-500 group-hover:-translate-y-0.5" />
        </motion.button>
      )}
    </AnimatePresence>
  )
}
