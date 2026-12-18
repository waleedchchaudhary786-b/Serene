import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { EXHALE } from '../utils/motion'

export const REVIEWED = 'December 2026'

/** A small, honest line under every room: when the content was last checked and where to see how. */
export function Reviewed({ className = '' }: { className?: string }) {
  return (
    <motion.p initial={{ opacity: 0, transform: 'translateY(8px)' }} whileInView={{ opacity: 1, transform: 'none' }} viewport={{ once: true }} transition={{ duration: 0.7, ease: EXHALE }}
      className={`mx-auto flex max-w-[84rem] flex-wrap items-center gap-x-3 gap-y-1 px-5 py-5 text-[0.85rem] text-muted ${className}`}>
      <span className="relative grid size-2 place-items-center" aria-hidden="true">
        <span className="absolute size-2 animate-ping rounded-full bg-accent/40" /><span className="size-2 rounded-full bg-accent" />
      </span>
      <span>Content reviewed {REVIEWED}.</span>
      <Link to="/evidence" className="inline-flex min-h-10 items-center underline-offset-4">See the sources</Link>
      <span aria-hidden="true">·</span>
      <Link to="/about" className="inline-flex min-h-10 items-center underline-offset-4">How we check</Link>
      <span aria-hidden="true">·</span>
      <span>Not a substitute for professional care.</span>
    </motion.p>
  )
}
