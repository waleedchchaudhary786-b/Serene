/* Scroll-linked movement for the whole site, from one listener.

   motion's own useScroll asks the browser to lay the page out again on every frame, once for every element that follows
   the scroll, whether or not it is on screen. On a phone that was the largest cost of scrolling near the end of a page.
   Here each element's place is measured once and again only when the page changes size; while scrolling, one number is
   read and the rest is arithmetic. Elements that are off screen are skipped. Same names and values as motion's. */
import { motionValue, type MotionValue } from 'motion/react'
import { useEffect, useLayoutEffect, useState, type RefObject } from 'react'

type Edge = 'start' | 'end'
type Offset = [`${Edge} ${Edge}`, `${Edge} ${Edge}`]
type Item = { el: Element | null; offset: Offset; p: MotionValue<number>; a: number; b: number }

const scrollY = motionValue(0), whole = motionValue(0)
const items = new Set<Item>(), stills = new Set<() => void>()
let users = 0, max = 1, y = 0, busy = false, idle = 0, ro: ResizeObserver | null = null, due = 0

/* Asking for scrollY makes the browser finish laying the page out first. A scroll timeline already knows how far down the
   page is, as a percentage, and answers without that; browsers without one are asked the ordinary way. */
type Line = { currentTime: { value: number } | null }
const Timeline = (globalThis as { ScrollTimeline?: new (o: object) => Line }).ScrollTimeline
let line: Line | null = null, room = 1
const where = () => { const p = line?.currentTime?.value; return typeof p === 'number' ? (p / 100) * room : window.scrollY }

const top = (el: HTMLElement) => { let t = 0, e: HTMLElement | null = el; while (e) { t += e.offsetTop; e = e.offsetParent as HTMLElement | null } return t }
function measure() {
  due = 0
  const view = innerHeight
  max = Math.max(1, document.documentElement.scrollHeight - view); room = document.documentElement.scrollHeight - document.documentElement.clientHeight
  for (const i of items) {
    const el = i.el as HTMLElement | null
    if (!el?.isConnected) continue
    const t = top(el), h = el.offsetHeight
    const at = (o: string) => { const [e, v] = o.split(' '); return t + (e === 'end' ? h : 0) - (v === 'end' ? view : 0) }
    i.a = at(i.offset[0]); i.b = at(i.offset[1])
  }
  y = window.scrollY; write()
}
/** How far down the page can go, without asking the browser to measure it. */
export const pageEnd = () => max
const again = () => { if (!due) due = requestAnimationFrame(measure) }
function write() {
  scrollY.set(y); whole.set(Math.min(1, Math.max(0, y / max)))
  for (const i of items) { const v = i.b === i.a ? 0 : Math.min(1, Math.max(0, (y - i.a) / (i.b - i.a))); if (v !== i.p.get()) i.p.set(v) }
}
function settle() { busy = false; y = window.scrollY; write(); const run = [...stills]; stills.clear(); run.forEach((f) => f()) }
function onScroll() {
  y = where(); write(); busy = true
  clearTimeout(idle); idle = window.setTimeout(settle, 110)
}
function join() {
  if (users++) return
  try { if (Timeline) line = new Timeline({ source: document.documentElement }) } catch { line = null }
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', again)
  if (typeof ResizeObserver !== 'undefined') { ro = new ResizeObserver(again); ro.observe(document.body) }
}
function leave() {
  if (--users) return
  removeEventListener('scroll', onScroll); removeEventListener('resize', again); ro?.disconnect(); ro = null
}

/** Runs once the page has come to rest, or now if it is not moving. Returns a way to change your mind. */
export function whenStill(f: () => void) {
  if (!busy) { f(); return () => {} }
  stills.add(f); return () => { stills.delete(f) }
}

export function useScroll(opts?: { target: RefObject<Element | null>; offset: Offset }) {
  const [p] = useState(() => (opts ? motionValue(0) : whole))
  useLayoutEffect(() => {
    join()
    let item: Item | null = null
    if (opts) items.add((item = { el: opts.target.current, offset: opts.offset, p, a: 0, b: 1 }))
    measure()
    return () => { if (item) items.delete(item); leave() }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  // fonts and pictures that arrive late move things without changing the page's own size
  useEffect(() => { const t = setTimeout(again, 900); return () => clearTimeout(t) }, [])
  return { scrollY, scrollYProgress: p }
}
