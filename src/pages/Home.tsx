import { Link } from 'react-router-dom'
import { useReducedMotion, useTransform } from 'motion/react'
import { useScroll } from '../utils/scroll'
import { motion } from '../utils/loop'
import { Suspense, lazy, useRef, useState } from 'react'
import { ArrowDown, ArrowRight, MessageCircleHeart, Phone, X } from 'lucide-react'
import { AnimatePresence } from 'motion/react'
import { spotToOffer, dropSpot } from '../services/resume'
import { HeroScene } from '../components/HeroScene'
import { useHelp } from '../components/HelpContext'
import { SplitText, Magnetic, EXHALE } from '../utils/motion'
import { Marquee } from '../sections/Marquee'
import { Cairn } from '../sections/Cairn'
import { BreathOrb } from '../sections/BreathOrb'
import { TodayThing } from '../sections/TodayThing'
import { Rooms } from '../sections/Rooms'
import { Skyline } from '../sections/Skyline'
import { HelpBand } from '../sections/HelpBand'
import { touch } from '../services/prefs'

// Phones get a quicker entrance: the words still arrive one by one, but the page is readable sooner.
const PACE = touch ? 0.5 : 1
import { Wayfinder } from '../sections/Wayfinder'

/* Pick up where you left off: the last room or guide, if it was a while ago. Kept only on this phone. */
function PickUp({ delay }: { delay: number }) {
  const [spot, setSpot] = useState(() => spotToOffer())
  return (
    <AnimatePresence>
      {spot && (
        <motion.div key="pick" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0, transition: { duration: 0.9, ease: EXHALE, delay } }}
          exit={{ opacity: 0, y: -6, transition: { duration: 0.3 } }} className="relative z-10 mt-3 flex max-w-full items-center gap-1">
          <Link to={spot.to} state={spot.state} onClick={dropSpot}
            className="group inline-flex min-h-[44px] min-w-0 items-center gap-3 rounded-full bg-bg/85 py-1 pr-4 pl-1 text-[0.95rem] text-ink/85 no-underline backdrop-blur-md hover:text-ink">
            <span className="relative grid size-9 shrink-0 place-items-center rounded-full border border-line" aria-hidden="true">
              <motion.span className="h-3.5 w-2.5 rounded-[2px] bg-accent [clip-path:polygon(0_0,100%_0,100%_100%,50%_75%,0_100%)]"
                initial={{ transform: 'translateY(-6px)', opacity: 0 }} animate={{ transform: 'translateY(0px)', opacity: 1 }} transition={{ delay: delay + 0.4, duration: 0.7, ease: EXHALE }} />
            </span>
            <span className="min-w-0 truncate"><span className="text-muted sm:hidden">Continue</span><span className="hidden text-muted sm:inline">Pick up where you left off</span> <strong className={`font-semibold ${spot.sub ? 'hidden sm:inline' : ''}`}>{spot.title}</strong>{spot.sub && <> <span className="hidden text-muted sm:inline">·</span> <strong className="font-semibold">{spot.sub}</strong></>}</span>
            <ArrowRight size={16} className="shrink-0 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
          <button type="button" onClick={() => { dropSpot(); setSpot(null) }} aria-label="Not now" className="tap grid size-9 shrink-0 place-items-center rounded-full bg-bg/70 text-muted backdrop-blur-md hover:text-ink">
            <X size={15} aria-hidden="true" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function Hero() {
  const { open, reset } = useHelp()
  const reduce = useReducedMotion()
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [0, 140])
  const op = useTransform(scrollYProgress, [0, 0.7], [1, 0])
  const fade = (d: number) => ({ initial: { opacity: 0, y: reduce ? 0 : 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 1.1, ease: EXHALE, delay: d * PACE } })

  return (
    <section ref={ref} className="relative flex min-h-[100svh] items-start overflow-hidden">
      <HeroScene />
      <motion.div style={{ y, opacity: op }} className="relative z-10 mx-auto w-full max-w-[84rem] px-5 pt-32 sm:pt-40 lg:pt-44">
        <motion.p {...fade(0.2)} className="label flex items-center gap-3">
          <span className="inline-block h-px w-10 bg-ink/40" /> a quieter place to land <span lang="ur" className="font-urdu text-[0.95rem] normal-case tracking-normal">· پُرسکون</span>
        </motion.p>
        <h1 className="mt-6 max-w-[12ch] text-[3.3rem] leading-[0.95] sm:text-[5.6rem] lg:text-[7.4rem]">
          <SplitText delay={0.35 * PACE} step={0.09 * PACE} words={['You', 'don’t', 'have', 'to', 'carry', 'this']} />{' '}
          <span className="relative inline-block">
            <SplitText delay={0.95 * PACE} words={[['alone.', 'ital text-accent']]} />
            <svg viewBox="0 0 300 30" className="absolute -bottom-3 left-0 w-full overflow-visible" aria-hidden="true">
              <motion.path d="M4 20 C 60 6 130 26 190 14 S 280 10 296 16" fill="none" stroke="var(--glow)" strokeWidth="5" strokeLinecap="round"
                initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 1.7 * PACE, duration: 1.4, ease: EXHALE }} />
            </svg>
          </span>
        </h1>
        <motion.p {...fade(1.4)} className="mt-8 max-w-[42ch] text-[1.12rem] text-ink/80 sm:text-[1.25rem]">
          Make sense of anxiety, sleepless nights and heavy thoughts, with calm tools you can use right now and real people one tap away.
        </motion.p>
        <motion.div {...fade(1.6)} className="mt-9 flex flex-col gap-3 sm:flex-row">
          <Magnetic><Link to="/companion" className="btn btn-accent h-14 w-full px-7 text-base no-underline sm:w-auto">
            <MessageCircleHeart size={19} aria-hidden="true" />Talk to the companion</Link></Magnetic>
          <Magnetic><button type="button" onClick={open} className="btn btn-ghost h-14 w-full bg-bg/40 px-7 text-base backdrop-blur-sm sm:w-auto">
            <Phone size={18} aria-hidden="true" />Find a helpline</button></Magnetic>
        </motion.div>
        <motion.button {...fade(1.9)} type="button" onClick={reset} className="group relative z-10 mt-5 -ml-1 inline-flex min-h-[44px] items-center gap-3 rounded-full bg-bg/85 py-1 pr-4 pl-1 text-[0.98rem] text-ink/85 backdrop-blur-md hover:text-ink">
          <span className="relative grid size-9 place-items-center" aria-hidden="true">
            <motion.span className="absolute inset-0 rounded-full bg-[#e8955a]/30" animate={reduce ? {} : { scale: [1, 1.45, 1] }} transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }} />
            <span className="size-4 rounded-full bg-[radial-gradient(circle_at_40%_35%,#f6c08f,#e8955a_60%,#c96f3c)]" />
          </span>
          <span className="whitespace-nowrap"><strong className="font-semibold">Heart racing?</strong> <span className="sm:hidden">One-minute reset</span><span className="hidden sm:inline">Take a one-minute reset</span> <span className="inline-block transition-transform group-hover:translate-x-1">→</span></span>
        </motion.button>
        <PickUp delay={2.05 * PACE} />
      </motion.div>
      <motion.div {...fade(2.2)} className="absolute bottom-24 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 sm:flex lg:bottom-10">
        <span className="label">scroll gently</span>
        <motion.span animate={reduce ? {} : { y: [0, 8, 0] }} transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}><ArrowDown size={18} /></motion.span>
      </motion.div>
    </section>
  )
}

// the garden is far down the page, so it is fetched after the top is already on screen
const YourCorner = lazy(() => import('../sections/YourCorner').then((m) => ({ default: m.YourCorner })))

export default function Home() {
  return (<><Hero /><Marquee /><Cairn /><Wayfinder /><BreathOrb /><TodayThing /><Rooms /><Suspense fallback={<div className="min-h-[60rem] lg:min-h-[46rem]" />}><YourCorner /></Suspense><div className="zone relative overflow-hidden"><Skyline /></div><HelpBand /></>)
}
