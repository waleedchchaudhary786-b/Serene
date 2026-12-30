import { Fragment, useEffect, useRef } from 'react'
import { useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from 'motion/react'
import { useScroll } from '../utils/scroll'
import { motion, useRest } from '../utils/loop'
import { useLang } from '../i18n/lang'
import { useTheme } from '../theme/ThemeProvider'
import { EXHALE, useMedia } from '../utils/motion'
import { DEPTH, HILLS, heroArt, heroClouds, heroCraters, heroK, heroStars, heroSvg } from './heroLand'

/** One hill with everything standing on it, on its own layer so the graphics chip moves it. */
function Layer({ i, mx, my, scrollY }: { i: number; mx: MotionValue<number>; my: MotionValue<number>; scrollY: MotionValue<number> }) {
  let x = useTransform(mx, (v) => v * DEPTH[i] * heroK()),
    yMouse = useTransform(my, (v) => v * DEPTH[i] * 0.35),
    yScroll = useTransform(scrollY, [0, 1], [0, -DEPTH[i] * 3.2]),
    y = useTransform(() => (yMouse.get() + yScroll.get()) * heroK())
  return (
    <motion.div className="absolute inset-0" style={{ x, y, willChange: 'transform' }}>
      {heroSvg(heroArt[i])}
    </motion.div>
  )
}

const STARS = Array.from({ length: 46 }, (_, i) => ({ x: (i * 197) % 1600, y: ((i * 89) % 380) + 20, r: i % 5 == 0 ? 1.8 : 1, d: (i % 7) * 0.7 })),
  FLIES = Array.from({ length: 14 }, (_, i) => ({ x: 180 + ((i * 113) % 1200), y: 560 + ((i * 47) % 220), d: i * 0.6 }))
export function HeroScene() {
  let { theme } = useTheme(),
    night = theme === 'night',
    reduce = useReducedMotion(),
    ref = useRef<HTMLDivElement>(null)
  useRest(ref)
  let mx = useSpring(useMotionValue(0), { stiffness: 40, damping: 18 }),
    my = useSpring(useMotionValue(0), { stiffness: 40, damping: 18 }),
    { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] }),
    glide = useSpring(scrollYProgress, { stiffness: 190, damping: 28, mass: 0.35, restDelta: 1e-4, restSpeed: 1e-3 }),
    q = reduce ? scrollYProgress : glide,
    discY = useTransform(q, (e) => e * 260 * heroK()),
    discScale = useTransform(q, [0, 1], [1, 1.25]),
    phone = useMedia('(max-width: 640px)'),
    touch = useMedia('(pointer: coarse)'),
    { lang } = useLang(),
    sceneY = useTransform(q, [0, 1], [0, 140]),
    D = phone ? { cx: 800, cy: 728, r: 70, h: 210 } : { cx: lang === 'ur' ? 500 : 1100, cy: 320, r: 92, h: 320 } // always across from the words, which sit on the right in Urdu
  ;useEffect(() => {
    if (reduce || !matchMedia('(pointer: fine)').matches) return
    let on = (e: PointerEvent) => {
      scrollY > innerHeight || (mx.set(e.clientX / innerWidth - 0.5), my.set(e.clientY / innerHeight - 0.5))
    }
    return addEventListener('pointermove', on), () => removeEventListener('pointermove', on)
  }, [mx, my, reduce])
  let disc = (
      <motion.g key={theme} initial={!reduce && { y: 320, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 2.2, ease: EXHALE, delay: 0.2 }}>
        <g>
          <circle cx={D.cx} cy={D.cy} r={D.h} fill="url(#halo)" />
          {!night && (
            <g fill="none" style={{ stroke: 'var(--disc)' }} strokeLinecap="round">
              <circle cx={D.cx} cy={D.cy} r={D.r * 1.24} strokeWidth="1.5" opacity=".4" />
              <circle cx={D.cx} cy={D.cy} r={D.r * 1.5} strokeWidth="2.4" strokeDasharray=".1 13" opacity=".5" />
            </g>
          )}
          {night && <circle cx={D.cx} cy={D.cy} r={D.r} style={{ fill: 'var(--disc)' }} opacity=".05" />}
          <g mask={night ? 'url(#moon)' : undefined}>
            <circle cx={D.cx} cy={D.cy} r={D.r} style={{ fill: 'var(--disc)' }} />
            {night
              ? heroCraters.map(([e, t, n], r) => <circle key={r} cx={D.cx + e * D.r} cy={D.cy + t * D.r} r={n * D.r} fill="#8f9a8c" opacity=".42" />)
              : [0.8, 0.56].map((e) => <circle key={e} cx={D.cx} cy={D.cy} r={D.r * e} fill="#fff0d2" opacity=".14" />)}
          </g>
        </g>
      </motion.g>
    ),
    sunAt = `calc(50% + ${(D.cx - 800) * heroK()}px) calc(100% - ${(900 - D.cy) * heroK()}px)`,
    sun = touch ? (
      disc
    ) : (
      <motion.div className="absolute inset-0" style={{ y: discY, scale: discScale, transformOrigin: sunAt, willChange: 'transform' }}>
        <motion.div
          className="absolute inset-0"
          style={{ transformOrigin: sunAt }}
          animate={reduce ? undefined : { scale: [1, 1.05, 1] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        >
          {heroSvg(disc)}
        </motion.div>
      </motion.div>
    )
  return (
    <div ref={ref} className="absolute inset-0 overflow-hidden" aria-hidden="true">
      <motion.div className="h-full w-full" style={touch && !reduce ? { y: sceneY, willChange: 'transform' } : undefined}>
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" className="h-full w-full">
          <defs>
            <linearGradient id="sky" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" style={{ stopColor: 'var(--sky-1)' }} className="transition-all duration-1000" />
              <stop offset=".55" style={{ stopColor: 'var(--sky-2)' }} />
              <stop offset="1" style={{ stopColor: 'var(--sky-3)' }} />
            </linearGradient>
            <radialGradient id="mistg">
              <stop offset="0" style={{ stopColor: 'var(--surface)', stopOpacity: 0.7 }} />
              <stop offset="1" style={{ stopColor: 'var(--surface)', stopOpacity: 0 }} />
            </radialGradient>
            <radialGradient id="halo">
              <stop offset="0" style={{ stopColor: 'var(--disc-halo)', stopOpacity: 0.55 }} />
              <stop offset=".45" style={{ stopColor: 'var(--disc-halo)', stopOpacity: 0.16 }} />
              <stop offset="1" style={{ stopColor: 'var(--disc-halo)', stopOpacity: 0 }} />
            </radialGradient>
            <mask id="moon">
              <rect width="1600" height="900" fill="#fff" />
              <circle cx={D.cx + D.r * 0.52} cy={D.cy - D.r * 0.22} r={D.r * 0.85} fill="#000" />
            </mask>
            <filter id="soft">
              <feGaussianBlur stdDeviation="30" />
            </filter>
            <linearGradient id="fadeBottom" x1="0" x2="0" y1="0" y2="1">
              <stop offset=".72" style={{ stopColor: 'var(--bg)', stopOpacity: 0 }} />
              <stop offset="1" style={{ stopColor: 'var(--bg)', stopOpacity: 1 }} />
            </linearGradient>
          </defs>
          <rect width="1600" height="900" fill="url(#sky)" />
          {STARS.map((s, i) => (
            <circle
              key={i}
              cx={s.x}
              cy={s.y}
              r={s.r}
              style={{ fill: 'var(--star)', animationDelay: `${s.d}s` }}
              className={`${night && i % (touch ? 4 : 3) == 0 ? 'twinkle ' : ''}transition-[fill] duration-1000`}
            />
          ))}
        </svg>
        {!phone && (touch ? heroSvg(sun) : sun)}
        {/* On a phone the words and buttons cover the hills, so the moon (by day, the sun) hangs in the open sky
            beside the heading, where nothing can hide it. */}
        {phone && (
          <svg viewBox={`${D.cx - D.r} ${D.cy - D.r} ${D.r * 2} ${D.r * 2}`} className="hero-moon">{disc}</svg>
        )}
        {heroSvg(
          <Fragment>
            {night ? heroStars : heroClouds}
            <g opacity={night ? 0.35 : 0.6}>
              <ellipse cx="500" cy="500" rx="560" ry="70" fill="url(#mistg)" className={touch ? undefined : 'mist-drift'} />
              <ellipse cx="1200" cy="590" rx="640" ry="76" fill="url(#mistg)" style={{ animationDelay: '-20s' }} className={touch ? undefined : 'mist-drift'} />
            </g>
          </Fragment>
        )}
        {touch
          ? heroSvg(
              HILLS.map((_, i) => (
                <g key={i}>
                  {heroArt[i]}
                </g>
              )),
              { willChange: 'transform' }
            )
          : HILLS.map((_, i) => (
              <Fragment key={i}>
                <Layer i={i} mx={mx} my={my} scrollY={q} />
              </Fragment>
            ))}
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full">
          {!night && (
            <g style={{ stroke: 'var(--hill-5)' }} strokeWidth="2" fill="none" strokeLinecap="round" opacity=".55">
              <path className="bird" d="M0 200 q8 -8 16 0 q8 -8 16 0" />
              <path className="bird" style={{ animationDelay: '-12s' }} d="M0 250 q6 -6 12 0 q6 -6 12 0" />
              <path className="bird" style={{ animationDelay: '-25s' }} d="M0 170 q7 -7 14 0 q7 -7 14 0" />
            </g>
          )}
          {!night &&
            !reduce &&
            FLIES.slice(0, touch ? 5 : FLIES.length).map((f, i) => (
              <motion.circle
                key={`m${i}`}
                cx={f.x}
                cy={f.y - 120}
                r={i % 3 ? 1.6 : 2.4}
                style={{ fill: '#fff6e6' }}
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 0.7, 0], y: [0, -60 - (i % 4) * 20], x: [0, i % 2 ? 14 : -14] }}
                transition={{ duration: 9 + (i % 5), repeat: Infinity, delay: f.d * 1.3, ease: 'easeInOut' }}
              />
            ))}
          {night &&
            FLIES.slice(0, touch ? 6 : FLIES.length).map((f, i) => (
              <motion.circle
                key={i}
                cx={f.x}
                cy={f.y}
                r="2.4"
                style={{ fill: 'var(--firefly)', stroke: 'var(--firefly)', strokeWidth: '9', strokeOpacity: 0.16 }}
                initial={{ opacity: 0 }}
                animate={reduce ? { opacity: 0.7 } : { opacity: [0, 0.9, 0], x: [0, 18, -10, 0], y: [0, -24, -8, 0] }}
                transition={{ duration: 7 + (i % 4), repeat: Infinity, delay: f.d, ease: 'easeInOut' }}
              />
            ))}
          <rect width="1600" height="900" fill="url(#fadeBottom)" />
        </svg>
      </motion.div>
    </div>
  )
}
