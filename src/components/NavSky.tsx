import { useEffect, useRef } from 'react'

/** The hills behind the menu bar and the little sun that walks along its rim as you read down the page. Five lanterns light as it passes. */
export function NavSky({ on: e }: any) {
  let t = useRef<any>(null)
  return (
    useEffect(() => {
      let n = t.current
      if (!n || !e) return
      let r = document.documentElement,
        i = (e: any) => n.querySelector(e),
        a = i('.nv-run'),
        s = i('.nv-thread'),
        c = i('.nv-far'),
        l = i('.nv-near'),
        u = [...n.querySelectorAll('.nv-lamp')],
        d = u.map((e) => e.firstElementChild),
        f = matchMedia('(prefers-reduced-motion: reduce)'),
        p = 1,
        m = -1,
        h = 0,
        g = 0,
        _ = 0,
        v = 0,
        y = 0,
        b = () => {
          ;(p = Math.max(1, r.scrollHeight - innerHeight)), S()
        },
        x = (e: any) => {
          let t = Math.min(4, Math.max(0.1, (e - y) / 16.7 || 1))
          y = e
          let n = scrollY,
            i = Math.min(1, Math.max(0, n / p)),
            b = f.matches || r.classList.contains('calm'),
            S = r.dir === 'rtl' ? -1 : 1
          let j = m < 0 ? i : m,
            k = t / 60
          if (m < 0 || b) (m = i), (_ = 0)
          else {
            let q = m - i,
              z = (_ + 10 * q) * k,
              A = Math.exp(-10 * k)
            ;(_ = (_ - 10 * z) * A), (m = Math.min(1, Math.max(0, i + (q + z) * A)))
          }
          b
            ? ((h = 0), (g = 0))
            : ((g += (Math.max(-1.5, Math.min(1.5, (((j - m) * p) / t) * 0.045)) * S - h * 0.045) * t), (g *= Math.pow(0.93, t)), (h = Math.max(-28, Math.min(28, h + g * t)))),
            (a.style.transform = `translate3d(${(m * 100 * S).toFixed(3)}%,0,0)`),
            (s.style.transform = `scaleX(${m.toFixed(4)})`),
            (c.style.transform = `translate3d(${((0.5 - m) * 6 * S).toFixed(3)}%,0,0)`),
            (l.style.transform = `translate3d(${((0.5 - m) * 16 * S).toFixed(3)}%,0,0)`),
            u.forEach((e, t) => {
              e.classList.toggle('is-on', m >= Number(e.dataset.at) - 0.012), (d[t].style.transform = `rotate(${(h * (1 - (t % 3) * 0.16)).toFixed(2)}deg)`)
            }),
            Math.abs(i - m) > 2e-5 || Math.abs(_) > 1e-4 || Math.abs(h) > 0.08 || Math.abs(g) > 0.04 ? (v = requestAnimationFrame(x)) : (v = 0)
        },
        S = () => {
          v || ((y = performance.now()), (v = requestAnimationFrame(x)))
        },
        C = new ResizeObserver(b)
      return (
        C.observe(document.body),
        b(),
        addEventListener('scroll', S, { passive: true }),
        addEventListener('resize', b),
        () => {
          cancelAnimationFrame(v), C.disconnect(), removeEventListener('scroll', S), removeEventListener('resize', b)
        }
      )
    }, [e]),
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
