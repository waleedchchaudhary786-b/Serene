import { useRef, type CSSProperties } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowLeft, ArrowRight, Phone } from 'lucide-react'
import { PageHeader } from '../components/PageHeader'
import { SourceTag } from '../components/SourceTag'
import { NextRoom } from '../components/NextRoom'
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

export function TopicCard({ t, i, small = false }: { t: Topic; i: number; small?: boolean }) {
  return (
    <Link to={`/topics/${t.id}`} onClick={(e) => morphFrom(e.currentTarget, t.bg)} data-cursor="enter"
      className={`dg-card group no-underline ${small ? 'dg-sm' : 'dg-lg'}`} style={{ background: t.bg, color: t.fg, '--g': t.bg, '--gf': t.fg, '--i': i } as CSSProperties}>
      <Land />
      <span className="dg-art"><TopicArt id={t.id} /></span>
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
        <Land />
        <div className="mx-auto grid max-w-[84rem] items-end gap-6 px-5 pt-28 pb-12 sm:pt-40 lg:grid-cols-[1.4fr_0.6fr] lg:pb-16">
          <div className="drift-fast">
            <Link to="/topics" data-silent className="tap -ms-2 inline-flex items-center gap-2 rounded-full px-2 text-[0.95rem] no-underline opacity-85 hover:opacity-100" style={{ color: 'inherit' }}><ArrowLeft size={17} aria-hidden="true" className="rtl:rotate-180" />All guides</Link>
            <h1 className="mt-3 max-w-[12ch] text-[3rem] leading-[1] sm:text-[4.8rem] lg:text-[5.8rem]"><SplitText delay={0.1} words={[...t.t.split(' '), ...t.accent.split(' ').map((w): [string, string] => [w, 'ital'])]} /></h1>
            <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 0.92, y: 0 }} transition={{ delay: 0.5, duration: 1, ease: EXHALE }} className="mt-5 max-w-[54ch] text-[1.12rem]">{t.lead}</motion.p>
          </div>
          <motion.div initial={{ opacity: 0, scale: 0.88 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.4, ease: EXHALE, delay: 0.25 }} className="drift-slow size-36 sm:size-52 lg:size-72 lg:justify-self-end"><TopicArt id={t.id} /></motion.div>
        </div>
        <WaterEdge />
      </section>

      <div className="mx-auto max-w-[72rem] space-y-14 px-5 py-10 sm:space-y-20 sm:py-14">
        <Listen target={read} resetKey={t.id} />

        <section aria-labelledby="notice-h">
          <h2 id="notice-h" className="text-[2rem] sm:text-[2.6rem]">You might notice</h2>
          <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
            {t.notice.map((x, i) => (
              <motion.li key={x} {...rise(i * 0.06)} className="flex items-start gap-3.5 rounded-2xl border border-line bg-surface p-4">
                <motion.span aria-hidden="true" className="mt-2 size-2.5 shrink-0 rounded-full" style={{ background: `color-mix(in oklab, ${t.bg} 70%, var(--glow))` }} initial={{ scale: reduce ? 1 : 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.25 + i * 0.06, type: 'spring', stiffness: 260, damping: 14 }} />
                <span>{x}</span>
              </motion.li>
            ))}
          </ul>
          <SourceTag ids={t.noticeSrc} className="mt-4" />
          <motion.p {...rise()} className="serif mt-8 max-w-[34ch] text-[1.5rem] leading-[1.35] sm:text-[1.9rem]">{t.know}</motion.p>
          <SourceTag ids={t.knowSrc} className="mt-4" />
        </section>

        <section aria-labelledby="now-h">
          <h2 id="now-h" className="text-[2rem] sm:text-[2.6rem]">What can help today</h2>
          <ol className="relative mt-6 space-y-3 sm:space-y-4">
            {/* a line that draws itself down past each step as you read */}
            <span aria-hidden="true" className="grow-line absolute top-6 bottom-6 start-[1.45rem] w-[3px] rounded-full bg-accent/50" />
            {t.now.map((s, i) => (
              <motion.li key={s.t} {...rise(i * 0.05)} className="relative flex gap-4">
                <span aria-hidden="true" className="serif relative z-10 grid size-[3.05rem] shrink-0 place-items-center rounded-full bg-accent text-[1.3rem] text-on-accent">{i + 1}</span>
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
            <ul className="mt-4 space-y-2.5">{t.help.map((x) => <li key={x} className="flex gap-3"><span aria-hidden="true" className="mt-[0.7em] h-[2px] w-4 shrink-0 bg-accent" /><span>{x}</span></li>)}</ul>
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

        <motion.section {...rise()} aria-labelledby="other-h" className="rounded-[2rem] p-6 sm:p-10" style={{ background: t.bg, color: t.fg }}>
          <h2 id="other-h" className="text-[1.6rem] sm:text-[2rem]">If it is someone you love</h2>
          <p className="mt-3 max-w-[58ch] text-[1.08rem] opacity-95">{t.other} {t.otherSrc && <SourceTag ids={t.otherSrc} tone="inherit" />}</p>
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
