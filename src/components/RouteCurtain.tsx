import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useLocation } from 'react-router-dom'

const COLOR: Record<string, string> = {
  '/': '#e9b48c', '/understand': '#2f5d50', '/loop': '#b04a2e', '/toolkit': '#e9b48c', '/lifestyle': '#c9d3c6',
  '/community': '#1f3a33', '/companion': '#d49a4a', '/helplines': '#e4d5bd', '/about': '#e4d5bd', '/privacy': '#e4d5bd', '/evidence': '#e4d5bd',
  '/safe': '#0f1514', '/someone': '#e4d5bd',
}

/* A card that leads to a page can hand over its shape: the curtain then grows out of the card itself. */
let from: { r: DOMRect; c: string; t: number } | null = null
export function morphFrom(el: Element, color: string) { from = { r: el.getBoundingClientRect(), c: color, t: performance.now() } }
const inset = (r: DOMRect, round: number) => `inset(${Math.max(0, r.top)}px ${Math.max(0, innerWidth - r.right)}px ${Math.max(0, innerHeight - r.bottom)}px ${Math.max(0, r.left)}px round ${round}px)`

/** A soft sweep in the next room's colour whenever you move between pages, or a morph out of the card you tapped. */
export function RouteCurtain() {
  const { pathname } = useLocation()
  const reduce = useReducedMotion()
  const first = useRef(true)
  const [k, setK] = useState(0)
  const [m, setM] = useState<{ r: DOMRect; c: string } | null>(null)
  useEffect(() => {
    if (first.current) { first.current = false; return }
    setM(from && performance.now() - from.t < 900 ? { r: from.r, c: from.c } : null); from = null
    setK((x) => x + 1)
  }, [pathname])
  if (reduce) return null
  return (
    <AnimatePresence>
      {k > 0 && (
        <motion.div key={k} aria-hidden className="pointer-events-none fixed inset-0 z-[70]"
          initial={{ clipPath: m ? inset(m.r, 32) : 'inset(100% 0% 0% 0% round 0px)' }}
          animate={{ clipPath: m
            ? [inset(m.r, 32), 'inset(0px 0px 0px 0px round 0px)', 'inset(0px 0px 0px 0px round 0px)', `inset(0px 0px ${innerHeight}px 0px round 0px)`]
            : ['inset(100% 0% 0% 0% round 0px)', 'inset(0% 0% 0% 0% round 0px)', 'inset(0% 0% 0% 0% round 0px)', 'inset(0% 0% 100% 0% round 0px)'] }}
          transition={{ duration: m ? 1.3 : 1.15, times: m ? [0, 0.42, 0.58, 1] : [0, 0.38, 0.55, 1], ease: [0.76, 0, 0.24, 1] }}
          style={{ background: m?.c ?? COLOR[pathname] ?? '#2f5d50' }}
          onAnimationComplete={() => setK(0)}>
          <div className="grid h-full place-items-center">
            <motion.span className="h-14 w-14 rounded-full bg-[var(--disc)] shadow-[0_0_60px_10px_var(--disc-halo)]" initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: [0.4, 1, 1, 0.6], opacity: [0, 1, 1, 0] }} transition={{ duration: 1.15, times: [0, 0.4, 0.55, 0.8] }} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
