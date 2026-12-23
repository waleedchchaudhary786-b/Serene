import { useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { RoomArt } from './RoomArt'
import { Tilt } from '../components/Tilt'
import { SplitText, useMedia } from '../utils/motion'

const ROOMS = [
  { to: '/understand', n: '01', title: 'Understand', kind: 'understand', bg: '#2f5d50', fg: '#f3ecdf', text: 'Plain, kind guides to anxiety, sleep loss and heavy thoughts. What is happening in your body, and why it is not your fault.' },
  { to: '/loop', n: '02', title: 'The Loop', kind: 'loop', bg: '#b04a2e', fg: '#fff6ec', text: 'Worry steals sleep, tiredness feeds worry. See how the circle turns, and the small places you can step out of it.' },
  { to: '/toolkit', n: '03', title: 'Calm Toolkit', kind: 'toolkit', bg: '#e9b48c', fg: '#1d2320', text: 'Six tools that work in minutes, from one slow breath to a bedtime story. What you write never leaves your device.' },
  { to: '/lifestyle', n: '04', title: 'Daily Shifts', kind: 'lifestyle', bg: '#c9d3c6', fg: '#1d2320', text: 'Tiny habits sorted by how much energy you actually have today, from still in bed to ready for a walk.' },
  { to: '/community', n: '05', title: 'Community', kind: 'community', bg: '#1f3a33', fg: '#eae5d8', text: 'Small wins and a weekly check-in, written by people who get it. Gently moderated, kind by design.' },
] as const

function Card({ r, i }: { r: typeof ROOMS[number]; i: number }) {
  return (
    <Link to={r.to} data-cursor="enter" className="group relative flex h-[min(34rem,52svh)] w-[min(26rem,78vw)] shrink-0 lg:h-[min(34rem,72vh)] flex-col overflow-hidden rounded-[2rem] p-7 no-underline sm:p-9"
      style={{ background: r.bg, color: r.fg, ['--on-room' as string]: r.fg }}>
      <span aria-hidden className="pointer-events-none absolute top-16 right-7 serif text-[6.5rem] leading-none opacity-40 transition-all duration-700 ease-[var(--ease-exhale)] group-hover:-translate-y-1 group-hover:opacity-70 sm:text-[8rem]"
        style={{ color: 'transparent', WebkitTextStroke: `1.5px ${r.fg}` }}>{String(i + 1).padStart(2, '0')}</span>
      <div className="flex items-baseline justify-between">
        <span className="font-mono text-sm opacity-70">{r.n} / 05</span>
        <span className="text-2xl transition-transform duration-700 ease-[var(--ease-exhale)] group-hover:translate-x-1 group-hover:-translate-y-1">↗</span>
      </div>
      <div style={{ willChange: 'transform' }} className="relative mx-auto my-auto h-28 w-28 sm:h-44 sm:w-44 transition-transform duration-[1200ms] ease-[var(--ease-exhale)] group-hover:scale-110 sm:h-52 sm:w-52">
        <RoomArt kind={r.kind} />
      </div>
      <h3 className="text-[2.2rem] sm:text-[3rem]">{r.title}</h3>
      <p className="mt-2 text-[0.95rem] leading-relaxed opacity-85 sm:mt-3 sm:text-[1rem]">{r.text}</p>
    </Link>
  )
}

export function Rooms() {
  const wide = useMedia('(min-width: 1024px)')
  const reduce = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const [dist, setDist] = useState(0)
  useLayoutEffect(() => {
    const m = () => track.current && setDist(Math.max(0, track.current.scrollWidth - innerWidth + (wide ? 140 : 40)))
    m(); addEventListener('resize', m); return () => removeEventListener('resize', m)
  }, [wide])
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const x = useTransform(scrollYProgress, [0, 1], [0, -dist])
  const flow = typeof CSS < 'u' && CSS.supports('animation-range', 'contain 0% contain 100%')
  const rtl = document.documentElement.dir === 'rtl'

  const head = (
    <div className="mb-6 px-5 lg:mb-0 lg:w-[30rem] lg:shrink-0 lg:pl-[max(1.25rem,calc((100vw-84rem)/2+1.25rem))]">
      <p className="label">✦ inside serene</p>
      <SplitText as="h2" inView className="mt-3 block text-[2.4rem] sm:text-[3.4rem] lg:text-[4rem]" words={['Five', 'rooms,', ['open', 'ital text-accent'], ['any', 'ital text-accent'], ['time.', 'ital text-accent']]} />
      <p className="mt-3 max-w-[34ch] text-muted lg:mt-5">No sign-up. Wander in, stay as long as you need, leave whenever you like.</p>
    </div>
  )

  if (reduce) {
    return (
      <section className="py-24">
        {head}
        <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-6 [scrollbar-width:none]">
          {ROOMS.map((r, i) => <div key={r.to} className="snap-center"><Card r={r} i={i} /></div>)}
        </div>
        <p className="label px-5">← swipe to explore →</p>
      </section>
    )
  }

  // The cards slide sideways as you scroll down, at every screen size.
  // Wide screens: the heading rides along at the front of the track. Narrow screens: it stays put above the cards.
  return (
    <section ref={ref} className={flow ? 'rooms-flow relative' : 'relative'} style={{ height: `calc(100svh + ${dist}px)`, ['--rooms-x' as string]: `${-dist}px` }}>
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden pt-16 lg:pt-0">
        {!wide && <div className="shrink-0">{head}</div>}
        <motion.div ref={track} style={flow ? { willChange: 'transform' } : { x, willChange: 'transform' }} className="rooms-track flex items-center gap-4 pr-5 pl-5 lg:gap-6 lg:pr-10 lg:pl-0">
          {wide && head}
          {ROOMS.map((r, i) => <Tilt key={r.to} className="shrink-0"><Card r={r} i={i} /></Tilt>)}
        </motion.div>
        <div className="mx-auto mt-6 h-px w-[min(84rem,90vw)] bg-line lg:mt-10"><motion.div style={flow ? { transformOrigin: rtl ? '100% 50%' : '0% 50%' } : { scaleX: scrollYProgress, originX: rtl ? 1 : 0 }} className="rooms-line h-px bg-ink" /></div>
      </div>
    </section>
  )
}
