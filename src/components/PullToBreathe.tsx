import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { BuddyFace } from './chat/Face'
import { useHelp } from './HelpContext'
import { buzz } from '../native'
import { touch } from '../services/prefs'

/* On a phone, pulling down at the very top of a page brings the companion into view. Pull far enough, let go, and the
   one-minute reset opens: the gesture people already make when they are restless becomes a slow breath. */
const FAR = 104
export function PullToBreathe() {
  const { reset } = useHelp()
  const { pathname } = useLocation()
  const open = useRef(reset); useEffect(() => { open.current = reset })
  const box = useRef<HTMLDivElement>(null)
  const [on, setOn] = useState(false)
  const [ready, setReady] = useState(false)
  const off = !touch || pathname === '/safe' || pathname === '/staff'
  useEffect(() => {
    if (off) return
    let y0 = 0, x0 = 0, live = false, seen = false, past = false
    const put = (px: number, slow = false) => {
      const el = box.current; if (!el) return
      el.style.transition = slow ? 'transform 480ms var(--ease-settle), opacity 300ms' : 'none'
      el.style.transform = `translateY(${px - 120}px) scale(${0.55 + Math.min(1, px / FAR) * 0.45})`; el.style.opacity = String(Math.min(1, px / 46))
    }
    const down = (e: TouchEvent) => {
      live = e.touches.length === 1 && scrollY <= 0 && !document.querySelector('dialog[open], #menu, #buddy-panel') && !(e.target as Element).closest?.('header, input, textarea, [data-noswipe]')
      y0 = e.touches[0].clientY; x0 = e.touches[0].clientX; seen = false; past = false
    }
    const move = (e: TouchEvent) => {
      if (!live) return
      const dy = e.touches[0].clientY - y0, dx = Math.abs(e.touches[0].clientX - x0)
      if (!seen && (dy < -4 || dx > dy + 8 || scrollY > 2)) { live = false; return }
      if (dy < 26) return
      if (!seen) { seen = true; setOn(true) }
      // the further it goes, the more it resists
      const px = 150 * (1 - Math.exp(-(dy - 26) / 170)); put(px)
      if (px > FAR !== past) { past = px > FAR; setReady(past); buzz(past ? 'nudge' : 'snap') }
    }
    const up = () => {
      if (!live) return
      live = false
      if (!seen) return
      put(0, true); setTimeout(() => { setOn(false); setReady(false) }, 420)
      if (past) open.current()
    }
    addEventListener('touchstart', down, { passive: true }); addEventListener('touchmove', move, { passive: true }); addEventListener('touchend', up); addEventListener('touchcancel', up)
    return () => { removeEventListener('touchstart', down); removeEventListener('touchmove', move); removeEventListener('touchend', up); removeEventListener('touchcancel', up) }
  }, [off])
  if (off) return null
  return (
    <div ref={box} aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-[calc(4.4rem+env(safe-area-inset-top))] z-[44] flex flex-col items-center gap-2" style={{ transform: 'translateY(-120px)', opacity: 0 }}>
      {on && <><BuddyFace size={74} still force={ready ? 'joy' : 'inhale'} /><span className="rounded-full bg-surface/95 px-4 py-1.5 text-[0.88rem] font-semibold text-ink shadow-[0_12px_30px_-14px_rgba(20,25,22,0.6)]">{ready ? 'Let go to breathe' : 'Keep pulling for a slow breath'}</span></>}
    </div>
  )
}
