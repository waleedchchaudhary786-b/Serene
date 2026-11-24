import { useEffect } from 'react'
import Lenis from 'lenis'
import { useLocation } from 'react-router-dom'

let lenis: Lenis | null = null
export const scrollToTop = (smooth = false) =>
  lenis ? lenis.scrollTo(0, smooth ? { duration: 1.6 } : { immediate: true }) : window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' })
export const scrollToY = (y: number) => (lenis ? lenis.scrollTo(y, { duration: 1.2 }) : window.scrollTo({ top: y, behavior: 'smooth' }))
export const pauseScroll = (p: boolean) => (p ? lenis?.stop() : lenis?.start())

/** Weighted, unhurried scrolling. Off for reduced motion and touch (native feels better there).
    Popups, menus and inner scroll areas keep their own native scrolling. */
export function SmoothScroll() {
  const { pathname } = useLocation()
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || matchMedia('(pointer: coarse)').matches) return
    lenis = new Lenis({
      lerp: 0.085, wheelMultiplier: 0.9,
      // Popups and marked areas keep native scrolling. A text box only does when it actually has more text than fits;
      // otherwise wheeling over a form (like the safety plan) would keep switching scroll modes and jitter.
      prevent: (node: HTMLElement) => {
        if (node.closest?.('dialog, [data-lenis-prevent]')) return true
        const ta = node.closest?.('textarea') as HTMLTextAreaElement | null
        return !!ta && ta.scrollHeight > ta.clientHeight + 2
      },
    })
    let id = 0
    const raf = (t: number) => { lenis?.raf(t); id = requestAnimationFrame(raf) }
    id = requestAnimationFrame(raf)
    return () => { cancelAnimationFrame(id); lenis?.destroy(); lenis = null }
  }, [])
  useEffect(() => { scrollToTop() }, [pathname])
  return null
}
