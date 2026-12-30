import { nightRooms } from '../sections/nightRooms'
import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'motion/react'
import { useLocation } from 'react-router-dom'
import { arriveAt } from '../services/buddyMood'

const COLOR: Record<string, string> = {
  '/': '#e9b48c', '/understand': '#2f5d50', '/loop': '#b04a2e', '/toolkit': '#e9b48c', '/lifestyle': '#c9d3c6',
  '/community': '#1f3a33', '/companion': '#d49a4a', '/helplines': '#e4d5bd', '/about': '#e4d5bd', '/privacy': '#e4d5bd', '/evidence': '#e4d5bd',
  '/safe': '#0f1514', '/questions': '#2d4a63', '/articles': '#7b4a34', '/someone': '#e4d5bd', '/care': '#e4d5bd', '/topics': '#e4d5bd', '/topics/grief': '#3b4a6b', '/topics/trauma': '#5a3a2e',
  '/topics/ocd': '#2f4f5a', '/topics/baby': '#8a4f5e', '/topics/online': '#1f3a4d', '/topics/food': '#4b5a3a',
}

/* the room's name rides the curtain, so the pause between pages says where you are going */
const NAME: Record<string, string> = {
  '/': 'Home', '/understand': 'Understand', '/loop': 'The Loop', '/toolkit': 'Calm Toolkit', '/lifestyle': 'Daily Shifts',
  '/community': 'Community', '/companion': 'Support companion', '/helplines': 'Helplines', '/about': 'About', '/privacy': 'Privacy',
  '/evidence': 'Our sources', '/safe': 'You’re not alone', '/someone': 'Worried about someone', '/family': 'Talking with family',
  '/check': 'Mood and worry check', '/progress': 'Your progress', '/mirror': 'Your mirror', '/programs': 'Programs', '/topics': 'Deeper guides', '/questions': 'Questions people ask', '/articles': 'Articles', '/care': 'Your first visit', '/staff': 'Staff room',
}
const nameFor = (p: string) => NAME[p] ?? (p.startsWith('/understand/') ? 'Understand' : p.startsWith('/articles/') ? 'Articles' : p.startsWith('/programs/') ? 'Programs' : p.startsWith('/topics/') ? 'Deeper guides' : '')
const dark = (hex: string) => { const n = parseInt(hex.slice(1), 16); return ((n >> 16) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114) < 140 }

/* A card that leads to a page can hand over its shape: the curtain then grows out of the card itself. */
let from: { r: DOMRect; c: string; t: number } | null = null
export function morphFrom(el: Element, color: string) { from = { r: el.getBoundingClientRect(), c: color, t: performance.now() } }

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

const GROW = 'cubic-bezier(0.6, 0, 0.16, 1)'
/** A soft sweep in the next room's colour whenever you move between pages, or a morph out of the card you tapped.
    Two steps: the sheet covers the old page, the new page mounts underneath and settles, then the sheet lifts.
    The sweep moves by transform alone, so the GPU carries it even while the new page is being built. */
export function RouteCurtain() {
  const { pathname } = useLocation()
  const reduce = useReducedMotion()
  const first = useRef(true)
  const sheet = useRef<HTMLDivElement>(null), disc = useRef<HTMLSpanElement>(null), label = useRef<HTMLSpanElement>(null), crest = useRef<HTMLSpanElement>(null), wake = useRef<HTMLSpanElement>(null)

  // the companion's face takes on each room's colour as you arrive
  useEffect(() => { const t = setTimeout(() => arriveAt(pathname), first.current ? 600 : 450); return () => clearTimeout(t) }, [pathname])
  useEffect(() => {
    if (first.current) { first.current = false; return }
    const el = sheet.current, d = disc.current
    if (!el || !d || reduce) { from = null; return }
    const touch = document.documentElement.classList.contains('touch')
    const m = from && performance.now() - from.t < 900 && !touch ? from : null
    from = null
    let live = true
    const anims: Animation[] = []
    const run = (a: Animation) => { anims.push(a); return a }
    const bg = (document.documentElement.dataset.serene === 'night' ? nightRooms[pathname]?.bg : undefined) ?? m?.c ?? COLOR[pathname] ?? '#2f5d50'
    el.style.background = bg
    el.style.visibility = 'visible'
    const lb = label.current
    if (lb) { lb.textContent = nameFor(pathname); lb.style.color = dark(bg) ? '#f4ecdf' : '#1d2320'
      run(lb.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 0.9, transform: 'translateY(0)' }], { duration: 420, delay: m ? 440 : 200, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' })) }
    // out of a tapped card: the sheet starts at the card's own size and place and grows from there, so only the graphics chip works
    let small = ''
    if (m) {
      const w = el.offsetWidth || innerWidth, h = el.offsetHeight || innerHeight, r = m.r, sx = Math.max(0.02, r.width / w), sy = Math.max(0.02, r.height / h)
      small = `translate3d(${r.left + r.width / 2 - w / 2}px,${r.top + r.height / 2 - h / 2}px,0) scale(${sx},${sy})`
      run(el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, easing: 'ease-out', fill: 'forwards' }))
      run(el.animate([{ clipPath: `inset(0px round ${32 / sx}px / ${32 / sy}px)` }, { clipPath: 'inset(0px round 0px / 0px)' }], { duration: 720, easing: GROW, fill: 'forwards' }))
    }
    const cover = m
      ? run(el.animate([{ transform: small }, { transform: 'translate3d(0px,0px,0) scale(1,1)' }], { duration: 720, easing: GROW, fill: 'forwards' }))
      : run(el.animate([{ transform: 'translate3d(0,calc(100% + 12svh),0)' }, { transform: 'translate3d(0,0,0)' }], { duration: touch ? 460 : 540, easing: 'cubic-bezier(0.62, 0.02, 0.24, 1)', fill: 'forwards' }))
    // the edge that leads is a swell of water: it bulges as the sheet picks up speed and lies flat as it lands
    const swell = (cap: HTMLElement | null, ms: number) => { if (cap) run(cap.animate([{ transform: 'scaleY(.35)' }, { transform: 'scaleY(1)', offset: 0.45 }, { transform: 'scaleY(.35)' }], { duration: ms, easing: 'ease-in-out', fill: 'forwards' })) }
    if (!m) swell(crest.current, touch ? 460 : 540)
    run(d.animate([{ transform: 'scale(.5)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 420, delay: m ? 380 : 120, easing: 'ease-out', fill: 'forwards' }))
    cover.finished.then(() => Promise.all([whenReady(pathname, 1500), new Promise((r) => setTimeout(r, 120))])).then(() => quiet(320)).then(frames).then(() => {
      if (!live) return
      run(d.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(.7)', opacity: 0 }], { duration: 260, easing: 'ease-in', fill: 'forwards' }))
      if (lb) run(lb.animate([{ opacity: 0.9, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(-8px)' }], { duration: 240, easing: 'ease-in', fill: 'forwards' }))
      swell(wake.current, touch ? 640 : 760)
      const lift = run(el.animate([{ clipPath: 'none', transform: 'translate3d(0,0,0)' }, { clipPath: 'none', transform: 'translate3d(0,calc(-100% - 12svh),0)' }], { duration: touch ? 640 : 760, easing: 'cubic-bezier(0.66, 0, 0.22, 1)', fill: 'forwards' }))
      return lift.finished
    }).then(() => { if (live) { el.style.visibility = 'hidden'; anims.forEach((a) => a.cancel()) } }, () => {})
    return () => { live = false; anims.forEach((a) => a.cancel()); el.style.visibility = 'hidden' }
  }, [pathname, reduce])

  return (
    <div ref={sheet} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[70] grid place-items-center will-change-transform" style={{ visibility: 'hidden', transform: 'translate3d(0,calc(100% + 12svh),0)' }}>
      <span ref={crest} className="absolute -top-[11svh] left-[-8%] h-[22svh] w-[116%] rounded-[50%] bg-inherit" />
      <span ref={wake} className="absolute -bottom-[11svh] left-[-8%] h-[22svh] w-[116%] rounded-[50%] bg-inherit" />
      <span className="relative flex flex-col items-center gap-5">
        <span ref={disc} className="h-14 w-14 rounded-full bg-[var(--disc)] [html:not(.touch)_&]:shadow-[0_0_60px_10px_var(--disc-halo)]" style={{ opacity: 0 }} />
        <span ref={label} className="serif ital text-[1.6rem] leading-none sm:text-[2rem]" style={{ opacity: 0 }} />
      </span>
    </div>
  )
}
