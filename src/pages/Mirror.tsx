import { LandFoot, Sitter } from '../components/LandFoot'
import { Jump } from '../components/Jump'
import { Ico } from '../components/Ico'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence } from 'motion/react'
import { motion } from '../utils/loop'
import { ArrowRight, Lock, Play, Sun, CloudSun, Leaf } from 'lucide-react'
import { PageHeader } from '../components/PageHeader'
import { Reveal, EXHALE } from '../utils/motion'
import { useHelp } from '../components/HelpContext'
import { MONTHS, MIN_DAYS, days, insights, intentionFor, recap, recapToOffer, setIntention, type Insight } from '../services/mirror'
import { RecapStory } from '../components/mirror/Recap'
import { Accented } from '../components/Accented'
import { buzz } from '../native'
import { HopeBox } from '../sections/HopeBox'
import { useHashSpot } from '../utils/hash'

export default function Mirror() {
  const { open } = useHelp()
  useHashSpot()
  const [story, setStory] = useState<{ year: number; month: number } | null>(null)
  const now = new Date()
  const offer = useMemo(() => recapToOffer(), [])
  const res = useMemo(() => insights(), [])
  // months with something in them, newest first, for "earlier months"
  const months = useMemo(() => Array.from({ length: 12 }, (_, k) => { const d = new Date(now.getFullYear(), now.getMonth() - k, 1); return { year: d.getFullYear(), month: d.getMonth() } })
    .filter((m) => recap(m.year, m.month).showedUp > 0), []) // eslint-disable-line react-hooks/exhaustive-deps
  const play = (m: { year: number; month: number }) => { setStory(m); buzz('tick') }

  return (
    <div className="zone min-h-full">
      <PageHeader art="mirror" label="Your mirror" title="What your days are showing you"
        purpose="Patterns from your check-ins, journal, sleep and practice, worked out on this device. Nothing you logged is sent anywhere." />
      <Jump className="pb-8" items={[['recap-h', 'Your month'], ['patterns-h', 'Patterns'], ['hope', 'Your hope box'], ['month-h', 'Day by day']]} />
      <div className="mx-auto max-w-[84rem] space-y-8 px-5 pb-24">

        {/* the monthly recap */}
        <Reveal>
          <section className="relative overflow-hidden rounded-[2rem] bg-[#1d2b45] p-7 pb-32 text-[#fbf6ee] sm:p-10 sm:pb-36" aria-labelledby="recap-h">
            <LandFoot far="#2c3f63" mid="#24355a" near="#131f38" className="h-28 sm:h-32"><path d="M548 176C580 160 620 168 652 158" fill="none" stroke="#f7c27a" strokeOpacity=".5" strokeWidth="3" strokeDasharray="1 10" strokeLinecap="round" /><Sitter x={520} y={190} s={0.8} seat="#3a5080" /><path d="M702 44a17 17 0 1 0 14 26a14 14 0 0 1 -14 -26z" fill="#f3ead2" /></LandFoot>
            <motion.div aria-hidden className="pointer-events-none absolute -right-20 -top-24 size-80 rounded-full blur-3xl" style={{ background: 'radial-gradient(closest-side, rgba(247,170,80,.45), transparent)' }}
              animate={{ scale: [1, 1.12, 1] }} transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }} />
            <div className="relative flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="font-mono text-[0.74rem] uppercase tracking-[0.24em] text-white/60">{offer ? 'your monthly recap is ready' : 'your monthly recap'}</p>
                <h2 id="recap-h" className="mt-3 text-[2.6rem] leading-none sm:text-[3.6rem]"><Accented text="Your" accent={MONTHS[offer?.month ?? now.getMonth()]} className="ital text-[#f7c27a]" /></h2>
                <p className="mt-3 max-w-[44ch] text-white/75">{offer ? 'A short look back at the month you just had. Tap through at your own pace.' : `Your month so far. On the 1st of ${MONTHS[(now.getMonth() + 1) % 12]} the full story of ${MONTHS[now.getMonth()]} is ready.`}</p>
              </div>
              <button type="button" onClick={() => play(offer ?? { year: now.getFullYear(), month: now.getMonth() })}
                className="flex h-14 items-center gap-3 rounded-full bg-[#fbf6ee] px-7 font-medium text-[#1d2320] transition-transform hover:scale-[1.03]">
                <Play size={18} fill="currentColor" /> {offer ? 'Open my recap' : 'See it so far'}
              </button>
            </div>
            {months.length > 1 && (
              <div className="relative mt-8 flex flex-wrap items-center gap-2">
                <span className="mr-1 font-mono text-[0.72rem] uppercase tracking-[0.18em] text-white/50">earlier</span>
                {months.filter((m) => !(m.year === now.getFullYear() && m.month === now.getMonth()) && !(offer && m.month === offer.month && m.year === offer.year)).slice(0, 6).map((m) => (
                  <button key={`${m.year}-${m.month}`} type="button" onClick={() => play(m)} className="tap rounded-full border border-white/20 px-4 py-1.5 text-[0.9rem] text-white/85 hover:border-white/50">
                    {MONTHS[m.month]}{m.year !== now.getFullYear() ? ` ${m.year}` : ''}
                  </button>
                ))}
              </div>
            )}
          </section>
        </Reveal>

        <IntentionNote />

        {/* patterns */}
        <section aria-labelledby="patterns-h">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 id="patterns-h" className="text-[2.2rem] sm:text-[2.8rem]"><Accented text="Patterns" accent="worth noticing" /></h2>
            <p className="text-[0.9rem] text-muted">{`From your last 60 days · ${res.logged} ${res.logged === 1 ? 'day' : 'days'} with a check-in`}</p>
          </div>
          {res.need > 0 ? <NotYet logged={res.logged} need={res.need} />
            : res.list.length === 0 ? (
              <Reveal><div className="card mt-5 p-6 sm:p-8"><p className="serif text-[1.4rem]">No strong patterns yet.</p><p className="mt-2 max-w-[56ch] text-muted">Your days have felt fairly similar, whatever you did. Keep checking in, and anything that stands out will appear here.</p></div></Reveal>
            ) : (
              <div className="mt-5 grid gap-5 md:grid-cols-2">
                {res.list.map((x, i) => <InsightCard key={x.id} x={x} i={i} />)}
              </div>
            )}
        </section>

        <section id="hope" aria-labelledby="hope-h" className="scroll-mt-28 pt-6"><HopeBox /></section>

        <MonthDots />

        <Reveal>
          <p className="mx-auto max-w-[62ch] pt-2 text-center text-[0.95rem] text-muted">
            These are patterns, not proof. A pattern can point to something that helps you, and it can also be chance.
            If your days keep feeling heavy, talking to someone really does help. <button type="button" onClick={open} className="text-accent underline underline-offset-4">See who you can talk to</button>
          </p>
        </Reveal>
      </div>
      <AnimatePresence>{story && <RecapStory key={`${story.year}-${story.month}`} {...story} onClose={() => setStory(null)} />}</AnimatePresence>
    </div>
  )
}

function NotYet({ logged, need }: { logged: number; need: number }) {
  const R = 30, C = 2 * Math.PI * R
  return (
    <Reveal>
      <div className="card mt-5 flex flex-wrap items-center gap-6 p-6 sm:p-8">
        <span className="relative grid size-20 shrink-0 place-items-center">
          <svg viewBox="0 0 72 72" className="absolute inset-0 -rotate-90" aria-hidden>
            <circle cx="36" cy="36" r={R} fill="none" stroke="var(--line)" strokeWidth="6" />
            <motion.circle cx="36" cy="36" r={R} fill="none" stroke="var(--accent)" strokeWidth="6" strokeLinecap="round" strokeDasharray={C}
              initial={{ strokeDashoffset: C }} animate={{ strokeDashoffset: C * (1 - logged / MIN_DAYS) }} transition={{ duration: 1.2, ease: EXHALE }} />
          </svg>
          <Lock size={20} className="text-muted" aria-hidden />
        </span>
        <div className="min-w-[16rem] flex-1">
          <p className="serif text-[1.5rem] leading-snug">{`Check in on ${need} more ${need === 1 ? 'day' : 'days'} to see your first pattern`}</p>
          <p className="mt-1 text-muted">Patterns need a little time. Each day you say how you are, through the journal or when you arrive, fills in the picture.</p>
        </div>
        <Link to="/lifestyle" className="btn btn-accent no-underline">Check in now <ArrowRight size={16} /></Link>
      </div>
    </Reveal>
  )
}

function InsightCard({ x, i }: { x: Insight; i: number }) {
  const Icon = x.tone === 'up' ? Sun : x.tone === 'down' ? CloudSun : Leaf
  const compare = x.nB > 0
  return (
    <Reveal delay={i * 0.06}>
      <article className="card relative h-full overflow-hidden p-6 sm:p-7">
        <div className="flex items-start gap-4">
          <span className={`grid size-11 shrink-0 place-items-center rounded-2xl ${x.tone === 'up' ? 'bg-[#f7aa50]/18 text-[#b4701f]' : 'bg-accent/12 text-accent'}`}><Icon size={20} aria-hidden /></span>
          <div>
            <h3 className="serif text-[1.45rem] leading-snug">{x.title}</h3>
            <p className="mt-2 text-muted">{x.detail}</p>
          </div>
        </div>
        {compare && (
          <div className="mt-6 space-y-2.5" aria-label={`About ${x.a.toFixed(1)} out of 10 compared with ${x.b.toFixed(1)}`}>
            {[{ v: x.a, n: x.nA, t: x.id.startsWith('trend') ? 'this week' : x.id === 'weekday-low' ? WEEKDAY_OF(x) : 'those days' }, { v: x.b, n: x.nB, t: x.id.startsWith('trend') ? 'last week' : x.id === 'weekday-low' ? 'other days' : 'other days' }].map((b, k) => (
              <div key={k} className="flex items-center gap-3 text-[0.85rem]">
                <span className="w-24 shrink-0 text-muted">{b.t}</span>
                <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-line/60">
                  <motion.span className="block h-full origin-left rounded-full" style={{ background: k === 0 ? (x.tone === 'up' ? '#f0a04b' : 'var(--accent)') : 'var(--muted)', opacity: k === 0 ? 1 : 0.45 }}
                    initial={{ transform: 'scaleX(0)' }} whileInView={{ transform: `scaleX(${b.v / 10})` }} viewport={{ once: true }} transition={{ duration: 1, ease: EXHALE, delay: 0.2 + k * 0.15 }} />
                </span>
                <span className="w-10 text-right font-mono text-ink">{b.v.toFixed(1)}</span>
              </div>
            ))}
            <p className="pt-1 text-[0.78rem] text-muted">{`how light the day felt, out of 10 · ${x.nA} and ${x.nB} days`}</p>
          </div>
        )}
      </article>
    </Reveal>
  )
}
const WEEKDAY_OF = (x: Insight) => x.title.split(' ')[0]
const WEEKDAY_NAME = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const ord = (n: number) => (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th')

/** This month, a dot a day: colour for how it felt, a ring for days you practised. */
function MonthDots() {
  const now = new Date()
  const ds = useMemo(() => days(new Date(now.getFullYear(), now.getMonth(), 1), now), []) // eslint-disable-line react-hooks/exhaustive-deps
  const lead = (new Date(now.getFullYear(), now.getMonth(), 1).getDay() + 6) % 7
  const total = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
  const col = (v: number) => (v >= 7.5 ? '#f0a04b' : v >= 5.5 ? '#e9c27a' : v >= 3.5 ? '#9fb3a8' : '#6d7f94')
  return (
    <Reveal>
      <section className="card p-6 sm:p-8" aria-labelledby="month-h">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="month-h" className="text-[1.8rem]"><Accented text={`${MONTHS[now.getMonth()]},`} accent="day by day" /></h2>
          <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[0.8rem] text-muted">
            {[['#f0a04b', 'light days'], ['#e9c27a', 'steady days'], ['#9fb3a8', 'mixed days'], ['#6d7f94', 'heavy days']].map(([c, t]) => <li key={t} className="flex items-center gap-1.5"><span className="size-2.5 rounded-full" style={{ background: c }} />{t}</li>)}
            <li className="flex items-center gap-1.5"><span className="size-2.5 rounded-full border-2 border-accent" />days you practised</li>
          </ul>
        </div>
        <div className="mt-5 grid items-start gap-8 lg:grid-cols-[30rem_1fr]">
        <div className="grid grid-cols-7 gap-2 font-mono text-[0.7rem] text-muted">
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, k) => <span key={k} className="text-center">{d}</span>)}
          {Array.from({ length: lead }, (_, k) => <span key={`l${k}`} />)}
          {Array.from({ length: total }, (_, k) => {
            const d = ds[k]
            return (
              <motion.span key={k} initial={{ opacity: 0, transform: 'scale(0.6)' }} whileInView={{ opacity: 1, transform: 'scale(1)' }} viewport={{ once: true }} transition={{ delay: k * 0.015 }}
                className={`grid aspect-square place-items-center rounded-full ${d?.kinds.length ? 'ring-2 ring-accent ring-offset-2 ring-offset-[var(--surface)]' : ''}`}
                style={{ background: d?.light != null ? col(d.light) : 'transparent', border: d?.light != null ? 'none' : '1px dashed var(--line)', color: d?.light != null ? '#1d2320' : undefined }}
                title={d ? d.date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }) : undefined}>{k + 1}</motion.span>
            )
          })}
        </div>
        <MonthSoFar ds={ds} />
        </div>
      </section>
    </Reveal>
  )
}

/** A few plain facts about the month so far, beside the calendar. */
function MonthSoFar({ ds }: { ds: ReturnType<typeof days> }) {
  const checked = ds.filter((d) => d.light !== null), practised = ds.filter((d) => d.kinds.length)
  const best = checked.reduce<(typeof ds)[number] | null>((b, d) => (!b || d.light! > b.light! ? d : b), null)
  const facts: [string, string][] = [
    [String(checked.length), `day${checked.length === 1 ? '' : 's'} you said how you were`],
    [String(practised.length), `day${practised.length === 1 ? '' : 's'} you practised`],
  ]
  return (
    <div className="space-y-5 lg:border-l lg:border-line lg:pl-8">
      {facts.map(([n, t]) => <p key={t} className="flex items-baseline gap-3"><span className="serif text-[2.6rem] leading-none">{n}</span><span className="text-muted">{t}</span></p>)}
      {best && best.light! >= 6 && <p className="max-w-[34ch] text-muted">{`Your lightest day so far was ${WEEKDAY_NAME[best.date.getDay()]} the ${best.date.getDate()}${ord(best.date.getDate())}. Do you remember what made it so?`}</p>}
      {!checked.length && <p className="max-w-[34ch] text-muted">Nothing logged this month yet. Your first check-in colours in today’s circle.</p>}
    </div>
  )
}

/** The one thing chosen at the end of last month's recap, kept in view through this month. */
function IntentionNote() {
  const now = new Date()
  const [text, setText] = useState<string | null>(() => intentionFor(now.getFullYear(), now.getMonth()))
  if (!text) return null
  return (
    <Reveal>
      <section className="card relative flex flex-wrap items-center gap-5 overflow-hidden p-6 sm:p-7" aria-label="Your intention this month">
        <span aria-hidden className="pointer-events-none absolute -left-10 -top-10 size-40 rounded-full bg-[#f7c27a]/25 blur-2xl" />
        <span className="relative grid size-12 place-items-center rounded-2xl bg-[#f7aa50]/18 text-[1.3rem] text-[#b4701f]" aria-hidden><Ico n="compass" size={22} /></span>
        <div className="relative flex-1">
          <p className="label">{`your intention for ${MONTHS[now.getMonth()]}`}</p>
          <p className="serif mt-1 text-[1.7rem] leading-snug">{text}</p>
        </div>
        <button type="button" onClick={() => { setIntention(now.getFullYear(), now.getMonth(), null); setText(null); buzz('tick') }} className="relative text-[0.88rem] text-muted underline underline-offset-4 hover:text-ink">Let it go</button>
      </section>
    </Reveal>
  )
}
