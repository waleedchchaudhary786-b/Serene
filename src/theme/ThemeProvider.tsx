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
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } }
    if (!doc.startViewTransition || reduce || !origin) {
      setTheme(next)
      return
    }
    // Dusk: the new theme spreads outward from the toggle, slowly, like light changing in a room.
    const r = Math.hypot(Math.max(origin.x, innerWidth - origin.x), Math.max(origin.y, innerHeight - origin.y))
    const vt = doc.startViewTransition(() => flushSync(() => setTheme(next)))
    vt.ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${origin.x}px ${origin.y}px)`, `circle(${r}px at ${origin.x}px ${origin.y}px)`] },
        { duration: 900, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)' },
      )
    }).catch(() => {})
  }, [])

  return <ThemeCtx.Provider value={{ theme, toggle }}>{children}</ThemeCtx.Provider>
}

export const useTheme = () => useContext(ThemeCtx)
