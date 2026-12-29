/* Lets every endless CSS loop on the site rest while nobody can see it.

   A lantern that swings, a cloud that drifts, a flame: each asks the browser for work on every frame, on screen or not. Pages
   had to remember to pause their own, and many small drawings did not. Here the browser tells us whenever a CSS animation
   starts. If it is an endless one, its drawing is watched, and while it is well off screen it holds its place
   (the [data-zz] rule in index.css). It carries on from there before it comes back into view, so it looks the same. */
import { stage, watch } from './loop'
import { whenStill } from './scroll'

const quiet = (f: () => void) => { if ('requestIdleCallback' in window) requestIdleCallback(f, { timeout: 1500 }); else setTimeout(f, 60) }

export function initSleep() {
  if (typeof IntersectionObserver === 'undefined') return
  const known = new WeakSet<Element>(), fresh = new Map<Element, boolean>(), stages = new Map<Element, { parts: Set<Element>; stop: () => void; on: boolean }>()
  let due = false
  const sort = () => {
    due = false
    const found: [Element, Element][] = []
    // look first, change afterwards, so the browser measures the page once
    for (const [el, pseudo] of fresh) {
      if (known.has(el) || !el.isConnected) continue
      if (el.getAnimations({ subtree: pseudo }).some((a) => a instanceof CSSAnimation && (a.effect as KeyframeEffect | null)?.target === el && a.effect?.getTiming().iterations === Infinity)) found.push([el, stage(el)])
    }
    fresh.clear()
    // drawings that have left the page
    for (const [s, x] of stages) if (!s.isConnected) { x.stop(); stages.delete(s) }
    for (const [el, s] of found) {
      known.add(el)
      let x = stages.get(s)
      if (!x) {
        const mine = { parts: new Set<Element>(), on: true, stop: () => {} }
        stages.set(s, (x = mine))
        mine.stop = watch(s, (on) => { if (on === mine.on) return; mine.on = on; mine.parts.forEach((p) => p.toggleAttribute('data-zz', !on)) })
      }
      x.parts.add(el); if (!x.on) el.toggleAttribute('data-zz', true)
    }
  }
  document.addEventListener('animationstart', (e) => {
    const el = e.target as Element
    if (known.has(el) || !(el instanceof Element)) return
    fresh.set(el, fresh.get(el) || !!e.pseudoElement)
    if (!due) { due = true; setTimeout(() => whenStill(() => quiet(sort)), 120) }
  }, true)
}
