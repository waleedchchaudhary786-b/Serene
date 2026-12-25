import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/** Comes down to one part of a page once it has slid in. Sections further down are drawn a moment later and can push things
    about, so it looks again for a little while, and stops at once if the person starts scrolling themselves. */
export function comeDownTo(id: string, wait = 750) {
  let n = 0, tries = 0, t: ReturnType<typeof setTimeout>
  const stop = () => { clearTimeout(t); ['wheel', 'touchstart', 'keydown'].forEach((e) => removeEventListener(e, stop)) }
  const look = () => {
    const el = document.getElementById(id)
    if (!el) { if (n++ < 12) t = setTimeout(look, 250); return }
    const off = el.getBoundingClientRect().top - (parseFloat(getComputedStyle(el).scrollMarginTop) || 0)
    if (Math.abs(off) > 14) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    if (tries++ < 3) t = setTimeout(look, 800); else stop()
  }
  t = setTimeout(() => { ['wheel', 'touchstart', 'keydown'].forEach((e) => addEventListener(e, stop, { passive: true })); look() }, wait)
  return stop
}

/** Goes to the part of the page named after the # in the link. */
export function useHashSpot() {
  const { hash, key } = useLocation()
  useEffect(() => (hash ? comeDownTo(hash.slice(1)) : undefined), [hash, key])
}
