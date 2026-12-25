import { useEffect, useRef } from 'react'
import { levels } from '../services/sound'

const swModes: Record<string, any> = { rain: { k: 4.2, sp: 1.7, am: 0.6, rip: 0.42 }, waves: { k: 1.7, sp: 0.75, am: 1, rip: 0.1 }, brown: { k: 2.7, sp: 1.15, am: 0.78, rip: 0.2 } }

const swStrands = [
    { c: '#8fa6c9', w: 1.75, o: 0.7, a: 0.8, f: 1.3, s: 0.8, p: 0, b: [10, 16] },
    { c: '#f0c36d', w: 2, o: 0.85, a: 0.9, f: 0.82, s: 1.15, p: 2.1, b: [4, 10] },
    { c: '#f3ecdf', w: 2.75, o: 1, a: 1, f: 1, s: 1, p: 4.2, b: [0, 4] },
  ]

/** Three strands that move with the sound that is playing: long for waves, busy for rain. */
export function SoundWave({ mode: e, on: t, live: n, still: r }: any) {
  let i = useRef<any>(null),
    a = useRef<any>(null)
  return (
    useEffect(() => {
      let o = swModes[e] ?? swModes.waves,
        s = (a.current ||= { ...o, ph: 0, amp: 0.16, run: 0, lv: [0.5, 0.5, 0.5], pk: [0.1, 0.1, 0.1] }),
        c = new Uint8Array(32),
        l = () => {
          let e = i.current
          e &&
            [...e.children].forEach((e, t) => {
              let n = swStrands[t],
                r = 26 * s.amp * n.a * (0.5 + 0.5 * s.lv[t]),
                i = ''
              for (let e = 0; e <= 120; e++) {
                let t = e / 120,
                  a = (t - 0.5) * s.k * n.f * Math.PI * 2,
                  o = Math.sin(Math.PI * t) ** 1.3,
                  c = Math.sin(a - s.ph * n.s + n.p) * (1 - s.rip * 0.5) + Math.sin(a * 2.3 + s.ph * 1.4 * n.s + n.p) * s.rip * 0.5
                i += `${e ? 'L' : 'M'}${(t * 400).toFixed(1)} ${(32 + o * r * c).toFixed(2)}`
              }
              e.setAttribute('d', i)
            })
        }
      if (r) {
        ;(Object.assign(s, o, { amp: t ? o.am : 0.16 }), l())
        return
      }
      if ((l(), !n)) return
      let u = 0,
        d = performance.now(),
        f = (e: any) => {
          let n = Math.min(0.05, Math.max(0, (e - d) / 1e3)),
            r = (e: any) => 1 - Math.exp(-n * e)
          d = e
          for (let e of ['k', 'sp', 'am', 'rip']) s[e] += (o[e] - s[e]) * r(1.6)
          ;((s.run += (+!!t - s.run) * r(1.8)), (s.amp += ((t ? s.am : 0.16) - s.amp) * r(1.8)), (s.ph += n * s.sp * s.run))
          let i = t && levels(c)
          ;(swStrands.forEach((e, t) => {
            let a = 0.5
            if (i) {
              let [r, i] = e.b,
                o = 0
              for (let e = r; e < i; e++) o += c[e]
              ;((o /= (i - r) * 255), (s.pk[t] = Math.max(o, 0.04, s.pk[t] * (1 - n * 0.04))), (a = o / s.pk[t]))
            }
            s.lv[t] += (a - s.lv[t]) * r(a > s.lv[t] ? 5 : 1.6)
          }),
            l(),
            (t || s.run > 0.01 || Math.abs(s.amp - 0.16) > 0.004) && (u = requestAnimationFrame(f)))
        }
      return ((u = requestAnimationFrame(f)), () => cancelAnimationFrame(u))
    }, [e, t, n, r]),
    (
      <svg
        ref={i}
        viewBox="0 0 400 64"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-14 h-12 w-full sm:bottom-16 sm:h-16"
        style={{
          opacity: t ? 1 : 0.65,
          transition: 'opacity 1.2s ease',
          WebkitMaskImage: 'linear-gradient(90deg,transparent,#000 22%,#000 78%,transparent)',
          maskImage: 'linear-gradient(90deg,transparent,#000 22%,#000 78%,transparent)',
        }}
      >
        {swStrands.map((e) => (
          <path
            key={e.c}
            fill="none"
            stroke={e.c}
            strokeWidth={e.w}
            strokeOpacity={e.o}
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>
    )
  )
}
