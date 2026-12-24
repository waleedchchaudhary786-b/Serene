import { Ico, PLACE_ICON } from './Ico'
import { useRef, type ReactNode } from 'react'
import { motion, useReducedMotion, useTransform } from 'motion/react'
import { useScroll } from '../utils/scroll'
import { SplitText, EXHALE } from '../utils/motion'
import type { PageArtKind } from '../sections/PageArt'
import { ArtWindow } from '../sections/RoomScene'
import { PLACES } from '../data/places'

/* The page wears the colour its card has; the three information pages, which have no card, wear quiet house colours. */
const QUIET: Partial<Record<PageArtKind, [string, string]>> = { evidence: ['#4e7565', '#f3ecdf'], about: ['#2f5d50', '#f3ecdf'], privacy: ['#3f3a34', '#f5ecdc'] }
const dress = (art: PageArtKind): [string, string] => { const p = PLACES.find((x) => x.to === `/${art}`); return p ? [p.bg, p.fg] : QUIET[art] ?? ['#2f5d50', '#f3ecdf'] }

export function PageHeader({ label, title, purpose, art, children }: { label: string; title: string; purpose: string; art?: PageArtKind; children?: ReactNode }) {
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
        <motion.div style={reduce ? undefined : { y }} className="pointer-events-none absolute top-[5.4rem] end-5 h-[6.4rem] w-[5.6rem] sm:top-32 sm:h-56 sm:w-44 lg:top-28 lg:bottom-8 lg:end-12 lg:h-auto lg:max-h-[24rem] lg:w-[19rem]">
          <motion.div className="h-full w-full" initial={{ opacity: 0, scale: reduce ? 1 : 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.4, ease: EXHALE, delay: 0.25 }}><ArtWindow art={art} bg={dress(art)[0]} fg={dress(art)[1]} className="h-full w-full" /><span className="absolute -inset-x-2 -bottom-1.5 h-1.5 rounded-full sm:-inset-x-4 sm:-bottom-2 sm:h-2" style={{ background: `color-mix(in oklab, ${dress(art)[0]} 80%, var(--ink))` }} /></motion.div>
        </motion.div>
      )}
      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }} className="label relative flex items-center gap-3 pe-28 sm:pe-0">
        <motion.span className="inline-block h-px w-10 shrink-0 origin-left bg-ink/40 rtl:origin-right" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.9, ease: EXHALE, delay: 0.1 }} />{art && PLACE_ICON[`/${art}`] && <Ico n={PLACE_ICON[`/${art}`]} size={17} className="text-glow-ink" />}{label}
      </motion.p>
      <h1 className={`relative mt-5 max-w-[14ch] text-[3rem] leading-[0.98] sm:text-[5rem] lg:text-[6.4rem] ${art ? 'pt-6 sm:max-w-[11ch] sm:pt-0 lg:max-w-[13ch]' : ''}`}>
        <SplitText delay={0.15} words={words.map((w, i) => (i === words.length - 1 ? [w, 'ital text-accent'] : w))} />
      </h1>
      <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 1, ease: EXHALE }} className="relative mt-6 max-w-[56ch] text-[1.15rem] text-muted">{purpose}</motion.p>
      {children}
    </header>
  )
}
