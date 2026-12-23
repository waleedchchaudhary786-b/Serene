import { useRef, type ReactNode } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { SplitText, EXHALE } from '../utils/motion'
import { PageArt, type PageArtKind } from '../sections/PageArt'

export function PageHeader({ index, label, title, purpose, art, children }: { index?: string; label: string; title: string; purpose: string; art?: PageArtKind; children?: ReactNode }) {
  const words = title.split(' ')
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  // the drawing sinks a little slower than the page, so the header has some depth as you scroll away
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [0, 60])
  return (
    <header ref={ref} className="relative mx-auto max-w-[84rem] px-5 pt-32 pb-10 sm:pt-44">
      {/* a faint star lattice, like light through a carved screen, gathered round the drawing */}
      <span aria-hidden="true" className="jaali" />
      {art && (
        <motion.div style={reduce ? undefined : { y }} className="pointer-events-none absolute top-[5.6rem] end-5 size-24 sm:top-36 sm:size-48 lg:top-32 lg:end-12 lg:size-80">
          <motion.div className="art-stage h-full w-full" initial={{ opacity: 0, scale: reduce ? 1 : 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.4, ease: EXHALE, delay: 0.25 }}><PageArt kind={art} /></motion.div>
        </motion.div>
      )}
      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }} className="label relative flex items-center gap-3 pe-28 sm:pe-0">
        <motion.span className="inline-block h-px w-10 shrink-0 origin-left bg-ink/40 rtl:origin-right" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.9, ease: EXHALE, delay: 0.1 }} />{index && <span className="text-glow-ink">{index}</span>}{label}
      </motion.p>
      <h1 className={`relative mt-5 max-w-[14ch] text-[3rem] leading-[0.98] sm:text-[5rem] lg:text-[6.4rem] ${art ? 'pt-6 sm:max-w-[11ch] sm:pt-0 lg:max-w-[13ch]' : ''}`}>
        <SplitText delay={0.15} words={words.map((w, i) => (i === words.length - 1 ? [w, 'ital text-accent'] : w))} />
      </h1>
      <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 1, ease: EXHALE }} className="relative mt-6 max-w-[56ch] text-[1.15rem] text-muted">{purpose}</motion.p>
      {children}
    </header>
  )
}
