import { useRef } from 'react'
import { buzz } from '../native'

/** Drag a floating thing in the direction it should leave, and let go to dismiss it. It follows the finger, gives a small
    click at the point of no return, and springs back if you change your mind. It moves with the `translate` property, which
    leaves the element's own entrance and exit animations (all on `transform`) untouched. Put the handlers on the part that
    should be draggable and `ref` on the thing that moves. */
export function useFling<T extends HTMLElement>(ways: ('up' | 'down' | 'left' | 'right')[], onGone: (way: string) => void, far = 72) {
  const ref = useRef<T>(null)
  const at = useRef<{ x: number; y: number; t: number; way: string; past: boolean } | null>(null)
  const moved = useRef(false)
  const read = (e: React.PointerEvent, d: { x: number; y: number }) => {
    const x = e.clientX - d.x, y = e.clientY - d.y
    return Math.abs(x) > Math.abs(y) ? { way: x < 0 ? 'left' : 'right', px: Math.abs(x) } : { way: y < 0 ? 'up' : 'down', px: Math.abs(y) }
  }
  const rest = () => { const el = ref.current; if (!el) return; el.style.transition = 'translate 520ms var(--ease-settle), opacity 300ms'; el.style.translate = ''; el.style.opacity = '' }
  const end = (e: React.PointerEvent, cancel = false) => {
    const d = at.current; at.current = null
    if (!d?.way) return
    const { px } = read(e, d), fast = px / Math.max(1, Date.now() - d.t) > 0.55 && px > 24
    if (!cancel && (d.past || fast)) onGone(d.way)
    rest(); setTimeout(() => { moved.current = false }, 60)
  }
  return {
    ref,
    /** True just after a drag, so the click that ends it can be ignored. */ moved,
    drag: {
      style: { touchAction: ways.includes('left') || ways.includes('right') ? (ways.includes('up') || ways.includes('down') ? 'none' : 'pan-y') : 'none' } as React.CSSProperties,
      onPointerDown: (e: React.PointerEvent) => { if ((e.target as Element).closest('input, textarea, select, [data-nodrag]')) return; at.current = { x: e.clientX, y: e.clientY, t: Date.now(), way: '', past: false }; moved.current = false },
      onPointerMove: (e: React.PointerEvent) => {
        const d = at.current, el = ref.current; if (!d || !el) return
        const { way, px } = read(e, d)
        if (!d.way) { if (px < 9 || !ways.includes(way as 'up')) return; d.way = way; moved.current = true; try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* gone */ } }
        const go = way === d.way ? px : 0, side = d.way === 'left' || d.way === 'right', sign = d.way === 'left' || d.way === 'up' ? -1 : 1
        el.style.transition = 'none'; el.style.translate = side ? `${sign * go}px 0` : `0 ${sign * go}px`; el.style.opacity = String(1 - Math.min(0.55, go / (far * 4)))
        if (go > far !== d.past) { d.past = go > far; if (d.past) buzz('snap') }
      },
      onClickCapture: (e: React.MouseEvent) => { if (moved.current) { e.preventDefault(); e.stopPropagation() } },
      onPointerUp: (e: React.PointerEvent) => end(e), onPointerCancel: (e: React.PointerEvent) => end(e, true),
    },
  }
}
