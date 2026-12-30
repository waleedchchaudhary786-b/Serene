import { motion, useMotionValueEvent, useReducedMotion, useSpring } from 'motion/react'
import { pageEnd, useScroll } from '../utils/scroll'
import { practise } from '../services/practice'
import { useLocation } from 'react-router-dom'

/** A thin line under the navbar that fills as you read a page, so long guides feel finite.
    It only moves a transform, so it costs nothing while scrolling. Hidden on the home page and the crisis page. */
export function ReadingProgress() {
  const { pathname } = useLocation()
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 26, restDelta: 0.001 })
  // reaching the end of a long guide counts as practice ("Reading a page"), once a day
  const READ = ['/understand', '/loop', '/lifestyle', '/family', '/someone', '/evidence', '/toolkit', '/care']
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    if (v > 0.92 && (READ.includes(pathname) || /^\/(topics|understand|articles)\//.test(pathname)) && pageEnd() > innerHeight * 2) practise('read')
  })
  // Understand already has its own progress line
  if (pathname === '/' || pathname === '/safe' || pathname.startsWith('/understand')) return null
  return (
    <motion.div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-[env(safe-area-inset-top)] z-[60] h-[3px] origin-left bg-accent/80 rtl:origin-right"
      style={{ scaleX: reduce ? scrollYProgress : scaleX, willChange: 'transform' }} />
  )
}
