import { useEffect, useRef } from 'react'
import { pageEnd, useScroll } from '../utils/scroll'

/** How quickly the sun catches up with the page. */
const PULL = 12

/** The hills behind the menu bar and the little sun that walks along its rim as you read down the page. Five lanterns light as it passes. */
export function NavSky({ on: e }: any) {
  let t = useRef<any>(null)
  const { scrollYProgress } = useScroll()
  return (
    useEffect(() => {
      let n = t.current
      if (!n || !e) return
      const root = document.documentElement, pick = (q: string) => n.querySelector(q)
      const run = pick('.nv-run'), thread = pick('.nv-thread'), far = pick('.nv-far'), near = pick('.nv-near')
      const lamps = [...n.querySelectorAll('.nv-lamp')].map((el: any) => ({ el, cord: el.firstElementChild, at: Number(el.dataset.at) - 0.012, on: el.classList.contains('is-on') }))
      const still = matchMedia('(prefers-reduced-motion: reduce)')
      let sun = -1, v = 0, swing = 0, push = 0, raf = 0, last = 0
      /* The place on the page comes from utils/scroll, which already knows it. Asking the browser for it here made it work out
         the whole page's layout a second time on every frame. A style is written only when it has really changed. */
      const was = new Map<any, string>()
      const put = (el: any, value: string) => { if (was.get(el) !== value) { was.set(el, value); el.style.transform = value } }
      const step = (now: number) => {
        const k = Math.min(4, Math.max(0.1, (now - last) / 16.7 || 1)), dt = k / 60, to = scrollYProgress.get(), before = sun < 0 ? to : sun
        const calm = still.matches || root.classList.contains('calm'), side = root.dir === 'rtl' ? -1 : 1
        last = now
        if (sun < 0 || calm) { sun = to; v = 0 }
        else {
          const off = sun - to, z = (v + PULL * off) * dt, fade = Math.exp(-PULL * dt)
          v = (v - PULL * z) * fade; sun = Math.min(1, Math.max(0, to + (off + z) * fade))
        }
        if (calm) { swing = 0; push = 0 }
        else {
          push += (Math.max(-1.5, Math.min(1.5, (((before - sun) * pageEnd()) / k) * 0.045)) * side - swing * 0.045) * k
          push *= Math.pow(0.93, k); swing = Math.max(-28, Math.min(28, swing + push * k))
        }
        put(run, `translate3d(${(sun * 100 * side).toFixed(2)}%,0,0)`)
        put(thread, `scaleX(${sun.toFixed(4)})`)
        put(far, `translate3d(${((0.5 - sun) * 6 * side).toFixed(3)}%,0,0)`)
        put(near, `translate3d(${((0.5 - sun) * 16 * side).toFixed(3)}%,0,0)`)
        lamps.forEach((l, i) => {
          const on = sun >= l.at; if (on !== l.on) { l.on = on; l.el.classList.toggle('is-on', on) }
          put(l.cord, `rotate(${(swing * (1 - (i % 3) * 0.16)).toFixed(1)}deg)`)
        })
        raf = Math.abs(to - sun) > 2e-5 || Math.abs(v) > 1e-4 || Math.abs(swing) > 0.08 || Math.abs(push) > 0.04 ? requestAnimationFrame(step) : 0
      }
      const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(step) } }
      wake()
      const off = scrollYProgress.on('change', wake)
      return () => { cancelAnimationFrame(raf); off() }
    }, [e]), // eslint-disable-line react-hooks/exhaustive-deps
    (
      <span ref={t} aria-hidden="true" data-on={e || void 0} className="nv-sky">
        <span className="nv-land">
          {[
            [14, 30],
            [29, 16],
            [46, 34],
            [63, 14],
            [82, 28],
          ].map(([e, t], n) => (
            <i key={e} className="nv-star" style={{ left: `${e}%`, top: `${t}%`, animationDelay: `${n * -0.9}s` }} />
          ))}
          <svg className="nv-far" viewBox="0 0 1200 40" preserveAspectRatio="none">
            <path d="M0 26C90 6 170 10 260 22S430 34 520 16 700 4 800 20 980 34 1060 18 1160 12 1200 18V40H0Z" />
          </svg>
          <svg className="nv-near" viewBox="0 0 1200 40" preserveAspectRatio="none">
            <path d="M0 30C120 34 200 14 330 20S540 36 660 28 860 12 960 22 1130 34 1200 24V40H0Z" />
          </svg>
        </span>
        <span className="nv-rim">
          <span className="nv-thread" />
          {[0.1, 0.3, 0.5, 0.7, 0.9].map((e, t) => (
            <span key={e} className="nv-lamp" data-at={e} style={{ insetInlineStart: `${e * 100}%`, '--i': t } as any}>
              <svg viewBox="0 0 14 24">
                <path className="nv-cord" d="M7 0V5M7 18.5V23" />
                <path className="nv-paper" d="M4.6 6C1 7.6 1 16 4.6 17.6H9.4C13 16 13 7.6 9.4 6Z" />
                <path className="nv-flame" d="M7 8.6C9.3 11.4 9.2 14 7 14.9 4.8 14 4.7 11.4 7 8.6Z" />
                <path className="nv-cap" d="M4.4 5H9.6V6.4H4.4ZM4.4 17.2H9.6V18.6H4.4Z" />
              </svg>
            </span>
          ))}
          <span className="nv-run">
            <svg className="nv-ball" viewBox="0 0 32 32">
              <circle className="nv-halo" cx="16" cy="16" r="15.5" />
              <g className="nv-rays">
                {[0, 45, 90, 135, 180, 225, 270, 315].map((e) => (
                  <path key={e} d="M16 1.8V4.6" transform={`rotate(${e} 16 16)`} />
                ))}
              </g>
              <circle className="nv-disc" cx="16" cy="16" r="9" />
              <path className="nv-eyes" d="M12.8 14.2V15.8M19.2 14.2V15.8" />
              <path className="nv-smile" d="M13.4 18.6Q16 21 18.6 18.6" />
            </svg>
          </span>
        </span>
      </span>
    )
  )
}
