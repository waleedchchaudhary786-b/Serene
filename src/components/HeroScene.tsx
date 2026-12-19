import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from 'motion/react'
import { useTheme } from '../theme/ThemeProvider'
import { EXHALE, useMedia } from '../utils/motion'

/* Hill silhouettes, back to front. Drawn wide (1600) so mouse drift never shows an edge. */
const HILLS = [
  'M-100 520 C 120 430 300 410 520 450 S 900 380 1120 420 S 1500 470 1700 430 V900 H-100Z',
  'M-100 580 C 160 500 380 520 600 560 S 980 470 1220 520 S 1520 560 1700 520 V900 H-100Z',
  'M-100 640 C 200 580 420 610 680 640 S 1060 570 1300 610 S 1560 650 1700 620 V900 H-100Z',
  'M-100 710 C 240 660 520 700 760 720 S 1140 660 1400 690 S 1600 720 1700 700 V900 H-100Z',
  'M-100 790 C 300 750 600 790 900 800 S 1400 760 1700 780 V900 H-100Z',
]
const DEPTH = [6, 12, 20, 30, 44]

function Layer({ d, i, mx, my, scrollY, still }: { d: string; i: number; mx: MotionValue<number>; my: MotionValue<number>; scrollY: MotionValue<number>; still: boolean }) {
  if (still) return <path d={d} style={{ fill: `var(--hill-${i + 1})` }} className="transition-[fill] duration-1000" />
  return <MovingLayer d={d} i={i} mx={mx} my={my} scrollY={scrollY} />
}
function MovingLayer({ d, i, mx, my, scrollY }: { d: string; i: number; mx: MotionValue<number>; my: MotionValue<number>; scrollY: MotionValue<number> }) {
  const x = useTransform(mx, (v) => v * DEPTH[i])
  const yMouse = useTransform(my, (v) => v * DEPTH[i] * 0.35)
  const yScroll = useTransform(scrollY, [0, 1], [0, -DEPTH[i] * 3.2])
  const y = useTransform(() => yMouse.get() + yScroll.get())
  return <motion.path d={d} style={{ x, y, fill: `var(--hill-${i + 1})` }} className="transition-[fill] duration-1000" />
}

const STARS = Array.from({ length: 46 }, (_, i) => ({ x: (i * 197) % 1600, y: (i * 89) % 380 + 20, r: i % 5 === 0 ? 1.8 : 1, d: (i % 7) * 0.7 }))
const FLIES = Array.from({ length: 14 }, (_, i) => ({ x: 180 + ((i * 113) % 1200), y: 560 + ((i * 47) % 220), d: i * 0.6 }))

/* By day the sky follows the hour in Pakistan: rose at dawn, the usual morning-to-afternoon light, gold late in the
   afternoon, a dusky mauve in the evening and a soft lavender after dark. Midday is the site's own sky, unchanged.
   The night theme keeps its own sky. */
type Sky = [string, string, string] | null
const SKIES: { from: number; sky: Sky }[] = [
  { from: 5, sky: ['#efc4b7', '#f3d9c9', '#eee4d3'] },     // dawn
  { from: 7.5, sky: null },                                 // the usual day
  { from: 16, sky: ['#f1be8c', '#f3d5b3', '#eee2cf'] },    // golden hour
  { from: 18, sky: ['#dcadb0', '#efcab5', '#ede1d2'] },    // dusk
  { from: 20, sky: ['#cdc3d3', '#e9dacd', '#eee4d3'] },    // after dark, light theme
]
function pkHour(d = new Date()) {
  try {
    const [h, m] = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Karachi', hour: '2-digit', minute: '2-digit', hour12: false }).format(d).split(':').map(Number)
    return (h % 24) + m / 60
  } catch { return d.getHours() + d.getMinutes() / 60 }
}
function skyNow(): Sky {
  const h = pkHour()
  let pick: Sky = SKIES[SKIES.length - 1].sky // before 5 am it is still after dark
  for (const s of SKIES) if (h >= s.from) pick = s.sky
  return pick
}
function useDaySky(on: boolean) {
  const [sky, setSky] = useState<Sky>(() => (on ? skyNow() : null))
  useEffect(() => {
    if (!on) { setSky(null); return }
    setSky(skyNow())
    const t = setInterval(() => setSky(skyNow()), 5 * 60e3)
    return () => clearInterval(t)
  }, [on])
  return sky
}

export function HeroScene() {
  const { theme } = useTheme()
  const night = theme === 'night'
  const sky = useDaySky(!night)
  const reduce = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const mx = useSpring(useMotionValue(0), { stiffness: 40, damping: 18 })
  const my = useSpring(useMotionValue(0), { stiffness: 40, damping: 18 })
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const discY = useTransform(scrollYProgress, [0, 1], [0, 260])
  const discScale = useTransform(scrollYProgress, [0, 1], [1, 1.25])
  const phone = useMedia('(max-width: 640px)')
  // Phones: moving each hill, a blurred mist and dozens of twinkles inside one big drawing meant repainting the whole
  // scene on every scroll frame, which is what made scrolling jitter. There the scene is drawn still and slides as one
  // piece (which the graphics chip does on its own), with fewer, lighter sparkles.
  const touch = useMedia('(pointer: coarse)')
  const sceneY = useTransform(scrollYProgress, [0, 1], [0, 140])
  const D = phone ? { cx: 800, cy: 728, r: 70, h: 230 } : { cx: 1100, cy: 320, r: 92, h: 320 }

  useEffect(() => {
    if (reduce || !matchMedia('(pointer: fine)').matches) return
    const on = (e: PointerEvent) => { mx.set(e.clientX / innerWidth - 0.5); my.set(e.clientY / innerHeight - 0.5) }
    addEventListener('pointermove', on)
    return () => removeEventListener('pointermove', on)
  }, [mx, my, reduce])

  const sun = (
        <motion.g style={touch ? undefined : { y: discY, scale: discScale, transformOrigin: '50% 50%' }}>
          <motion.g key={theme} initial={reduce ? false : { y: 320, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 2.2, ease: EXHALE, delay: 0.2 }}>
            <motion.g style={{ transformOrigin: '50% 50%' }} animate={reduce || touch ? undefined : { scale: [1, 1.05, 1] }} transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}>
              <circle cx={D.cx} cy={D.cy} r={D.h} fill="url(#halo)" />
              <circle cx={D.cx} cy={D.cy} r={D.r} style={{ fill: 'var(--disc)' }} mask={night ? 'url(#moon)' : undefined} />
            </motion.g>
          </motion.g>
        </motion.g>

  )

  return (
    <div ref={ref} className="absolute inset-0 overflow-hidden" aria-hidden="true"
      style={sky ? { ['--sky-1' as string]: sky[0], ['--sky-2' as string]: sky[1], ['--sky-3' as string]: sky[2] } : undefined}>
      <motion.div className="h-full w-full" style={touch && !reduce ? { y: sceneY, willChange: 'transform' } : undefined}>
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" className="h-full w-full">
        <defs>
          <linearGradient id="sky" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" style={{ stopColor: 'var(--sky-1)' }} className="transition-all duration-1000" />
            <stop offset=".55" style={{ stopColor: 'var(--sky-2)' }} className="transition-all duration-1000" />
            <stop offset="1" style={{ stopColor: 'var(--sky-3)' }} className="transition-all duration-1000" />
          </linearGradient>
          <radialGradient id="mistg"><stop offset="0" style={{ stopColor: 'var(--surface)', stopOpacity: 0.7 }} /><stop offset="1" style={{ stopColor: 'var(--surface)', stopOpacity: 0 }} /></radialGradient>
          <radialGradient id="halo">
            <stop offset="0" style={{ stopColor: 'var(--disc-halo)', stopOpacity: 0.55 }} />
            <stop offset=".45" style={{ stopColor: 'var(--disc-halo)', stopOpacity: 0.16 }} />
            <stop offset="1" style={{ stopColor: 'var(--disc-halo)', stopOpacity: 0 }} />
          </radialGradient>
          <mask id="moon"><rect width="1600" height="900" fill="#fff" /><circle cx={D.cx + D.r * 0.52} cy={D.cy - D.r * 0.22} r={D.r * 0.85} fill="#000" /></mask>
          <filter id="soft"><feGaussianBlur stdDeviation="30" /></filter>
          <linearGradient id="fadeBottom" x1="0" x2="0" y1="0" y2="1">
            <stop offset=".72" style={{ stopColor: 'var(--bg)', stopOpacity: 0 }} />
            <stop offset="1" style={{ stopColor: 'var(--bg)', stopOpacity: 1 }} />
          </linearGradient>
        </defs>

        <rect width="1600" height="900" fill="url(#sky)" />

        {/* stars (night) */}
        {STARS.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r} style={{ fill: 'var(--star)', animationDelay: `${s.d}s` }} className={`${!touch || i % 4 === 0 ? 'twinkle ' : ''}transition-[fill] duration-1000`} />
        ))}

        {!phone && sun}
        {/* mist bands */}
        {touch ? (
          <g opacity={night ? 0.35 : 0.6}>
            <ellipse cx="500" cy="500" rx="560" ry="70" fill="url(#mistg)" />
            <ellipse cx="1200" cy="590" rx="640" ry="76" fill="url(#mistg)" />
          </g>
        ) : (
          <g filter="url(#soft)" opacity={night ? 0.35 : 0.6}>
            <ellipse cx="500" cy="500" rx="520" ry="40" style={{ fill: 'var(--surface)' }} className="mist-drift" />
            <ellipse cx="1200" cy="590" rx="600" ry="46" style={{ fill: 'var(--surface)', animationDelay: '-20s' }} className="mist-drift" />
          </g>
        )}

        {HILLS.map((d, i) => (<g key={i}>{phone && i === 3 && sun}<Layer d={d} i={i} mx={mx} my={my} scrollY={scrollYProgress} still={touch} /></g>))}

        {/* birds by day */}
        {!night && (
          <g style={{ stroke: 'var(--hill-5)' }} strokeWidth="2" fill="none" strokeLinecap="round" opacity=".55">
            <path className="bird" d="M0 200 q8 -8 16 0 q8 -8 16 0" />
            <path className="bird" style={{ animationDelay: '-12s' }} d="M0 250 q6 -6 12 0 q6 -6 12 0" />
            <path className="bird" style={{ animationDelay: '-25s' }} d="M0 170 q7 -7 14 0 q7 -7 14 0" />
          </g>
        )}

        {/* light motes by day */}
        {!night && !reduce && FLIES.slice(0, touch ? 5 : FLIES.length).map((f, i) => (
          <motion.circle key={`m${i}`} cx={f.x} cy={f.y - 120} r={i % 3 ? 1.6 : 2.4} style={{ fill: '#fff6e6' }}
            initial={{ opacity: 0 }} animate={{ opacity: [0, 0.7, 0], y: [0, -60 - (i % 4) * 20], x: [0, (i % 2 ? 14 : -14)] }}
            transition={{ duration: 9 + (i % 5), repeat: Infinity, delay: f.d * 1.3, ease: 'easeInOut' }} />
        ))}

        {/* fireflies by night */}
        {night && FLIES.slice(0, touch ? 6 : FLIES.length).map((f, i) => (
          <motion.circle key={i} cx={f.x} cy={f.y} r="2.4" style={{ fill: 'var(--firefly)', filter: touch ? undefined : 'drop-shadow(0 0 6px var(--firefly))' }}
            initial={{ opacity: 0 }}
            animate={reduce ? { opacity: 0.7 } : { opacity: [0, 0.9, 0], x: [0, 18, -10, 0], y: [0, -24, -8, 0] }}
            transition={{ duration: 7 + (i % 4), repeat: Infinity, delay: f.d, ease: 'easeInOut' }} />
        ))}

        <rect width="1600" height="900" fill="url(#fadeBottom)" />
      </svg>
      </motion.div>
    </div>
  )
}
