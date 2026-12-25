import { useEffect, useRef, useState } from 'react'
import { animate, motion, useReducedMotion } from 'motion/react'
import { Sitter } from '../components/LandFoot'
import { PageHeader } from '../components/PageHeader'
import { SOURCES, type Source } from '../data/sources'
import { SourceRow } from '../components/SourceRow'
import { ChevronDown, Search as SearchIcon } from 'lucide-react'
import { useLang } from '../i18n/lang'
import { EXHALE, LIQUID } from '../utils/motion'

const GROUPS: [string, string[]][] = [
  ['Suicide prevention', ['nimhSigns', 'nimhFaq', 'askReview', 'safetyPlan', 'hopeBox']],
  ['Low mood and depression', ['whoDep', 'depSigns', 'activation', 'exerciseDep', 'phq9']],
  ['Anxiety and panic', ['nhsGad', 'nhsGadTreat', 'nhsPanic', 'hseGad', 'nidirectAnx', 'gad7']],
  ['Sleep', ['acpCbti', 'cbti', 'aasmDcbti', 'nhsSleep', 'cdcSleep', 'healthGovSleep', 'sleepEmotion', 'caffeine', 'alcohol', 'light', 'imagery']],
  ['Mental health in Pakistan', ['whoPk2026', 'pkStudents', 'pkStigma', 'pkAttrib', 'examPk', 'whoOneIn7', 'phq9Urdu', 'gad7Urdu', 'pmPlus', 'nyhl', 'teleTabeeb', 'therapyCost']],
  ['Calming techniques', ['cyclicSigh', 'slowBreath', 'slowReview', 'grounding', 'pmr', 'pmrStudy', 'worryPost']],
  ['Being kind to yourself', ['selfCompassion', 'selfCompassionRx']],
  ['Thoughts, feelings and urges', ['reframe', 'affectLabel', 'urgeSurf', 'nhsCravings', 'mindful']],
  ['Hearing voices and psychosis', ['nhsPsychosis', 'dupKarachi']],
  ['Trauma and OCD', ['nhsPtsd', 'hsePtsd', 'mhfPtsd', 'nhsOcd', 'nhsOcdTreat']],
  ['After a baby', ['nhsPnd', 'nhsBlues', 'nhsPpp', 'thp', 'uptcl']],
  ['Food and body worries', ['nhsEat', 'oxfordEat']],
  ['Alcohol and other drugs', ['hseDrugs', 'nhsDrugs', 'nhsStop', 'anf']],
  ['Men and mental health', ['nimhMen', 'nimhMenDep']],
  ['Plans and studying', ['ifThen', 'studyTech']],
  ['Helping someone else', ['nimh5', 'selfHarm', 'mindVoices', 'mindCarer', 'mindCarerSelf', 'carersPindi']],
  ['Feelings and hard times', ['anger', 'angerMeta', 'lonely', 'grief', 'homesick']],
  ['Treatment and medicine', ['talking', 'cbtNhs', 'antidep']],
  ['Finding and starting care', ['pkLicence', 'mindTherapy', 'headspaceAu', 'bacpFirst']],
  ['Helplines in Pakistan', ['drfHelp', 'drf2025', 'taskeenWa', 'rozanMail', 'mohr1099']],
  ['A safe community', ['premod', 'chatsafe', 'nspa']],
  ['Apps and short online help', ['ssiTrial', 'shamiriOne', 'textHelp', 'appReview', 'appPitfalls', 'appCulture', 'appCost', 'dawnCnic', 'sharedPhone']],
  ['Everyday wellbeing', ['nhs5steps', 'disclosure', 'nhsActive', 'dehydration']],
]
// anything added to the list later still shows up here, so the count above and the cards below always agree
const PLACED = new Set(GROUPS.flatMap(([, ids]) => ids))
const REST = Object.keys(SOURCES).filter((id) => !PLACED.has(id))
if (REST.length) GROUPS.push(['More sources', REST])
const KIND: Record<Source['kind'], string> = { 'health body': 'Health authority', study: 'Research study', review: 'Research review', guide: 'Expert-reviewed guide', listing: 'News or listing' }
const FILTERS: [string, Source['kind'][] | null][] = [['All', null], ['Health authorities', ['health body']], ['Research', ['study', 'review']], ['Guides and listings', ['guide', 'listing']]]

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
  const { t } = useLang()
  const [q, setQ] = useState('')
  const [f, setF] = useState(0)
  const [open, setOpen] = useState<string[]>([GROUPS[0][0]])
  const kinds = FILTERS[f][1], needle = q.trim().toLowerCase()
  const hit = (s: Source) => (!kinds || kinds.includes(s.kind)) && (!needle || `${s.title} ${s.org} ${t(s.title)}`.toLowerCase().includes(needle))
  const groups = GROUPS.map(([g, ids]) => [g, ids.filter((id) => hit(SOURCES[id]) || (needle && `${g} ${t(g)}`.toLowerCase().includes(needle) && (!kinds || kinds.includes(SOURCES[id].kind))))] as const).filter(([, ids]) => ids.length)
  const looking = !!needle || f > 0, shown = (g: string) => looking || open.includes(g)
  const n = groups.reduce((a, [, ids]) => a + ids.length, 0)
  return (
    <div className="zone min-h-full">
      <PageHeader art="evidence" label="Site information" title="Where our advice comes from"
        purpose="The health facts and advice on Serene link to one of these. We prefer health authorities and published research, and we say plainly when evidence is limited.">
        <div className="grid grid-cols-3 gap-4 pt-2 sm:flex sm:gap-12">
          {COUNTS.map(([n, label], i) => (
            <motion.div key={label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 + i * 0.12, duration: 0.8, ease: EXHALE }}>
              <p className="serif text-[2.6rem] leading-none text-accent"><CountUp to={n} delay={0.9 + i * 0.12} /></p>
              <p className="label mt-1">{label}</p>
            </motion.div>
          ))}
        </div>
      </PageHeader>
      <div className="mx-auto max-w-[84rem] px-5 pb-20">
        <div className="sticky top-[4.6rem] z-20 -mx-2 mb-10 flex flex-col gap-3 rounded-[1.75rem] border border-line bg-surface/95 p-2 backdrop-blur-md sm:top-[5.4rem] sm:flex-row sm:items-center">
          <label className="relative flex-1">
            <SearchIcon size={17} className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input value={q} onChange={(e) => setQ(e.target.value)} type="search" placeholder="Search by topic, such as sleep or exams" aria-label="Search the sources"
              className="h-11 w-full rounded-full bg-transparent ps-11 pe-4 placeholder:text-muted focus:outline-none" />
          </label>
          <div className="no-scrollbar flex gap-1 overflow-x-auto" role="group" aria-label="Kind of source">
            {FILTERS.map(([name], k) => (
              <button key={name} type="button" aria-pressed={f === k} onClick={() => setF(k)} className={`tap relative shrink-0 rounded-full px-4 text-[0.9rem] font-semibold transition-colors duration-300 ${f === k ? 'text-on-accent' : 'text-ink/70 hover:text-ink'}`}>
                {f === k && <motion.span layoutId="ev-filter" className="absolute inset-0 rounded-full bg-accent" transition={LIQUID} />}
                <span className="relative">{name}</span>
              </button>
            ))}
          </div>
        </div>
        <p className="sr-only" role="status">{`${n} sources shown`}</p>
        <div className="min-h-[50vh] space-y-3">
          {groups.map(([g, ids]) => (
            <section key={g} className="card overflow-hidden">
              <h2>
                <button type="button" aria-expanded={shown(g)} onClick={() => setOpen((o) => (o.includes(g) ? o.filter((x) => x !== g) : [...o, g]))} className="flex w-full items-center gap-4 p-4 text-start sm:px-6 sm:py-5">
                  <span aria-hidden="true" className="ev-win" data-on={shown(g) || undefined}><span className="relative">{ids.length}</span></span>
                  <span className="serif min-w-0 flex-1 text-[1.35rem] leading-tight sm:text-[1.6rem]">{g}</span><span className="sr-only">{`${ids.length} sources shown`}</span>
                  <ChevronDown size={20} aria-hidden="true" className={`shrink-0 text-muted transition-transform duration-500 ${shown(g) ? 'rotate-180' : ''}`} />
                </button>
              </h2>
              <div className={`grid transition-[grid-template-rows] duration-700 ease-[var(--ease-exhale)] ${shown(g) ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`} inert={!shown(g)}>
                <div className="min-h-0 overflow-hidden"><ul className="src-list px-4 pb-3 sm:columns-2 sm:gap-10 sm:px-6 sm:pb-5">{ids.map((id) => <li key={id}><SourceRow s={SOURCES[id]} kind={KIND[SOURCES[id].kind]} /></li>)}</ul></div>
              </div>
            </section>
          ))}
          {!n && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-16 text-center">
              <p className="serif text-[1.8rem]">Nothing matches that yet.</p>
              <button type="button" onClick={() => { setQ(''); setF(0) }} className="btn btn-ghost mt-4">Show every source</button>
            </motion.div>
          )}
        </div>
        <section className="card mt-12 flex flex-wrap overflow-hidden">
          <div aria-hidden="true" className="relative min-h-[13rem] flex-[1_1_16rem] bg-[#2f5d50]">
            <svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full">
              {[116, 86, 60].map((r, k) => <circle key={r} cx="200" cy="112" r={r} fill="#f3ecdf" opacity={0.05 + k * 0.03} />)}
              <circle cx="200" cy="112" r="37" fill="#e8955a" />
              <path d="M-60 168C20 132 90 146 170 164S330 138 460 158V240H-60Z" fill="#4e7565" /><path d="M-60 206C60 186 150 196 240 200S380 188 460 196V240H-60Z" fill="#1f3a33" />
              <Sitter x={200} y={208} seat="#87a08a" />
            </svg>
          </div>
          <div className="flex min-w-0 flex-[3_1_18rem] flex-col justify-center p-6">
            <h2 className="serif text-[1.6rem] leading-tight">A note on honesty.</h2>
            <div className="mt-3 flex flex-wrap gap-x-10 gap-y-4">
              <p className="min-w-0 flex-[2_1_17rem]"> Some popular techniques, like 4-7-8 breathing and 5-4-3-2-1 grounding, have little direct research of their own. We include them because they put well-studied ideas into practice, slow breathing and attention to the present moment, and we label them that way.</p>
              <p className="min-w-0 flex-[1_1_13rem] text-muted">Helpline numbers were last checked in December 2026. Each card names where its number was confirmed.</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
