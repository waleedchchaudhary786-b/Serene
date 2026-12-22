/* A soft ripple that spreads from where a button is pressed, like water. One listener for the whole site.
   Skipped for reduced or calmer motion. */
export function initRipple() {
  // where the pointer comes in and goes out, so a button fills from there and drains to there (.btn::before)
  const edge = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    const b = (e.target as Element | null)?.closest?.('.btn') as HTMLElement | null
    if (!b || b.contains(e.relatedTarget as Node | null)) return
    const r = b.getBoundingClientRect()
    b.style.setProperty('--bx', `${e.clientX - r.left}px`); b.style.setProperty('--by', `${e.clientY - r.top}px`)
  }
  document.addEventListener('pointerover', edge, { passive: true }); document.addEventListener('pointerout', edge, { passive: true })
  document.addEventListener('pointerdown', (e) => {
    const b = (e.target as Element | null)?.closest('.btn') as HTMLElement | null
    if (!b || matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('calm')) return
    const r = b.getBoundingClientRect()
    const size = Math.max(r.width, r.height) * 2.2
    const s = document.createElement('span')
    s.className = 'ripple'
    s.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`
    b.appendChild(s)
    s.addEventListener('animationend', () => s.remove())
  }, { passive: true })
}
