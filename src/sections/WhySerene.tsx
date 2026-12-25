import { motion, useReducedMotion } from 'motion/react'
import { SourceTag } from '../components/SourceTag'
import { EXHALE } from '../utils/motion'

/* What usually goes wrong with mental health sites and apps, with the evidence, and what Serene does instead.
   No other service is named: the point is the gap, not the people trying to fill it. */
const ROWS: { usual: string; here: string; src: string[] }[] = [
  { usual: 'Many of the best known apps charge a monthly fee.', here: 'Everything here is free. No account, no ads, no trial.', src: ['appCost'] },
  { usual: 'When Dawn reviewed one mental health app here in 2023, it asked for a CNIC number before you could begin.', here: 'No CNIC, no name, no phone number. Open it and start.', src: ['dawnCnic'] },
  { usual: 'In 2026, 28% of women online in Pakistan were still using someone else’s phone. Few apps plan for that.', here: 'Tell Serene the phone is shared, and it forgets what you wrote.', src: ['sharedPhone'] },
  { usual: 'In one review, 82% of privacy policies described sharing data with other companies.', here: 'What you write in the tools stays on your phone.', src: ['appReview'] },
  { usual: 'In the same review, only a third of apps offered help for suicide risk.', here: 'Emergency numbers are one tap away on every page.', src: ['appReview'] },
  { usual: 'Reviews find that people often stop using them, and that they struggle in an emergency.', here: 'Tools that work in a minute, a streak that forgives missed days, and real people before a chatbot.', src: ['appPitfalls'] },
  { usual: 'Few are written for places like Pakistan. In one review, 31 of 80 studies even discussed fitting the culture.', here: 'Written here, in Urdu and English: Ammi and Abbu, exams, Ramadan, nazar and “log kya kahenge”.', src: ['appCulture'] },
]

export function WhySerene() {
  const reduce = useReducedMotion()
  return (
    <section aria-labelledby="why-h">
      <h2 id="why-h" className="text-[2.2rem] sm:text-[3rem]">What often goes wrong, and what we do instead</h2>
      <ol className="mt-7 space-y-3">
        {ROWS.map((r, i) => (
          <motion.li key={r.here} initial="off" whileInView="on" viewport={{ once: true, margin: '-70px' }} className="grid overflow-hidden rounded-[1.5rem] border border-line bg-surface md:grid-cols-[0.85fr_1fr]">
            <div className="p-5 sm:p-6"><p className="text-muted">{r.usual}</p><SourceTag ids={r.src} className="mt-3" /></div>
            <div className="relative overflow-hidden p-5 sm:p-6">
              <motion.span aria-hidden="true" className="sweep absolute inset-0 bg-[color-mix(in_oklab,var(--accent)_13%,var(--surface))]" variants={{ off: { scaleX: reduce ? 1 : 0 }, on: { scaleX: 1, transition: { duration: 1.1, delay: 0.1 + (i % 2) * 0.08, ease: EXHALE } } }} />
              <motion.p className="serif relative text-[1.3rem] leading-[1.3] text-ink sm:text-[1.5rem]" variants={{ off: { opacity: 0, transform: 'translateY(14px)' }, on: { opacity: 1, transform: 'translateY(0px)', transition: { duration: 0.8, delay: 0.4, ease: EXHALE } } }}>{r.here}</motion.p>
            </div>
          </motion.li>
        ))}
      </ol>
    </section>
  )
}
