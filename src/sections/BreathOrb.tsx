import { Ico } from '../components/Ico'
import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useReducedMotion } from 'motion/react'
import { Link } from 'react-router-dom'
import { SplitText, Magnetic } from '../utils/motion'
import { SourceTag } from '../components/SourceTag'
import { BuddyFace } from '../components/chat/Face'

// In for 4, out for 6: slow breathing with a longer out-breath, the pattern the research behind this site actually tested.
const PHASES = [
  { key: 'in', label: 'Breathe in', s: 4 },
  { key: 'out', label: 'Breathe out', s: 6 },
] as const

/** A live slow breath that only runs while you can see it, led by the companion's face. */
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
          <p className="label"><Ico n="wind" lead />try one with us</p>
          <SplitText as="h2" inView className="mt-4 block text-[2.6rem] sm:text-[3.8rem]"
            words={['One', 'slow', 'breath', 'can', ['change', 'ital text-accent'], ['the', 'ital text-accent'], ['room.', 'ital text-accent']]} />
          <p className="mt-6 max-w-[44ch] text-[1.1rem] text-muted">
            Breathing slowly, with the out-breath longer than the in-breath, steadies your heart rhythm. In studies, a single session of slow breathing lowered anxiety. Breathe along with the face for a few rounds. <SourceTag ids={['slowBreath', 'slowReview']} />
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
          {/* no orb: Kiran by day (Mahtab at night) breathes with you, swelling on the in-breath and blowing out slowly on the out-breath */}
          <div className="relative flex flex-col items-center text-center">
            <motion.div className="w-[min(16rem,62vw)] [&>svg]:h-auto [&>svg]:w-full" animate={reduce ? {} : { y: big ? -6 : 4 }} transition={{ duration: ph.s, ease: [0.37, 0, 0.63, 1] }}>
              <BuddyFace size={256} still gaze force={ph.key === 'in' ? 'inhale' : 'exhale'} breath={visible && !reduce ? { phase: ph.key, s: ph.s } : undefined} />
            </motion.div>
            <motion.p key={ph.key} initial={{ opacity: 0, y: 8, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 0.8 }} className="serif mt-3 text-[1.9rem] sm:text-[2.2rem]">{ph.label}</motion.p>
            <p className="mt-1 font-mono text-sm tracking-widest text-muted">{left}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
