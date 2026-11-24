import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import { SplitText, EXHALE } from '../utils/motion'

export function PageHeader({ index, label, title, purpose, children }: { index?: string; label: string; title: string; purpose: string; children?: ReactNode }) {
  const words = title.split(' ')
  return (
    <header className="relative mx-auto max-w-[84rem] px-5 pt-32 pb-10 sm:pt-44">
      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }} className="label flex items-center gap-3">
        <span className="inline-block h-px w-10 bg-ink/40" />{index && <span className="text-glow-ink">{index}</span>}{label}
      </motion.p>
      <h1 className="mt-5 max-w-[14ch] text-[3rem] leading-[0.98] sm:text-[5rem] lg:text-[6.4rem]">
        <SplitText delay={0.15} words={words.map((w, i) => (i === words.length - 1 ? [w, 'ital text-accent'] : w))} />
      </h1>
      <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 1, ease: EXHALE }} className="mt-6 max-w-[56ch] text-[1.15rem] text-muted">{purpose}</motion.p>
      {children}
    </header>
  )
}
