/* One motion kit for the whole site. Slow, organic, exhale-shaped. */
import { motion, useReducedMotion, type HTMLMotionProps, type Variants } from 'motion/react'
import { Children, type ReactNode } from 'react'

export const EXHALE = [0.22, 1, 0.36, 1] as const
export const DUR = { quick: 0.3, base: 0.45, slow: 0.6 } as const

/** Gentle opacity + 12px rise. Fires once. Children stagger if `stagger` is set. */
export function Reveal({ children, delay = 0, stagger, className, as = 'div' }: {
  children: ReactNode; delay?: number; stagger?: number; className?: string; as?: 'div' | 'section' | 'ul' | 'li'
}) {
  const reduce = useReducedMotion()
  const M = motion[as] as typeof motion.div
  const item: Variants = {
    hidden: { opacity: 0, y: reduce ? 0 : 12 },
    show: { opacity: 1, y: 0, transition: { duration: DUR.slow, ease: EXHALE } },
  }
  if (!stagger) {
    return (
      <M className={className} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-40px' }}
        variants={item} transition={{ delay }}>
        {children}
      </M>
    )
  }
  return (
    <M className={className} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-40px' }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: stagger, delayChildren: delay } } }}>
      {Children.map(children, (c) => <motion.div variants={item}>{c}</motion.div>)}
    </M>
  )
}

/** Smooth scale/opacity envelope that follows a breathing phase. */
export function BreathingPulse({ phase, seconds, className, children }: {
  phase: 'in' | 'hold' | 'out' | 'rest'; seconds: number; className?: string; children?: ReactNode
}) {
  const reduce = useReducedMotion()
  const big = phase === 'in' || phase === 'hold'
  return (
    <motion.div className={className}
      animate={reduce ? { opacity: big ? 1 : 0.6 } : { scale: big ? 1 : 0.62, opacity: big ? 1 : 0.7 }}
      transition={{ duration: phase === 'hold' || phase === 'rest' ? 0.4 : seconds, ease: [0.37, 0, 0.63, 1] }}>
      {children}
    </motion.div>
  )
}

/** Soft cross-fade between routes. */
export function PageTransition({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      initial={{ opacity: 0, y: reduce ? 0 : 8 }}
      animate={{ opacity: 1, y: 0, transition: { duration: DUR.slow, ease: EXHALE } }}
      exit={{ opacity: 0, transition: { duration: DUR.quick, ease: EXHALE } }}>
      {children}
    </motion.div>
  )
}

/** Subtle tactile press. No bounce. */
export function Pressable(props: HTMLMotionProps<'button'>) {
  const reduce = useReducedMotion()
  return <motion.button whileTap={reduce ? undefined : { scale: 0.975 }} transition={{ duration: 0.2, ease: EXHALE }} {...props} />
}
