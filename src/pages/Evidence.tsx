import { useEffect, useRef } from 'react'
import { animate, motion, useReducedMotion } from 'motion/react'
import { PageHeader } from '../components/PageHeader'
import { SOURCES, type Source } from '../data/sources'
import { EXHALE } from '../utils/motion'

const GROUPS: [string, string[]][] = [
  ['Suicide prevention', ['nimhSigns', 'nimhFaq', 'askReview', 'safetyPlan', 'hopeBox']],
  ['Anxiety and panic', ['nhsGad', 'nhsGadTreat', 'nhsPanic', 'hseGad', 'nidirectAnx']],
  ['Sleep', ['cbti', 'aasmDcbti', 'nhsSleep', 'cdcSleep', 'sleepEmotion', 'caffeine', 'alcohol', 'light', 'naps']],
  ['Calming techniques', ['cyclicSigh', 'slowBreath', 'slowReview', 'grounding', 'pmr', 'pmrStudy', 'worryPost']],
  ['Being kind to yourself', ['selfCompassion', 'selfCompassionRx']],
  ['Thoughts, feelings and urges', ['reframe', 'affectLabel', 'urgeSurf', 'mindful', 'activation']],
  ['Helping someone else', ['nimh5', 'selfHarm']],
  ['Feelings and hard times', ['depSigns', 'anger', 'lonely', 'grief']],
  ['Treatment and medicine', ['talking', 'cbtNhs', 'antidep']],
  ['A safe community', ['premod', 'chatsafe', 'nspa']],
  ['Everyday wellbeing', ['nhs5steps', 'nhsActive', 'dehydration']],
]
const KIND: Record<Source['kind'], string> = { 'health body': 'Health authority', study: 'Research study', review: 'Research review', guide: 'Expert-reviewed guide' }

const ALL = Object.values(SOURCES)
const COUNTS: [number, string][] = [
  [ALL.length, 'sources'],
  [ALL.filter((s) => s.kind === 'health body').length, 'health authorities'],
  [ALL.filter((s) => s.kind === 'study' || s.kind === 'review').length, 'studies and reviews'],
]

/** Counts up from zero once, easing out like a breath. */
function CountUp({ to, delay = 0 }: { to: number; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const reduce = useReducedMotion()
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (reduce) { el.textContent = String(to); return }
    const c = animate(0, to, { duration: 1.6, delay, ease: EXHALE, onUpdate: (v) => { el.textContent = String(Math.round(v)) } })
    return () => c.stop()
  }, [to, delay, reduce])
  return <span ref={ref}>0</span>
}

export default function Evidence() {
  return (
    <div className="zone min-h-full">
      <PageHeader index="§" label="Site information" title="Where our advice comes from"
        purpose="Every factual claim and recommendation on Serene links to one of these. We prefer health authorities and published research, and we say plainly when evidence is limited.">
        <div className="mt-8 flex flex-wrap gap-8">
          {COUNTS.map(([n, label], i) => (
            <motion.div key={label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 + i * 0.12, duration: 0.8, ease: EXHALE }}>
              <p className="serif text-[2.6rem] leading-none text-accent"><CountUp to={n} delay={0.9 + i * 0.12} /></p>
              <p className="label mt-1">{label}</p>
            </motion.div>
          ))}
        </div>
      </PageHeader>
      <div className="mx-auto max-w-[84rem] space-y-12 px-5 pb-20">
        {GROUPS.map(([g, ids], gi) => (
          <section key={g}>
            <h2 className="label mb-4">{g}</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {ids.map((id, i) => { const s = SOURCES[id]; return (
                <motion.a key={id} href={s.url} target="_blank" rel="noopener noreferrer" initial={{ opacity: 0, transform: 'translateY(16px)' }} whileInView={{ opacity: 1, transform: 'none' }} viewport={{ once: true }}
                  transition={{ delay: (gi * 0.05) + i * 0.06, duration: 0.7, ease: EXHALE }} whileHover={{ transform: 'translateY(-4px)' }}
                  data-cursor="read ↗" className="tilt card relative flex h-full flex-col gap-2 p-5 no-underline transition-colors duration-500 hover:border-accent">
                  <span className="label">{KIND[s.kind]}</span>
                  <span className="serif text-[1.3rem] leading-snug text-ink">{s.title}</span>
                  <span className="mt-auto text-[0.9rem] text-exit-ink">{s.org} ↗</span>
                </motion.a>
              ) })}
            </div>
          </section>
        ))}
        <div className="card measure p-6 text-[0.95rem]">
          <p><strong>A note on honesty.</strong> Some popular techniques, like 4-7-8 breathing and 5-4-3-2-1 grounding, have little direct research of their own. We include them because they put well-studied ideas into practice, slow breathing and attention to the present moment, and we label them that way.</p>
          <p className="mt-3 text-muted">Helpline numbers were checked in November 2026 against each service’s own website or a source that checked at source.</p>
        </div>
      </div>
    </div>
  )
}
