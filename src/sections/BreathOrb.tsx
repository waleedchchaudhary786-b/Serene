import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useReducedMotion } from 'motion/react'
import { Link } from 'react-router-dom'
import { SplitText, Magnetic } from '../utils/motion'
import { SourceTag } from '../components/SourceTag'

// In for 4, out for 6: slow breathing with a longer out-breath, the pattern the research behind this site actually tested.
const PHASES = [
  { key: 'in', label: 'Breathe in', s: 4 },
  { key: 'out', label: 'Breathe out', s: 6 },
] as const

/** A live slow breath that only runs while you can see it. */
export function BreathOrb() {
  const ref = useRef<HTMLDivElement>(null)
  const visible = useInView(ref, { margin: '-20%' })
  const reduce = useReducedMotion()
  const [i, setI] = useState(0)
  const [left, setLeft] = useState<number>(PHASES[0].s)

  useEffect(() => {
    if (!visible) { setI(0); setLeft(PHASES[0].s); return }
    const t = setInterval(() => {
      setLeft((l) => {
        if (l > 1) return l - 1
        setI((x) => { const n = (x + 1) % PHASES.length; setLeft(PHASES[n].s); return n })
        return l
      })
    }, 1000)
    return () => clearInterval(t)
  }, [visible])

  const ph = PHASES[i]
  const big = ph.key !== 'out'
  const dots = Array.from({ length: 36 })

  return (
    <section ref={ref} className="relative overflow-hidden py-24 sm:py-32">
      <div className="mx-auto grid max-w-[84rem] items-center gap-14 px-5 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <p className="label">◌ try one with us</p>
          <SplitText as="h2" inView className="mt-4 block text-[2.6rem] sm:text-[3.8rem]"
            words={['One', 'slow', 'breath', 'can', ['change', 'ital text-accent'], ['the', 'ital text-accent'], ['room.', 'ital text-accent']]} />
          <p className="mt-6 max-w-[44ch] text-[1.1rem] text-muted">
            Breathing slowly, with the out-breath longer than the in-breath, steadies your heart rhythm. In studies, a single session of slow breathing lowered anxiety. Follow the circle for a few rounds. <SourceTag ids={['slowBreath', 'slowReview']} />
          </p>
          <div className="mt-8"><Magnetic><Link to="/toolkit" className="btn btn-ghost h-12 px-6 no-underline">Open the calm toolkit →</Link></Magnetic></div>
        </div>

        <div className="relative mx-auto grid aspect-square w-full max-w-[30rem] place-items-center" aria-live="polite">
          <div className="spin-slow absolute inset-0">
            {dots.map((_, k) => (
              <span key={k} className="absolute top-1/2 left-1/2 h-1.5 w-1.5 rounded-full bg-accent"
                style={{ transform: `rotate(${k * 10}deg) translateY(-min(15rem, 46vw))`, opacity: 0.2 + (k % 3) * 0.2 }} />
            ))}
          </div>
          <motion.div className="absolute inset-[12%] rounded-full bg-[radial-gradient(circle_at_35%_30%,var(--peach),var(--glow)_45%,var(--accent)_120%)] opacity-90"
            animate={reduce ? { opacity: big ? 0.95 : 0.6 } : { scale: big ? 1 : 0.6 }}
            transition={{ duration: ph.s, ease: [0.37, 0, 0.63, 1] }} />
          <motion.div className="absolute inset-[6%] rounded-full border border-accent/30"
            animate={reduce ? {} : { scale: big ? 1.04 : 0.66, opacity: big ? 1 : 0.4 }}
            transition={{ duration: ph.s, ease: [0.37, 0, 0.63, 1] }} />
          <div className="relative text-center text-[#1d2320]">
            <motion.p key={ph.key} initial={{ opacity: 0, y: 8, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 0.8 }} className="serif text-[2rem] sm:text-[2.4rem]">{ph.label}</motion.p>
            <p className="mt-1 font-mono text-sm tracking-widest">{left}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
