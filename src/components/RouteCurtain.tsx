import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useLocation } from 'react-router-dom'

const COLOR: Record<string, string> = {
  '/': '#e9b48c', '/understand': '#2f5d50', '/loop': '#b04a2e', '/toolkit': '#e9b48c', '/lifestyle': '#c9d3c6',
  '/community': '#1f3a33', '/companion': '#d49a4a', '/helplines': '#e4d5bd', '/about': '#e4d5bd', '/privacy': '#e4d5bd', '/evidence': '#e4d5bd',
}

/** A soft sweep in the next room's colour whenever you move between pages. */
export function RouteCurtain() {
  const { pathname } = useLocation()
  const reduce = useReducedMotion()
  const first = useRef(true)
  const [k, setK] = useState(0)
  useEffect(() => { if (first.current) { first.current = false; return } setK((x) => x + 1) }, [pathname])
  if (reduce) return null
  return (
    <AnimatePresence>
      {k > 0 && (
        <motion.div key={k} aria-hidden className="pointer-events-none fixed inset-0 z-[70]"
          initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
          animate={{ clipPath: ['inset(100% 0% 0% 0%)', 'inset(0% 0% 0% 0%)', 'inset(0% 0% 0% 0%)', 'inset(0% 0% 100% 0%)'] }}
          transition={{ duration: 1.15, times: [0, 0.38, 0.55, 1], ease: [0.76, 0, 0.24, 1] }}
          style={{ background: COLOR[pathname] ?? '#2f5d50' }}
          onAnimationComplete={() => setK(0)}>
          <div className="grid h-full place-items-center">
            <motion.span className="h-14 w-14 rounded-full bg-[var(--disc)] shadow-[0_0_60px_10px_var(--disc-halo)]" initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: [0.4, 1, 1, 0.6], opacity: [0, 1, 1, 0] }} transition={{ duration: 1.15, times: [0, 0.4, 0.55, 0.8] }} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
