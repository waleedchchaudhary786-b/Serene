import { Ico } from '../components/Ico'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { HELPLINES } from '../data/helplines'
import { SplitText, EXHALE } from '../utils/motion'
import { ArrowCircle, GlowLight, Underline, glow } from '../components/ArrowCircle'

/** The directory, as big tappable rows. Hover matches the next-room band: a light follows the pointer, the number is underlined, and the arrow hands off inside a filling circle. */
export function HelpBand() {
  const rows = HELPLINES.filter((h) => ['pk-1122', 'pk-1123', 'pk-rozan', 'pk-taskeen'].includes(h.id))
  return (
    <section className="zone relative overflow-hidden py-20 sm:py-28" aria-labelledby="heavy">
      <div className="mx-auto max-w-[84rem] px-5">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="label"><Ico n="call" lead />directory · free · confidential · no account</p>
            <SplitText as="h2" inView className="mt-4 block text-[2.8rem] sm:text-[4.2rem]" words={['If', 'today', 'is', ['heavy,', 'ital text-alert'], 'call.']} />
          </div>
          <Link to="/helplines" className="inline-block py-2.5 font-semibold text-exit-ink no-underline hover:underline">Every helpline, incl. outside Pakistan →</Link>
        </div>
        <ul className="mt-12 border-t border-ink/15">
          {rows.map((h, i) => (
            <motion.li key={h.id} initial={{ opacity: 0, transform: 'translateY(20px)' }} whileInView={{ opacity: 1, transform: 'none' }} viewport={{ once: true }} transition={{ delay: i * 0.08, duration: 0.8, ease: EXHALE }}>
              <a href={`tel:${h.tel}`} onPointerMove={glow} data-cursor="call"
                className="group relative grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-2 overflow-hidden border-b border-ink/15 py-6 no-underline sm:grid-cols-[minmax(12rem,0.9fr)_1.2fr_auto] sm:py-8">
                <GlowLight color="var(--accent)" size="22rem" />
                <span className="serif relative inline-block justify-self-start text-[clamp(1.9rem,10vw,2.6rem)] leading-none whitespace-nowrap text-ink sm:text-[3.6rem]" style={{ fontVariantNumeric: 'tabular-nums' }}>
                  {h.phone}
                  <Underline color="var(--accent)" />
                </span>
                <span className="relative col-span-2 row-start-2 text-muted sm:col-span-1 sm:row-start-1 sm:col-start-2">
                  <strong className="text-ink">{h.name}</strong> · {h.hours}
                </span>
                <ArrowCircle fg="var(--ink)" bg="var(--bg)" size={56} className="col-start-2 row-start-1 sm:col-start-3" />
              </a>
            </motion.li>
          ))}
        </ul>
        <p className="mt-8 max-w-[60ch] text-[0.95rem] text-muted">
          Late at night? 1123 says it is open day and night. If you are not safe, call 1122 or 115, or go to the nearest emergency department.
        </p>
      </div>
    </section>
  )
}
