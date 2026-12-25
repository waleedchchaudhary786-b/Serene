import { motion, useReducedMotion } from 'motion/react'
import { EXHALE } from '../utils/motion'

/** Numbered advice as a short climb: a small window for each step, joined by a line that draws itself as you read.
    It takes its colour from the --g and --gf of the block it stands in. */
export function Steps({ items, className = '' }: { items: readonly (readonly [string, string])[]; className?: string }) {
  const reduce = useReducedMotion()
  return (
    <ol className={`relative space-y-5 ${className}`}>
      <span aria-hidden="true" className="grow-line absolute top-6 bottom-10 start-[1.45rem] w-[3px] rounded-full bg-[var(--gl)]" />
      {items.map(([t, s], k) => (
        <motion.li key={t} initial={{ opacity: 0, transform: reduce ? 'none' : 'translateY(14px)' }} whileInView={{ opacity: 1, transform: 'translateY(0px)' }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.7, delay: 0.05 * k, ease: EXHALE }} className="relative flex gap-4">
          <span aria-hidden="true" className="dg-num serif relative z-10 text-[1.35rem]">{k + 1}</span>
          <div className="min-w-0 pt-1"><p className="text-[1.05rem] font-semibold">{t}</p><p className="mt-0.5 text-muted">{s}</p></div>
        </motion.li>
      ))}
    </ol>
  )
}
