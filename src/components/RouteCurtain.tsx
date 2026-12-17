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

/* The new page says when it has mounted, so the curtain only lifts once there is something calm to show. */
let readyAt = ''
const waiters = new Set<() => void>()
export function pageReady(path: string) { readyAt = path; [...waiters].forEach((f) => f()) }
const whenReady = (path: string, max: number) => new Promise<void>((res) => {
  if (readyAt === path) return res()
  const t = setTimeout(done, max)
  const check = () => { if (readyAt === path) done() }
  function done() { clearTimeout(t); waiters.delete(check); res() }
  waiters.add(check)
})
const frames = () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())))
/* the new page's own setup (effects, images, fonts) runs just after it mounts; lifting during that work dropped frames,
   so the sheet waits for the first quiet moment, never more than a third of a second */
const quiet = (max: number) => new Promise<void>((r) => {
  const ric = (window as unknown as { requestIdleCallback?: (f: () => void, o: { timeout: number }) => number }).requestIdleCallback
  if (ric) ric(() => r(), { timeout: max }); else setTimeout(r, 60)
})

/** A soft sweep in the next room's colour whenever you move between pages, or a morph out of the card you tapped on
    a larger screen. The look is the original one: the colour rises from the bottom with a glowing disc held still in the
    middle, then clears upward. It runs in two steps so it stays smooth: the sweep covers the old page, the new page is
    built underneath, and the sweep only clears once the page is ready and the browser has a quiet moment. Both steps move
    by transform alone (the disc is counter-moved so it stays put), which the GPU carries without the page's help. */
export function RouteCurtain() {
  const { pathname } = useLocation()
  const reduce = useReducedMotion()
  const first = useRef(true)
  const sheet = useRef<HTMLDivElement>(null), inner = useRef<HTMLSpanElement>(null), disc = useRef<HTMLSpanElement>(null)

  // the companion's face takes on each room's colour as you arrive
  useEffect(() => { const t = setTimeout(() => arriveAt(pathname), first.current ? 600 : 450); return () => clearTimeout(t) }, [pathname])
  useEffect(() => {
    if (first.current) { first.current = false; return }
    const el = sheet.current, w = inner.current, d = disc.current
    if (!el || !w || !d || reduce) { from = null; return }
    const touch = document.documentElement.classList.contains('touch')
    const m = from && performance.now() - from.t < 900 && !touch ? from : null
    from = null
    let live = true
    const anims: Animation[] = []
    const run = (a: Animation) => { anims.push(a); return a }
    el.style.background = m?.c ?? COLOR[pathname] ?? '#2f5d50'
    el.style.visibility = 'visible'
    const IN = touch ? 380 : 440, HOLD = touch ? 140 : 190, OUT = touch ? 440 : 540
    const at = (y: number) => `translate3d(0,${y}%,0)`
    const cover = m
      ? run(el.animate([{ clipPath: inset(m.r, 32), transform: at(0) }, { clipPath: 'inset(0px 0px 0px 0px round 0px)', transform: at(0) }], { duration: 520, easing: EASE, fill: 'forwards' }))
      : run(el.animate([{ clipPath: 'none', transform: at(100) }, { clipPath: 'none', transform: at(0) }], { duration: IN, easing: EASE, fill: 'forwards' }))
    if (!m) run(w.animate([{ transform: at(-100) }, { transform: at(0) }], { duration: IN, easing: EASE, fill: 'forwards' }))
    run(d.animate([{ transform: 'scale(.4)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: m ? 520 : IN, easing: 'ease-out', fill: 'forwards' }))
    cover.finished
      .then(() => Promise.all([whenReady(pathname, 1500), new Promise((r) => setTimeout(r, HOLD))]))
      .then(() => quiet(320)).then(frames).then(() => {
        if (!live) return
        el.style.clipPath = 'none'
        run(d.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(.6)', opacity: 0 }], { duration: OUT * 0.6, easing: 'ease-in', fill: 'forwards' }))
        run(w.animate([{ transform: at(0) }, { transform: at(100) }], { duration: OUT, easing: EASE, fill: 'forwards' }))
        return run(el.animate([{ clipPath: 'none', transform: at(0) }, { clipPath: 'none', transform: at(-100) }], { duration: OUT, easing: EASE, fill: 'forwards' })).finished
      })
      .then(() => { if (live) { el.style.visibility = 'hidden'; anims.forEach((a) => a.cancel()) } }, () => {})
    return () => { live = false; anims.forEach((a) => a.cancel()); el.style.visibility = 'hidden' }
  }, [pathname, reduce])

  return (
    <div ref={sheet} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[70] overflow-hidden will-change-transform" style={{ visibility: 'hidden', transform: 'translate3d(0,100%,0)' }}>
      <span ref={inner} className="absolute inset-0 grid place-items-center will-change-transform">
        <span ref={disc} className="h-14 w-14 rounded-full bg-[var(--disc)] [html:not(.touch)_&]:shadow-[0_0_60px_10px_var(--disc-halo)]" style={{ opacity: 0 }} />
      </span>
    </div>
  )
}
