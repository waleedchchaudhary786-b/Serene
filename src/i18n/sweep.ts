/* The moment between English and Urdu. A wave of colour crosses the screen the way the new language is read (right to left for
   Urdu, left to right for English), the language's own name writes itself in the middle, and the page is translated underneath,
   so nobody sees words, direction and lengths jump about. Only transforms and one small clip move. */
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
const frames = () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())))
let busy: Promise<void> = Promise.resolve()

/** Remembers what is being read, so the same thing is on screen afterwards although Urdu and English pages differ in height. */
function keepPlace() {
  if (scrollY < 80) return () => {}
  let el = document.elementFromPoint(innerWidth / 2, innerHeight * 0.4)
  while (el && el.parentElement && el.getBoundingClientRect().height < 24) el = el.parentElement
  if (!el || !el.closest('main,footer')) return () => {}
  const at = el.getBoundingClientRect(), k = (innerHeight * 0.4 - at.top) / Math.max(1, at.height), mark = el
  return () => {
    if (!mark.isConnected) return
    const b = mark.getBoundingClientRect()
    scrollTo({ top: scrollY + b.top + k * b.height - innerHeight * 0.4, behavior: 'instant' })
  }
}

export function sweep(to: 'en' | 'ur', swap: () => Promise<void>) {
  busy = busy.then(() => play(to, swap)).catch(() => {})
  return busy
}

async function play(to: 'en' | 'ur', swap: () => Promise<void>) {
  const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)').matches || root.classList.contains('calm')
  const place = keepPlace(), box = document.createElement('div')
  box.className = 'lsw'; box.setAttribute('aria-hidden', 'true'); box.setAttribute('data-no-tr', '')
  box.innerHTML = `<div class="lsw-sheet"></div><div class="lsw-word" lang="${to}"><b>${to === 'ur' ? 'اردو' : 'English'}</b><span class="lsw-line"></span></div>`
  document.body.append(box)
  const sheet = box.firstElementChild as HTMLElement, word = box.lastElementChild as HTMLElement, name = word.firstElementChild as HTMLElement, line = word.lastElementChild as HTMLElement
  const from = to === 'ur' ? 1 : -1 // the side it comes in from
  const hide = to === 'ur' ? 'inset(-20% 0% -20% 100%)' : 'inset(-20% 100% -20% 0%)', show = 'inset(-20% -5% -20% -5%)'
  const run = (el: Element, f: Keyframe[], duration: number, easing: string, delay = 0) => el.animate(f, { duration, easing, delay, fill: 'both' }).finished
  const change = () => Promise.race([swap(), wait(4000)]) // never leave anyone behind the wave
  try {
    if (calm) {
      sheet.style.transform = 'none'
      await run(box, [{ opacity: 0 }, { opacity: 1 }], 180, 'ease-out')
      await change(); await frames(); place()
      await run(box, [{ opacity: 1 }, { opacity: 0 }], 260, 'ease-in')
      return
    }
    word.style.opacity = '1'; line.style.transformOrigin = to === 'ur' ? '100% 50%' : '0% 50%'
    const written = Promise.all([
      run(name, [{ clipPath: hide }, { clipPath: show }], 500, 'cubic-bezier(.45,.05,.35,1)', 220),
      run(line, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], 420, 'cubic-bezier(.22,1,.36,1)', 320),
    ])
    await run(sheet, [{ transform: `translate3d(${from * 130}%,0,0)` }, { transform: 'translate3d(0,0,0)' }], 520, 'cubic-bezier(.62,.02,.24,1)')
    await change()
    await frames(); place()
    await Promise.all([written, document.fonts?.ready.catch(() => {})])
    await wait(120)
    void run(word, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translate3d(${-from * 60}px,0,0)` }], 240, 'ease-in')
    await run(sheet, [{ transform: 'translate3d(0,0,0)' }, { transform: `translate3d(${-from * 130}%,0,0)` }], 680, 'cubic-bezier(.66,0,.22,1)', 60)
  } finally { box.remove() }
}
