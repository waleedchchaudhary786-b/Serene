import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/* A browser keeps every section of a page ready to draw, even those several screens away, and each frame of scrolling pays
   for all of them. Here a section more than a screen away is marked as "draw me when I come near", with its own height
   written down so nothing moves. It can still be searched, read aloud and tabbed to. Older browsers ignore it. */
export function FarRest() {
  const { pathname } = useLocation()
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined' || !CSS.supports?.('content-visibility', 'auto')) return
    const wake = (el: HTMLElement) => { el.style.contentVisibility = ''; el.style.containIntrinsicBlockSize = '' }
    let io: IntersectionObserver | null = null, t = 0
    const held = new Set<HTMLElement>()
    // a section several screens tall is taken apart into its own parts, as long as they simply stand under one another
    const gather = (box: Element) => {
      for (const el of box.children) {
        if (!(el instanceof HTMLElement)) continue
        const tall = el.offsetHeight > innerHeight * 2.2 && el.children.length > 1 && getComputedStyle(el).display === 'block'
        if (tall) gather(el); else { held.add(el); io?.observe(el) }
      }
    }
    const start = () => {
      stop()
      io = new IntersectionObserver((es) => {
        for (const e of es) {
          const el = e.target as HTMLElement
          if (e.isIntersecting) { wake(el); continue }
          const s = getComputedStyle(el), h = el.offsetHeight - parseFloat(s.paddingTop) - parseFloat(s.paddingBottom) - parseFloat(s.borderTopWidth) - parseFloat(s.borderBottomWidth)
          if (h < 200 || s.position === 'fixed' || s.position === 'absolute' || s.position === 'sticky' || s.display.startsWith('inline') || s.display === 'contents') continue
          el.style.containIntrinsicBlockSize = `${h}px`; el.style.contentVisibility = 'auto'
        }
      }, { rootMargin: '90% 0px' })
      // the sections are the children of the first box on the page that holds more than one thing
      let box = document.querySelector('main > *') as Element | null
      while (box && box.children.length === 1) box = box.children[0]
      if (box) gather(box)
    }
    const stop = () => { io?.disconnect(); held.forEach(wake); held.clear() }
    const later = (ms: number) => { clearTimeout(t); stop(); t = window.setTimeout(start, ms) }
    later(1600) // after the page has arrived and its first animations are done
    let w = innerWidth
    const size = () => { if (innerWidth !== w) { w = innerWidth; later(500) } } // a phone's address bar only changes the height
    const mo = new MutationObserver(() => later(700)); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'dir', 'style'] /* style: the text size */ })
    addEventListener('resize', size)
    return () => { clearTimeout(t); stop(); mo.disconnect(); removeEventListener('resize', size) }
  }, [pathname])
  return null
}
