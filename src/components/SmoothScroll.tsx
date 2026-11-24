import { useEffect } from 'react'
import Lenis from 'lenis'
import { useLocation } from 'react-router-dom'

let lenis: Lenis | null = null
export const scrollToTop = () => (lenis ? lenis.scrollTo(0, { immediate: true }) : window.scrollTo(0, 0))

/** Weighted, unhurried scrolling. Off for reduced motion and touch (native feels better there). */
export function SmoothScroll() {
  const { pathname } = useLocation()
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || matchMedia('(pointer: coarse)').matches) return
    lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9 })
    let id = 0
    const raf = (t: number) => { lenis?.raf(t); id = requestAnimationFrame(raf) }
    id = requestAnimationFrame(raf)
    return () => { cancelAnimationFrame(id); lenis?.destroy(); lenis = null }
  }, [])
  useEffect(() => { scrollToTop() }, [pathname])
  return null
}
