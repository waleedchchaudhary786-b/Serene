import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { syncStatusBar } from '../native'

export type Theme = 'day' | 'night'
type Ctx = { theme: Theme; toggle: (origin?: { x: number; y: number }) => void }
const ThemeCtx = createContext<Ctx>({ theme: 'day', toggle: () => {} })

const read = (): Theme => (document.documentElement.dataset.theme === 'night' ? 'night' : 'day')

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(read)

  useEffect(() => {
    const root = document.documentElement
    root.dataset.theme = theme
    const meta = document.querySelector('meta[name="theme-color"]')
    meta?.setAttribute('content', theme === 'night' ? '#121514' : '#F1E9DA')
    syncStatusBar(theme)
    try { localStorage.setItem('sukoon-theme', theme) } catch { /* private mode */ }
  }, [theme])

  const toggle = useCallback((origin?: { x: number; y: number }) => {
    const next: Theme = read() === 'night' ? 'day' : 'night'
    const root = document.documentElement
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || root.classList.contains('calm')
    const touch = root.classList.contains('touch')
    const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void>; finished: Promise<void> } }
    // Hundreds of elements would otherwise each fade their own colours at once, which is what made the switch stutter.
    // The whole page changes in a single step instead, and only the reveal moves.
    root.classList.add('theming')
    const done = () => requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('theming')))
    if (reduce) { flushSync(() => setTheme(next)); done(); return }
    if (!doc.startViewTransition) {
      // No view transitions (older phones): a veil in the new colour rises, the theme swaps underneath, the veil fades.
      const veil = document.createElement('div')
      veil.style.cssText = `position:fixed;inset:0;z-index:100;pointer-events:none;background:${next === 'night' ? '#0f1514' : '#eee4d3'};opacity:0;will-change:opacity`
      document.body.appendChild(veil)
      veil.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: 'ease-out', fill: 'forwards' }).finished.then(() => {
        flushSync(() => setTheme(next))
        veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, easing: 'ease-in', fill: 'forwards' }).finished.then(() => { veil.remove(); done() })
      })
      return
    }
    const vt = doc.startViewTransition(() => flushSync(() => setTheme(next)))
    vt.ready.then(() => {
      if (touch || !origin) {
        // Phones: a soft cross-fade, which the GPU does on its own without touching the page.
        root.animate({ opacity: [0, 1] }, { duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)' })
        return
      }
      // Desktop: dusk, the new theme spreading outward from the toggle like light changing in a room.
      const r = Math.hypot(Math.max(origin.x, innerWidth - origin.x), Math.max(origin.y, innerHeight - origin.y))
      root.animate(
        { clipPath: [`circle(0px at ${origin.x}px ${origin.y}px)`, `circle(${r}px at ${origin.x}px ${origin.y}px)`] },
        { duration: 900, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)' },
      )
    }).catch(() => {})
    vt.finished.then(done, done)
  }, [])

  return <ThemeCtx.Provider value={{ theme, toggle }}>{children}</ThemeCtx.Provider>
}

export const useTheme = () => useContext(ThemeCtx)
