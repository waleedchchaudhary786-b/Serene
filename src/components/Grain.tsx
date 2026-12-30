import { useEffect, useRef } from 'react'
import { lite, touch } from '../services/prefs'

/* The faint paper grain over the whole page. It drifts in small jumps. As an endless CSS animation those jumps kept the graphics
   chip redrawing the whole screen on every frame; here it is asked only when the grain really moves, about four times a second. */
const PATH = [[0, 0], [-54, 32], [36, -48], [-18, 48]], STEPS = 8, EVERY = 9000 / (PATH.length * STEPS)

export function Grain() {
  const film = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (lite || touch) return
    const root = document.documentElement, still = matchMedia('(prefers-reduced-motion: reduce)')
    let n = 0
    const id = setInterval(() => {
      if (!film.current || document.hidden || still.matches || root.classList.contains('calm') || root.classList.contains('theming')) return
      n = (n + 1) % (PATH.length * STEPS)
      const [ax, ay] = PATH[Math.floor(n / STEPS)], [bx, by] = PATH[(Math.floor(n / STEPS) + 1) % PATH.length], k = (n % STEPS) / STEPS
      film.current.style.transform = `translate3d(${ax + (bx - ax) * k}px,${ay + (by - ay) * k}px,0)`
    }, EVERY)
    return () => clearInterval(id)
  }, [])
  return <div ref={film} className="grain-film" aria-hidden="true" />
}
