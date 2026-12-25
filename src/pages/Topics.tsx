import { useRef, useState, type CSSProperties } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowLeft, ArrowRight, Phone } from 'lucide-react'
import { Hill, PageHeader } from '../components/PageHeader'
import { SourceTag } from '../components/SourceTag'
import { NextRoom } from '../components/NextRoom'
import { LandFoot, Sitter } from '../components/LandFoot'
import { WaterEdge } from '../components/WaterEdge'
import { Listen } from '../components/Listen'
import { morphFrom } from '../components/RouteCurtain'
import { useHelp } from '../components/HelpContext'
import { TopicArt } from '../sections/TopicArt'
import { TOPICS, topicById, type Topic } from '../data/topics'
import { useSwipe } from '../utils/swipe'
import { EXHALE, Reveal, SplitText } from '../utils/motion'
import NotFound from './NotFound'

/* Deeper guides: a shelf of twelve, and a page for each. */
export default function Topics() {
  const { id } = useParams()
  if (!id) return <Shelf />
  const t = topicById(id)
  return t ? <One key={t.id} t={t} /> : <NotFound />
}

/** The two dark hills every deeper guide stands on, on its card and again at the top of its page. */
const Land = () => (
  <svg aria-hidden="true" viewBox="0 0 400 200" preserveAspectRatio="none" className="dg-land">
    <path className="dg-back" d="M0 70 C80 78 150 40 240 22 C300 10 350 14 400 26 V200 H0 Z" /><path className="dg-front" d="M0 104 C90 124 170 76 260 74 C325 73 365 96 400 90 V200 H0 Z" />
  </svg>
)

/** The guide's painted scene, in its window. */
const Win = ({ t }: { t: Topic }) => <span className="dg-win"><TopicArt id={t.id} /></span>

export function TopicCard({ t, i, small = false }: { t: Topic; i: number; small?: boolean }) {
  return (
    <Link to={`/topics/${t.id}`} onClick={(e) => morphFrom(e.currentTarget, t.bg)} data-cursor="enter"
      className={`dg-card group no-underline ${small ? 'dg-sm' : 'dg-lg'}`} style={{ background: t.bg, color: t.fg, '--g': t.bg, '--gf': t.fg, '--i': i } as CSSProperties}>
      {small || <span className="dg-behind"><Win t={t} /></span>}
      <Land />
      {small && <Win t={t} />}
      <span className={`min-w-0 flex-1 ${small ? '' : 'sm:flex-none'}`}>
        <span className={`serif block leading-[1.08] ${small ? 'text-[1.35rem]' : 'text-[1.7rem] sm:text-[2.1rem]'}`}><span>{t.t}</span> <span className="ital">{t.accent}</span></span>
        <span className="mt-1.5 block text-[0.95rem] leading-snug opacity-85">{t.short}</span>
      </span>
      {!small && <span aria-hidden="true" className="dg-go"><ArrowRight size={19} className="rtl:rotate-180" /></span>}
    </Link>
  )
}

function Shelf() {
  return (
    <div className="zone min-h-full">
      <PageHeader art="topics" label="Deeper guides" title="When it has another name"
        purpose="Twelve short guides for things people here often carry quietly. What it can feel like, what helps today, and when to get help. Every claim links to its source." />
      <div className="mx-auto max-w-[84rem] px-5 pb-20">
        <Reveal stagger={0.08} className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {TOPICS.map((t, i) => <TopicCard key={t.id} t={t} i={i} />)}
        </Reveal>
        <Reveal><p className="mt-8 max-w-[60ch] text-[0.98rem] text-muted">Looking for anxiety, low mood, sleep or suicidal thoughts? Those have their own guides in <Link to="/understand" className="font-semibold">Understand</Link>.</p></Reveal>
      </div>
      <NextRoom from="/understand" />
    </div>
  )
}

/** The things people notice, each beside a small dark window. Tapping one that feels familiar lights it. Nothing is counted,
    kept or scored: it is only a way of saying "this one, yes" to yourself. */
function Notice({ t }: { t: Topic }) {
  const [lit, setLit] = useState<string[]>([])
  return (
    <>
      <p className="mt-2 text-muted">Tap the ones that feel familiar.</p>
      <Reveal stagger={0.06} className="mt-5 grid gap-2.5 sm:grid-cols-2 sm:gap-3">
        {t.notice.map((x) => {
          const on = lit.includes(x)
          return (
            <button key={x} type="button" aria-pressed={on} onClick={() => setLit((v) => (on ? v.filter((y) => y !== x) : [...v, x]))} className="dg-slip">
              <span aria-hidden="true" className="dg-pane"><i /><b /></span><span>{x}</span>
            </button>
          )
        })}
      </Reveal>
      <div className="grid transition-[grid-template-rows] duration-700 ease-[var(--ease-exhale)]" style={{ gridTemplateRows: lit.length ? '1fr' : '0fr' }} role="status">
        <p className="overflow-hidden">{lit.length > 0 && <span className="block pt-4 text-[1.02rem]">You are not the only one who feels this. It is not a test or a diagnosis, only a place to start.</span>}</p>
      </div>
    </>
  )
}

function One({ t }: { t: Topic }) {
  const nav = useNavigate(), { chai } = useHelp()
  const to = (d: number) => { const k = document.documentElement.dir === 'rtl' ? -d : d; nav(`/topics/${TOPICS[(TOPICS.indexOf(t) + k + TOPICS.length) % TOPICS.length].id}`) }
  const swipe = useSwipe(() => to(1), () => to(-1))
  const read = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const rise = (d = 0) => ({ initial: { opacity: 0, transform: 'translateY(22px)' }, whileInView: { opacity: 1, transform: 'translateY(0px)' }, viewport: { once: true, margin: '-40px' }, transition: { duration: 0.9, delay: d, ease: EXHALE } })
  return (
    <div ref={read} {...swipe}>
      <section data-tone="dark" className="dg-hero relative isolate overflow-hidden" style={{ background: t.bg, color: t.fg, '--g': t.bg, '--gf': t.fg } as CSSProperties}>
        <motion.div initial={{ opacity: 0, y: reduce ? 0 : 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.3, ease: EXHALE, delay: 0.2 }} className="dg-stand"><Win t={t} /></motion.div>
        <Hill far /><Hill />
        <div className="relative z-[1] mx-auto max-w-[84rem] px-5 pt-28 sm:pt-40">
          <div className="drift-fast">
            <Link to="/topics" data-silent className="tap -ms-2 inline-flex items-center gap-2 rounded-full px-2 text-[0.95rem] no-underline opacity-85 hover:opacity-100" style={{ color: 'inherit' }}><ArrowLeft size={17} aria-hidden="true" className="rtl:rotate-180" />All guides</Link>
            <h1 className="mt-3 max-w-[12ch] text-[3rem] leading-[1] sm:max-w-[min(12ch,calc(100%-19rem))] sm:text-[4.4rem] lg:max-w-[12ch] lg:text-[5.8rem]"><SplitText delay={0.1} words={[...t.t.split(' '), ...t.accent.split(' ').map((w): [string, string] => [w, 'ital'])]} /></h1>
            <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 0.92, y: 0 }} transition={{ delay: 0.5, duration: 1, ease: EXHALE }} className="mt-5 max-w-[54ch] text-[1.12rem] sm:max-w-[min(44ch,calc(100%-19rem))] lg:max-w-[52ch]">{t.lead}</motion.p>
          </div>
        </div>
        <WaterEdge />
      </section>

      <div className="dg-in mx-auto max-w-[72rem] space-y-14 px-5 py-10 sm:space-y-20 sm:py-14" style={{ '--g': t.bg, '--gf': t.fg } as CSSProperties}>
        <Listen target={read} resetKey={t.id} />

        <section aria-labelledby="notice-h">
          <h2 id="notice-h" className="text-[2rem] sm:text-[2.6rem]">You might notice</h2>
          <Notice t={t} />
          <SourceTag ids={t.noticeSrc} className="mt-4" />
        </section>

        <motion.section {...rise()} className="relative isolate overflow-hidden rounded-[2rem] p-6 pb-28 sm:p-10 sm:pb-36" style={{ background: t.bg, color: t.fg }}>
          <LandFoot far={`color-mix(in oklab, ${t.bg} 86%, ${t.fg})`} mid={`color-mix(in oklab, ${t.bg} 88%, #000)`} near={`color-mix(in oklab, ${t.bg} 70%, #000)`} className="-z-10 h-28 sm:h-36">
            <circle className="cl-glow" cx="760" cy="132" r="46" fill="#f7cf95" opacity=".25" /><circle cx="760" cy="132" r="28" fill="#f7cf95" />
          </LandFoot>
          <p className="serif max-w-[36ch] text-[1.5rem] leading-[1.35] sm:text-[2rem]">{t.know}</p>
          <SourceTag ids={t.knowSrc} tone="inherit" className="mt-4" />
        </motion.section>

        <section aria-labelledby="now-h" className="lg:grid lg:grid-cols-[0.36fr_0.64fr] lg:gap-12">
          <h2 id="now-h" className="text-[2rem] sm:text-[2.6rem] lg:sticky lg:top-32 lg:self-start lg:text-[3.2rem] lg:leading-[1.02]">What can help today</h2>
          <ol className="relative mt-6 space-y-3 sm:space-y-4 lg:mt-0">
            {/* a line that draws itself down past each step as you read */}
            <span aria-hidden="true" className="grow-line absolute top-6 bottom-6 start-[1.45rem] w-[3px] rounded-full bg-[var(--gl)]" />
            {t.now.map((s, i) => (
              <motion.li key={s.t} {...rise(i * 0.05)} className="relative flex gap-4">
                <span aria-hidden="true" className="dg-num serif relative z-10 text-[1.35rem]">{i + 1}</span>
                <div className="card min-w-0 flex-1 p-5">
                  <h3 className="text-[1.35rem] leading-[1.2]">{s.t}</h3>
                  <p className="mt-2 text-[1.02rem] text-muted">{s.d}</p>
                  {s.tel && <a href={`tel:${s.tel}`} className="btn btn-exit mt-4 no-underline"><Phone size={16} aria-hidden="true" />{s.go}</a>}
                  {s.sheet && <button type="button" onClick={chai} className="btn btn-accent mt-4">{s.go}</button>}
                  {s.to && <Link to={s.to} state={s.state} className="btn btn-ghost mt-4 no-underline">{s.go}<ArrowRight size={16} aria-hidden="true" className="rtl:rotate-180" /></Link>}
                </div>
              </motion.li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="help-h" className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
          <motion.div {...rise()} className="card p-5 sm:p-8">
            <h2 id="help-h" className="text-[1.8rem] sm:text-[2.2rem]">When to get help</h2>
            <ul className="mt-4 space-y-2.5">{t.help.map((x) => <li key={x} className="flex gap-3"><span aria-hidden="true" className="mt-[0.7em] h-[2px] w-4 shrink-0 bg-[var(--gi)]" /><span>{x}</span></li>)}</ul>
            <p className="mt-5">{t.helpText} <SourceTag ids={t.helpSrc} /></p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link to="/care" className="btn btn-accent no-underline">Your first visit, step by step</Link>
              <Link to="/helplines" className="btn btn-ghost no-underline">Helplines and hospitals</Link>
            </div>
          </motion.div>
          <motion.div {...rise(0.08)} className="rounded-[1.5rem] border border-alert/40 bg-surface p-5 sm:p-8">
            <h2 className="text-[1.6rem] sm:text-[1.9rem]">Don’t wait if</h2>
            <p className="mt-3">{t.urgent} {t.urgentSrc && <SourceTag ids={t.urgentSrc} />}</p>
            <Link to="/safe" className="btn btn-alert mt-5 no-underline">Get help now</Link>
          </motion.div>
        </section>

        <motion.section {...rise()} aria-labelledby="other-h" className="relative isolate overflow-hidden rounded-[2rem] border border-[var(--gl)] bg-[var(--gt)] p-6 pb-32 sm:p-10 sm:pb-40">
          {/* two people on the same hill, one a little closer than before */}
          <LandFoot far="color-mix(in oklab, var(--g) 30%, var(--gt))" near="color-mix(in oklab, var(--g) 78%, #101a18)" className="-z-10 h-32 sm:h-40">
            <Sitter x={572} y={196} s={1.35} shirt="var(--g)" seat="#d49a4a" /><g className="dg-near"><Sitter x={652} y={196} s={1.35} shirt="#f3e2c4" seat="#b04a2e" hair="#3a2a20" /></g>
          </LandFoot>
          <h2 id="other-h" className="text-[1.6rem] sm:text-[2.2rem]">If it is someone you love</h2>
          <p className="mt-3 max-w-[58ch] text-[1.08rem]">{t.other} {t.otherSrc && <SourceTag ids={t.otherSrc} />}</p>
        </motion.section>

        <section data-silent aria-labelledby="more-h">
          <h2 id="more-h" className="text-[1.6rem]">More guides</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{TOPICS.filter((x) => x.id !== t.id).slice(0, 9).map((x, i) => <TopicCard key={x.id} t={x} i={i} small />)}</div>
        </section>
      </div>
      <NextRoom from="/understand" />
    </div>
  )
}
