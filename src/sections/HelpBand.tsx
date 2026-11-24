import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { HELPLINES } from '../data/helplines'
import { SplitText, EXHALE } from '../utils/motion'

/** The directory, as big tappable rows. Hover fills each row from the left. */
export function HelpBand() {
  const rows = HELPLINES.filter((h) => ['pk-1122', 'pk-rozan', 'pk-taskeen', 'pk-1166'].includes(h.id))
  return (
    <section className="zone relative overflow-hidden py-20 sm:py-28" aria-labelledby="heavy">
      <div className="mx-auto max-w-[84rem] px-5">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="label">§ directory · free · confidential · no account</p>
            <SplitText as="h2" inView className="mt-4 block text-[2.8rem] sm:text-[4.2rem]" words={['If', 'today', 'is', ['heavy,', 'ital text-alert'], 'call.']} />
          </div>
          <Link to="/helplines" className="font-semibold text-exit-ink no-underline hover:underline">Every helpline, incl. outside Pakistan →</Link>
        </div>
        <ul className="mt-12 border-t border-ink/15">
          {rows.map((h, i) => (
            <motion.li key={h.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08, duration: 0.8, ease: EXHALE }}>
              <a href={`tel:${h.tel}`} className="group relative grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1 border-b border-ink/15 py-6 no-underline sm:grid-cols-[minmax(12rem,0.9fr)_1.2fr_auto] sm:py-8">
                <span className="absolute inset-0 origin-left scale-x-0 bg-accent transition-transform duration-700 ease-[var(--ease-exhale)] group-hover:scale-x-100" />
                <span className="relative serif text-[2.6rem] leading-none text-ink transition-colors duration-500 group-hover:text-on-accent sm:text-[3.6rem]" style={{ fontVariantNumeric: 'tabular-nums' }}>{h.phone}</span>
                <span className="relative col-span-2 row-start-2 text-muted transition-colors duration-500 group-hover:text-on-accent sm:col-span-1 sm:row-start-1 sm:col-start-2">
                  <strong className="text-ink transition-colors duration-500 group-hover:text-on-accent">{h.name}</strong> · {h.hours}
                </span>
                <span className="relative col-start-2 row-start-1 inline-flex h-12 w-12 items-center justify-center rounded-full border border-ink/25 text-ink transition-all duration-500 group-hover:rotate-[-45deg] group-hover:border-on-accent group-hover:text-on-accent sm:col-start-3">→</span>
              </a>
            </motion.li>
          ))}
        </ul>
        <p className="mt-8 max-w-[60ch] text-[0.95rem] text-muted">
          Late at night and not safe? We couldn’t confirm a round-the-clock mental health line in Pakistan, so call 1122 or 115, or go to the nearest emergency department.
        </p>
      </div>
    </section>
  )
}
