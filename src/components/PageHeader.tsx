import { useRef, type CSSProperties, type ReactNode } from 'react'
import { motion, useReducedMotion, useTransform } from 'motion/react'
import { useScroll } from '../utils/scroll'
import { SplitText, EXHALE } from '../utils/motion'
import type { PageArtKind } from '../sections/PageArt'
import { ArtWindow } from '../sections/RoomScene'
import { PLACES } from '../data/places'
import { useTheme } from '../theme/ThemeProvider'
import { WaterEdge } from './WaterEdge'

/* The page wears the colour its card has; the three information pages, which have no card, wear quiet house colours. */
const QUIET: Partial<Record<PageArtKind, [string, string]>> = { evidence: ['#4e7565', '#f3ecdf'], about: ['#2f5d50', '#f3ecdf'], privacy: ['#3f3a34', '#f5ecdc'], questions: ['#2d4a63', '#eef2ec'], articles: ['#7b4a34', '#fff1e2'] }
const dress = (art?: PageArtKind): [string, string] => { const p = PLACES.find((x) => x.to === `/${art}`); return p ? [p.bg, p.fg] : (art && QUIET[art]) || ['#2f5d50', '#f3ecdf'] }
/* the two pale pages turn down their light at night, so opening one in the dark does not dazzle */
const AFTER_DARK: Partial<Record<PageArtKind, [string, string]>> = { family: ['#6a4430', '#fbe9d8'], progress: ['#34513f', '#ecf1e4'] }

/** The same two hills every page opening stands on, one behind the window and one in front of its foot. */
export const Hill = ({ far = false }: { far?: boolean }) => <svg aria-hidden="true" viewBox="0 0 1200 220" preserveAspectRatio="none" className={`ph-land ${far ? '' : 'ph-front'}`}>{far ? <path className="ph-far" d="M0 118C150 70 330 96 520 120S860 66 1010 84 1160 100 1200 88V220H0Z" /> : <path className="ph-near" d="M0 170C220 140 430 176 660 162S1030 146 1200 160V220H0Z" />}</svg>

/** The opening of every page that is not one of the five rooms: a field of the page's own colour, with its window standing
    on the hills at the foot. What the page adds underneath (counts, a note) sits on the page's own paper, below the water. */
export function PageHeader({ label, title, purpose, art, children }: { label: string; title: string; purpose: string; art?: PageArtKind; children?: ReactNode }) {
  const words = title.split(' ')
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion(), night = useTheme().theme === 'night'
  const [bg, fg] = (night && art && AFTER_DARK[art]) || dress(art)
  // the window sinks a little behind the near hill as you scroll away
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [0, 46])
  return (
    <>
      <section ref={ref} data-tone={fg === '#1d2320' ? 'light' : 'dark'} className="ph" style={{ background: bg, color: fg, '--g': bg, '--gf': fg } as CSSProperties}>
        {/* a faint star lattice, like light through a carved screen */}
        <span aria-hidden="true" className="jaali" />
        <div className="relative z-[1] mx-auto max-w-[84rem] px-5 pt-28 sm:pt-40">
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 0.85 }} transition={{ duration: 1 }} className="flex items-center gap-3 font-mono text-[0.72rem] tracking-[0.16em] uppercase">
            <motion.span className="inline-block h-px w-10 shrink-0 origin-left bg-current opacity-60 rtl:origin-right" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.9, ease: EXHALE, delay: 0.1 }} />{label}
          </motion.p>
          <h1 className="relative mt-4 max-w-[14ch] text-[3rem] leading-[0.98] sm:max-w-[11ch] sm:text-[4.8rem] lg:max-w-[13ch] lg:text-[6rem]">
            <SplitText delay={0.15} words={words.map((w, i) => (i === words.length - 1 ? [w, 'ital'] : w))} />
          </h1>
          <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 0.92, y: 0 }} transition={{ delay: 0.6, duration: 1, ease: EXHALE }} className="mt-5 max-w-[54ch] text-[1.12rem] sm:max-w-[min(46ch,calc(100%-17rem))] lg:max-w-[54ch]">{purpose}</motion.p>
        </div>
        <Hill far />
        {art && (
          <motion.div style={reduce ? undefined : { y }} className="ph-win">
            <motion.div className="h-full w-full" initial={{ opacity: 0, transform: reduce ? 'none' : 'translateY(40px)' }} animate={{ opacity: 1, transform: 'translateY(0px)' }} transition={{ duration: 1.3, ease: EXHALE, delay: 0.2 }}><ArtWindow art={art} bg={bg} fg={fg} className="h-full w-full" /></motion.div>
          </motion.div>
        )}
        <Hill />
        <WaterEdge color="var(--zone)" />
      </section>
      {children ? <div className="mx-auto max-w-[84rem] px-5 pb-10">{children}</div> : <div className="h-8" />}
    </>
  )
}
