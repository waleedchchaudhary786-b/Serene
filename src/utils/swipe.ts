import { useRef } from 'react'
import { buzz } from '../native'

/** Horizontal swipe to move between tabs on phones. Ignores vertical scrolls, text fields, sliders and anything marked data-noswipe. */
export function useSwipe(onLeft: () => void, onRight: () => void) {
  const start = useRef<{ x: number; y: number; t: number } | null>(null)
  return {
    onTouchStart: (e: React.TouchEvent) => {
      const el = e.target as HTMLElement
      if (el.closest('input, textarea, select, [contenteditable], [data-noswipe], [role="slider"]')) { start.current = null; return }
      const p = e.touches[0]
      // the very edges belong to the phone's own back gesture
      if (p.clientX < 24 || p.clientX > innerWidth - 24) { start.current = null; return }
      start.current = { x: p.clientX, y: p.clientY, t: Date.now() }
    },
    onTouchEnd: (e: React.TouchEvent) => {
      const s = start.current; start.current = null
      if (!s) return
      const p = e.changedTouches[0]
      const dx = p.clientX - s.x, dy = p.clientY - s.y
      if (Date.now() - s.t > 700 || Math.abs(dx) < 70 || Math.abs(dy) > Math.abs(dx) * 0.6) return
      buzz('snap')
      if (dx < 0) onLeft(); else onRight()
    },
  }
}
