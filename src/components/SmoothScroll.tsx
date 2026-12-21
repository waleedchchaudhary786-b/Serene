/* Scrolling is the browser's own everywhere. Native scrolling runs on the compositor, apart from the page's scripts,
   so it stays smooth even while a page is busy building or animating; the earlier JavaScript smooth scrolling on
   computers moved the page from a script every frame and stuttered whenever that script was held up.
   These helpers keep the same names the rest of the site already uses. */

export const scrollToTop = (smooth = false) => window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'instant' as ScrollBehavior })
export const scrollToY = (y: number) => window.scrollTo({ top: y, behavior: 'smooth' })

/** Holds the page still behind a popup. Several popups can ask at once; the page moves again when the last one lets go.
    The scrollbar keeps its space (scrollbar-gutter in index.css), so nothing shifts sideways. */
let holds = 0
export const pauseScroll = (p: boolean) => {
  holds = Math.max(0, holds + (p ? 1 : -1))
  document.documentElement.classList.toggle('scroll-held', holds > 0)
}

export function SmoothScroll() { return null }
