import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'motion/react'
import { useLocation } from 'react-router-dom'
import { arriveAt } from '../services/buddyMood'

const COLOR: Record<string, string> = {
  '/': '#e9b48c', '/understand': '#2f5d50', '/loop': '#b04a2e', '/toolkit': '#e9b48c', '/lifestyle': '#c9d3c6',
  '/community': '#1f3a33', '/companion': '#d49a4a', '/helplines': '#e4d5bd', '/about': '#e4d5bd', '/privacy': '#e4d5bd', '/evidence': '#e4d5bd',
  '/safe': '#0f1514', '/someone': '#e4d5bd',
}

/* A card that leads to a page can hand over its shape: the curtain then grows out of the card itself. */
let from: { r: DOMRect; c: string; t: number } | null = null
export function morphFrom(el: Element, color: string) { from = { r: el.getBoundingClientRect(), c: color, t: performance.now() } }
const inset = (r: DOMRect, round: number) => `inset(${Math.max(0, r.top)}px ${Math.max(0, innerWidth - r.right)}px ${Math.max(0, innerHeight - r.bottom)}px ${Math.max(0, r.left)}px round ${round}px)`
const EASE = 'cubic-bezier(0.76, 0, 0.24, 1)'

/** A soft sweep in the next room's colour whenever you move between pages, or a morph out of the card you tapped.
    It runs on the browser's own animation engine, so the new page can load underneath without making it stutter.
    Phones get a sliding sheet (moved by the GPU alone); larger screens get the wipe and the card morph. */
export function RouteCurtain() {
  const { pathname } = useLocation()
  const reduce = useReducedMotion()
  const first = useRef(true)
  const sheet = useRef<HTMLDivElement>(null), disc = useRef<HTMLSpanElement>(null)

  // the companion's face takes on each room's colour as you arrive
  useEffect(() => { const t = setTimeout(() => arriveAt(pathname), first.current ? 600 : 450); return () => clearTimeout(t) }, [pathname])
  useEffect(() => {
    if (first.current) { first.current = false; return }
    const el = sheet.current, d = disc.current
    if (!el || !d || reduce) { from = null; return }
    const touch = document.documentElement.classList.contains('touch')
    const m = from && performance.now() - from.t < 900 && !touch ? from : null
    from = null
    el.style.background = m?.c ?? COLOR[pathname] ?? '#2f5d50'
    el.style.visibility = 'visible'
    let a: Animation
    if (touch) {
      el.style.clipPath = 'none'
      a = el.animate(
        [{ transform: 'translate3d(0,100%,0)' }, { transform: 'translate3d(0,0,0)', offset: 0.4 }, { transform: 'translate3d(0,0,0)', offset: 0.55 }, { transform: 'translate3d(0,-100%,0)' }],
        { duration: 950, easing: EASE },
      )
    } else {
      el.style.transform = 'none'
      a = el.animate(m
        ? [{ clipPath: inset(m.r, 32) }, { clipPath: 'inset(0px 0px 0px 0px round 0px)', offset: 0.42 }, { clipPath: 'inset(0px 0px 0px 0px round 0px)', offset: 0.58 }, { clipPath: `inset(0px 0px ${innerHeight}px 0px round 0px)` }]
        : [{ clipPath: 'inset(100% 0% 0% 0% round 0px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', offset: 0.38 }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', offset: 0.55 }, { clipPath: 'inset(0% 0% 100% 0% round 0px)' }],
        { duration: m ? 1300 : 1150, easing: EASE })
    }
    d.animate([{ transform: 'scale(.4)', opacity: 0 }, { transform: 'scale(1)', opacity: 1, offset: 0.4 }, { transform: 'scale(1)', opacity: 1, offset: 0.55 }, { transform: 'scale(.6)', opacity: 0, offset: 0.8 }, { transform: 'scale(.6)', opacity: 0 }],
      { duration: touch ? 950 : 1150, easing: 'ease-in-out' })
    a.finished.then(() => { el.style.visibility = 'hidden' }, () => {})
    return () => { a.cancel(); el.style.visibility = 'hidden' }
  }, [pathname, reduce])

  return (
    <div ref={sheet} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[70] grid place-items-center will-change-transform" style={{ visibility: 'hidden' }}>
      <span ref={disc} className="h-14 w-14 rounded-full bg-[var(--disc)] [html:not(.touch)_&]:shadow-[0_0_60px_10px_var(--disc-halo)]" />
    </div>
  )
}
