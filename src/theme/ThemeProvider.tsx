import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { syncStatusBar } from '../native'

export type Theme = 'day' | 'night'
type Ctx = { theme: Theme; toggle: (origin?: { x: number; y: number }) => void }
const ThemeCtx = createContext<Ctx>({ theme: 'day', toggle: () => {} })

// set before the first paint by the small script in index.html; read once, after that the state below is the only truth
const read = (): Theme => (document.documentElement.dataset.serene === 'night' ? 'night' : 'day')

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(read)
  const now = useRef(theme)

  useEffect(() => {
    const root = document.documentElement
    root.dataset.serene = theme
    const meta = document.querySelector('meta[name="theme-color"]')
    meta?.setAttribute('content', theme === 'night' ? '#121514' : '#F1E9DA')
    syncStatusBar(theme)
    try { localStorage.setItem('sukoon-theme', theme) } catch { /* private mode */ }
  }, [theme])

  const toggle = useCallback((origin?: { x: number; y: number }) => {
    const next: Theme = now.current === 'night' ? 'day' : 'night'
    now.current = next
    const root = document.documentElement
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || root.classList.contains('calm')
    const touch = root.classList.contains('touch')
    const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void>; finished: Promise<void> } }
    // the reveal grows from the toggle (top right if there is no toggle to grow from) until it covers the whole screen
    const o = origin ?? { x: innerWidth - 48, y: 40 }
    const r = Math.hypot(Math.max(o.x, innerWidth - o.x), Math.max(o.y, innerHeight - o.y))
    const circle = [`circle(0px at ${o.x}px ${o.y}px)`, `circle(${r}px at ${o.x}px ${o.y}px)`]
    const ease = 'cubic-bezier(0.22, 1, 0.36, 1)'
    // Hundreds of elements would otherwise each fade their own colours at once, which is what made the switch stutter.
    // The whole page changes in a single step instead, and only the reveal moves.
    root.classList.add('theming')
    const done = () => requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('theming')))
    const swap = () => flushSync(() => setTheme(next))

    if (!doc.startViewTransition) {
      // No view transitions (older iPhones and Android WebViews): a veil in the new colour spreads from the toggle
      // (or simply fades in, with reduced motion), the theme swaps underneath it, then the veil melts away.
      const veil = document.createElement('div')
      veil.style.cssText = `position:fixed;inset:0;z-index:2147483646;pointer-events:none;background:${next === 'night' ? '#121514' : '#F1E9DA'};will-change:clip-path,opacity`
      document.body.appendChild(veil)
      const grow = reduce
        ? veil.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'ease-out', fill: 'forwards' })
        : veil.animate([{ clipPath: circle[0] }, { clipPath: circle[1] }], { duration: touch ? 560 : 700, easing: ease, fill: 'forwards' })
      grow.finished.then(() => {
        swap()
        veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 360, easing: 'ease-in', fill: 'forwards' }).finished.then(() => { veil.remove(); done() })
      }, () => { swap(); veil.remove(); done() })
      return
    }

    const vt = doc.startViewTransition(swap)
    vt.ready.then(() => {
      if (reduce) {
        // reduced motion: nothing travels, the new colours simply fade in
        root.animate({ opacity: [0, 1] }, { duration: 360, easing: 'linear', pseudoElement: '::view-transition-new(root)' })
        return
      }
      // Dusk on every screen: the new theme spreads outward from the toggle like light changing in a room.
      // The page underneath is a frozen snapshot while this runs, so it stays smooth on phones as well.
      root.animate({ clipPath: circle }, { duration: touch ? 760 : 900, easing: ease, pseudoElement: '::view-transition-new(root)' })
    }).catch(() => {})
    vt.finished.then(done, done)
  }, [])

  return <ThemeCtx.Provider value={{ theme, toggle }}>{children}</ThemeCtx.Provider>
}

export const useTheme = () => useContext(ThemeCtx)
