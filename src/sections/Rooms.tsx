import { useTheme } from '../theme/ThemeProvider'
import { nightRooms } from './nightRooms'
import type { SceneKind } from './scenes'
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion, useTransform } from 'motion/react'
import { useScroll } from '../utils/scroll'
import { RoomView } from './RoomScene'
import { ArrowCircle, Underline } from '../components/ArrowCircle'
import { morphFrom } from '../components/RouteCurtain'
import { Tilt } from '../components/Tilt'
import { SplitText, useMedia } from '../utils/motion'

const ROOMS = [
  { to: '/understand', n: '01', title: 'Understand', kind: 'understand', bg: '#2f5d50', fg: '#f3ecdf', text: 'Plain, kind guides to anxiety, sleep loss and heavy thoughts. What is happening in your body, and why it is not your fault.' },
  { to: '/loop', n: '02', title: 'The Loop', kind: 'loop', bg: '#b04a2e', fg: '#fff6ec', text: 'Worry steals sleep, tiredness feeds worry. See how the circle turns, and the small places you can step out of it.' },
  { to: '/toolkit', n: '03', title: 'Calm Toolkit', kind: 'toolkit', bg: '#e9b48c', fg: '#1d2320', text: 'Six tools that work in minutes, from one slow breath to a bedtime story. What you write never leaves your device.' },
  { to: '/lifestyle', n: '04', title: 'Daily Shifts', kind: 'lifestyle', bg: '#c9d3c6', fg: '#1d2320', text: 'Tiny habits sorted by how much energy you actually have today, from still in bed to ready for a walk.' },
  { to: '/community', n: '05', title: 'Community', kind: 'community', bg: '#1f3a33', fg: '#eae5d8', text: 'Small wins and a weekly check-in, written by people who get it. Gently moderated, kind by design.' },
] as const

function Card({ r: day, i }: { r: typeof ROOMS[number]; i: number }) {
  const { theme } = useTheme(), r = (theme === 'night' ? { ...day, ...nightRooms[day.to] } : day) as { to: string; n: string; title: string; kind: SceneKind; bg: string; fg: string; text: string; scene?: SceneKind }
  return (
    <Link to={r.to} onClick={(e) => morphFrom(e.currentTarget, r.bg)} data-cursor="enter" className="rm-card group relative flex h-[min(34rem,52svh)] w-[min(26rem,78vw)] shrink-0 lg:h-[min(34rem,72vh)] flex-col overflow-hidden rounded-[2rem] p-7 no-underline sm:p-9"
      style={{ background: r.bg, color: r.fg, '--on-room': r.fg, '--rm': r.bg } as CSSProperties}>
      <RoomView kind={r.kind} scene={r.scene} n={`0${i + 1}`} fg={r.fg} />
      <div className="rm-head"><span className="font-mono text-sm">{r.n} / 05</span><ArrowCircle fg={r.fg} bg={r.bg} size={44} /></div>
      <h3 className="text-[2.2rem] sm:text-[3rem]"><span className="relative inline-block">{r.title}<Underline color={r.fg} /></span></h3>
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
  // in Urdu the cards run off to the left, so the row slides to the right to bring them in
  const rtl = document.documentElement.dir === 'rtl', by = rtl ? dist : -dist
  const x = useTransform(scrollYProgress, (v) => v * by)
  const flow = typeof CSS < 'u' && CSS.supports('animation-range', 'contain 0% contain 100%')

  const head = (
    <div className="mb-6 px-5 lg:mb-0 lg:w-[30rem] lg:shrink-0 lg:pl-[max(1.25rem,calc((100vw-84rem)/2+1.25rem))]">
      <p className="label">inside serene</p>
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
    <section ref={ref} className={flow ? 'rooms-flow relative' : 'relative'} style={{ height: `calc(100svh + ${dist}px)`, ['--rooms-x' as string]: `${by}px` }}>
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
