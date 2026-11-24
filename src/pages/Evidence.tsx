import { motion } from 'motion/react'
import { PageHeader } from '../components/PageHeader'
import { SOURCES, type Source } from '../data/sources'
import { EXHALE } from '../utils/motion'

const GROUPS: [string, string[]][] = [
  ['Suicide prevention', ['nimhSigns', 'nimhFaq', 'askReview', 'safetyPlan', 'hopeBox']],
  ['Anxiety and panic', ['nhsGad', 'nhsGadTreat', 'nhsPanic', 'hseGad', 'nidirectAnx']],
  ['Sleep', ['cbti', 'sleepEmotion', 'caffeine', 'alcohol', 'light', 'naps']],
  ['Calming techniques', ['cyclicSigh', 'slowBreath', 'pmr', 'pmrStudy', 'worryPost']],
  ['Everyday wellbeing', ['nhs5steps', 'nhsActive', 'dehydration']],
]
const KIND: Record<Source['kind'], string> = { 'health body': 'Health authority', study: 'Research study', review: 'Research review', guide: 'Expert-reviewed guide' }

export default function Evidence() {
  return (
    <div className="zone min-h-full">
      <PageHeader index="§" label="Site information" title="Where our advice comes from"
        purpose="Every factual claim and recommendation on Sukoon links to one of these. We prefer health authorities and published research, and we say plainly when evidence is limited." />
      <div className="mx-auto max-w-[84rem] space-y-12 px-5 pb-20">
        {GROUPS.map(([g, ids], gi) => (
          <section key={g}>
            <h2 className="label mb-4">{g}</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {ids.map((id, i) => { const s = SOURCES[id]; return (
                <motion.a key={id} href={s.url} target="_blank" rel="noopener noreferrer" initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                  transition={{ delay: (gi * 0.05) + i * 0.06, duration: 0.7, ease: EXHALE }} whileHover={{ y: -4 }}
                  className="card flex h-full flex-col gap-2 p-5 no-underline hover:border-accent">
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
