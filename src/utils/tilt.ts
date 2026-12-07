/* One listener tilts any element with class "tilt" toward the mouse, with a soft light that follows it.
   It uses the CSS `rotate` property, so it never fights the entrance animations that use `transform`.
   Mouse only; skipped for reduced or calmer motion. */
export function initTilt(max = 7) {
  let current: HTMLElement | null = null
  const calm = () => document.documentElement.classList.contains('calm') || matchMedia('(prefers-reduced-motion: reduce)').matches
  const release = (el: HTMLElement | null) => { if (!el) return; el.classList.remove('tilting'); el.style.rotate = ''; el.style.removeProperty('--mx'); el.style.removeProperty('--my') }
  document.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return
    const el = (e.target as Element | null)?.closest?.('.tilt') as HTMLElement | null
    if (el !== current) { release(current); current = el }
    if (!el || calm()) return
    const r = el.getBoundingClientRect()
    const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5
    const k = Math.min(1, 9000 / (r.width * r.height)) * 0.6 + 0.4 // big cards tilt less
    // depth comes from the parent; set once, here, instead of a CSS :has() rule that made every card change recheck its parent
    const parent = el.parentElement
    if (parent && !parent.style.perspective) parent.style.perspective = '1100px'
    el.classList.add('tilting')
    el.style.rotate = `${-ny} ${nx} 0 ${Math.hypot(nx, ny) * 2 * max * k}deg`
    el.style.setProperty('--mx', `${(nx + 0.5) * 100}%`)
    el.style.setProperty('--my', `${(ny + 0.5) * 100}%`)
  }, { passive: true })
  document.addEventListener('pointerleave', () => { release(current); current = null })
}
