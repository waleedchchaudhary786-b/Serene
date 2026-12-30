import { Fragment, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowLeft, ArrowRight, Check, Copy, Phone, Share2, X } from 'lucide-react'
import { Hill, PageHeader } from '../components/PageHeader'
import { NextRoom } from '../components/NextRoom'
import { LandFoot } from '../components/LandFoot'
import { WaterEdge } from '../components/WaterEdge'
import { Listen } from '../components/Listen'
import { SourceRow } from '../components/SourceRow'
import { morphFrom } from '../components/RouteCurtain'
import { ArticleArt } from '../sections/ArticleArt'
import { ARTICLES, CHECKED, GROUPS, articleById, type Article, type Two } from '../data/articles'
import { TEXT, type Block } from '../data/articleText'
import { SOURCES } from '../data/sources'
import { useLang } from '../i18n/lang'
import { EXHALE, Reveal, SplitText } from '../utils/motion'
import { buzz } from '../native'
import NotFound from './NotFound'

/* The articles: a contents page, and a reading page. An article's words come in pairs (English, Urdu) from its own files,
   so everything of the article itself is picked here by language; only the buttons and labels go through the translator. */
export default function Articles() {
  const { id } = useParams()
  if (!id) return <Library />
  const a = articleById(id)
  return a ? <Read key={a.id} a={a} /> : <NotFound />
}
const usePick = () => { const ur = useLang().lang === 'ur'; return { ur, p: (x: Two) => x[ur ? 1 : 0] } }
const paint = (a: Article) => ({ '--g': a.bg, '--gf': a.fg }) as CSSProperties

/* ── the contents page ── */
export function ArticleRow({ a }: { a: Article }) {
  const { p } = usePick()
  return (
    <Link to={`/articles/${a.id}`} onClick={(e) => morphFrom(e.currentTarget.querySelector<HTMLElement>('.ar-win')!, a.bg)} data-cursor="enter" className="ar-row group no-underline" style={paint(a)}>
      <span className="ar-win"><ArticleArt id={a.id} /></span>
      <span className="min-w-0 flex-1" data-no-tr>
        <span className="ar-row-t serif">{p(a.t)}</span>
        <span className="ar-row-s">{p(a.s)}</span>
      </span>
      <span aria-hidden="true" className="ar-go"><ArrowRight size={18} className="rtl:rotate-180" /></span>
    </Link>
  )
}

function Library() {
  const { p } = usePick()
  return (
    <div className="zone min-h-full">
      <PageHeader art="articles" label="Articles" title="Read this when it’s hard"
        purpose="Ten short articles for the questions people in Pakistan carry quietly. Two or three minutes each, in English and Urdu, with every source at the end." />
      <div className="mx-auto max-w-[84rem] px-5 pb-16">
        {GROUPS.map((g) => (
          <section key={g.k} aria-labelledby={`ar-${g.k}`} className="ar-group" data-no-tr>
            <div className="lg:sticky lg:top-32 lg:self-start">
              <h2 id={`ar-${g.k}`} className="text-[2rem] leading-tight sm:text-[2.6rem]">{p(g.t)}</h2>
              <p className="mt-2 max-w-[34ch] text-muted">{p(g.d)}</p>
            </div>
            <Reveal stagger={0.08}>{ARTICLES.filter((a) => a.g === g.k).map((a) => <ArticleRow key={a.id} a={a} />)}</Reveal>
          </section>
        ))}
      </div>
      <NextRoom from="/understand" />
    </div>
  )
}

/* ── one article ── */
/** Turns [1, 2] into small links to those sources. */
function withRefs(s: string, a: Article): ReactNode {
  return s.split(/(\s*\[[\d,،\s]+\])/).map((x, i) => {
    const m = x.match(/\[([\d,،\s]+)\]/)
    if (!m) return <Fragment key={i}>{x}</Fragment>
    return <span key={i} className="ar-refs">{m[1].split(/[,،]/).map((n) => { const s2 = SOURCES[a.src[Number(n) - 1]]; return s2 ? <a key={n} href={s2.url} target="_blank" rel="noopener noreferrer" title={`${s2.org}: ${s2.title}`} className="ar-ref">{n.trim()}</a> : null })}</span>
  })
}

function useCopy() {
  const [done, setDone] = useState('')
  const copy = async (key: string, text: string) => { try { await navigator.clipboard.writeText(text); buzz('tick'); setDone(key); setTimeout(() => setDone(''), 1800) } catch { /* the clipboard is blocked */ } }
  return [done, copy] as const
}

/** Words to borrow, set as speech, with a way to take them along. */
function Say({ text }: { text: string }) {
  const [done, copy] = useCopy(), { ur } = usePick()
  return (
    <div className="ar-say"><p className="serif">{text}</p>
      <button type="button" onClick={() => copy('x', text)} className="ar-copy tap" aria-live="polite">{done ? <><Check size={15} aria-hidden="true" />{ur ? 'کاپی ہو گیا' : 'Copied'}</> : <><Copy size={15} aria-hidden="true" />{ur ? 'یہ الفاظ کاپی کریں' : 'Copy these words'}</>}</button>
    </div>
  )
}

/** Things to do or ask, which can be ticked off here. Nothing is kept. */
function Ticks({ items, ask }: { items: string[]; ask: boolean }) {
  const [on, setOn] = useState<number[]>([]), [done, copy] = useCopy(), { ur } = usePick()
  return (
    <div className="ar-ticks">
      <ul>{items.map((x, i) => (
        <li key={x}><button type="button" role="checkbox" aria-checked={on.includes(i)} onClick={() => { buzz('tick'); setOn((v) => (v.includes(i) ? v.filter((y) => y !== i) : [...v, i])) }}><span aria-hidden="true" className="ar-box"><Check size={15} strokeWidth={3} /></span><span>{x}</span></button></li>
      ))}</ul>
      {ask && <button type="button" onClick={() => copy('x', items.map((x) => `• ${x}`).join('\n'))} className="ar-copy tap" aria-live="polite">{done ? <><Check size={15} aria-hidden="true" />{ur ? 'کاپی ہو گیا' : 'Copied'}</> : <><Copy size={15} aria-hidden="true" />{ur ? 'سوالات کاپی کریں' : 'Copy the questions'}</>}</button>}
    </div>
  )
}

/** The OCD cycle the article describes, drawn: a doubt, the fear, the repeating, the short relief, and round again. */
const ROUND: Two[] = [['A doubt', 'ایک شک'], ['Fear', 'خوف'], ['Repeating', 'دہرانا'], ['Short relief', 'تھوڑا سکون']]
function Cycle() {
  const { p, ur } = usePick()
  return (
    <figure className="ar-cycle" data-no-tr data-silent>
      <svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="74" className="ar-ring" /><circle cx="100" cy="100" r="74" className="ar-dash" pathLength="100" /><g className="ar-spin"><circle cx="100" cy="26" r="7" /></g></svg>
      <ol>{ROUND.map((x) => <li key={x[0]}>{p(x)}</li>)}</ol>
      <figcaption>{ur ? 'سکون تھوڑی دیر کا ہوتا ہے، پھر شک لوٹ آتا ہے۔' : 'The relief is short, then the doubt returns.'}</figcaption>
    </figure>
  )
}

function Body({ a, blocks }: { a: Article; blocks: Block[] }) {
  let step = 0, sub = 0, first = true
  const out: ReactNode[] = []
  let heard: string[] = []
  blocks.forEach((b, i) => {
    const r = (s: string) => withRefs(s, a)
    if (b[0] !== 'heard' && heard.length) { const h = heard; heard = []; out.push(<div key={`h${i}`} className="ar-heard">{h.map((x) => <p key={x} className="serif">{x}</p>)}</div>) }
    switch (b[0]) {
      case 'h': { sub = 0; const n = a.steps && step < a.steps ? ++step : 0; out.push(<h2 key={i} id={`s${i}`} className="ar-h">{n > 0 && <span aria-hidden="true" className="ar-n serif">{n}</span>}<span>{b[1]}</span></h2>); break }
      case 'sub': sub++; out.push(<h3 key={i} className="ar-sub"><span aria-hidden="true">{sub}</span>{b[1]}</h3>); break
      case 'p': out.push(<p key={i} className={first ? 'ar-lead serif' : undefined}>{r(b[1])}</p>); first = false; break
      case 'heard': heard.push(b[1]); break
      case 'say': out.push(<Say key={i} text={b[1]} />); break
      case 'note': out.push(<p key={i} className="ar-note serif">{b[1]}</p>); break
      case 'tel': out.push(<p key={i}><a href={`tel:${b[1].replace(/\D/g, '')}`} className="btn btn-exit no-underline"><Phone size={16} aria-hidden="true" /><bdi dir="ltr">{b[1]}</bdi></a></p>); break
      case 'link': out.push(<p key={i}><a href={b[1][1]} target="_blank" rel="noopener noreferrer" className="btn btn-ghost no-underline">{b[1][0]}<ArrowRight size={16} aria-hidden="true" className="-rotate-45 rtl:-rotate-[135deg]" /></a></p>); break
      case 'def': out.push(<div key={i} className="ar-def"><strong className="serif">{b[1][0]}</strong><p>{b[1][1]}</p></div>); break
      case 'cycle': out.push(<Cycle key={i} />); break
      case 'ul': out.push(<ul key={i} className="ar-ul">{b[1].map((x) => <li key={x}>{r(x)}</li>)}</ul>); break
      case 'ol': out.push(<ol key={i} className="ar-ol">{b[1].map((x, n) => { const [head, ...rest] = x.split(/(?<=[.۔])\s/); return <li key={x}><span aria-hidden="true" className="ar-n serif">{n + 1}</span><p><strong>{head}</strong> {rest.join(' ')}</p></li> })}</ol>); break
      case 'check': out.push(<Ticks key={i} items={b[1]} ask={/[?؟]$/.test(b[1][0])} />); break
      case 'avoid': out.push(<ul key={i} className="ar-avoid">{b[1].map((x) => <li key={x}><X size={16} strokeWidth={2.6} aria-hidden="true" />{x}</li>)}</ul>); break
    }
  })
  return <>{out}</>
}

/** What is in this article, beside the text on wide screens. The part being read is marked. */
function Contents({ heads, title }: { heads: { id: string; t: string }[]; title: string }) {
  const [now, setNow] = useState(heads[0]?.id)
  useEffect(() => {
    const els = heads.map((h) => document.getElementById(h.id)).filter((e): e is HTMLElement => !!e)
    const io = new IntersectionObserver(() => { const past = els.filter((e) => e.getBoundingClientRect().top < innerHeight * 0.42); setNow((past[past.length - 1] ?? els[0])?.id) }, { rootMargin: '0px 0px -58% 0px' })
    els.forEach((e) => io.observe(e)); if (els[0]?.parentElement) io.observe(els[0].parentElement)
    return () => io.disconnect()
  }, [heads])
  return (
    <nav aria-label={title} data-silent className="ar-toc">
      <p>{title}</p>
      <ol>{heads.map((h) => <li key={h.id}><a href={`#${h.id}`} aria-current={now === h.id ? 'true' : undefined} onClick={(e) => { e.preventDefault(); document.getElementById(h.id)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }) }}>{h.t}</a></li>)}</ol>
    </nav>
  )
}

function ShareIt({ a }: { a: Article }) {
  const { p, ur } = usePick(), [done, copy] = useCopy()
  const share = async () => {
    const url = `https://serenepk.com${ur ? '/ur' : ''}/articles/${a.id}`
    try { if (typeof navigator.share === 'function') { await navigator.share({ title: p(a.t), text: p(a.s), url }); return } } catch { return /* closed the share sheet */ }
    void copy('x', url)
  }
  return <button type="button" onClick={share} className="btn btn-ghost" aria-live="polite">{done ? <><Check size={16} aria-hidden="true" />Link copied</> : <><Share2 size={16} aria-hidden="true" />Send to someone</>}</button>
}

function Read({ a }: { a: Article }) {
  const { p, ur } = usePick(), reduce = useReducedMotion(), box = useRef<HTMLDivElement>(null)
  const blocks = TEXT[a.id][ur ? 'ur' : 'en'], end = blocks[blocks.length - 1][1] as string
  const [heads, setHeads] = useState<{ id: string; t: string }[]>([])
  useEffect(() => setHeads(blocks.flatMap((b, i) => (b[0] === 'h' ? [{ id: `s${i}`, t: b[1] }] : []))), [blocks])
  const i = ARTICLES.indexOf(a), next = [1, 2, 3].map((k) => ARTICLES[(i + k) % ARTICLES.length])
  const words = p(a.t).split(' ')
  return (
    <div style={paint(a)}>
      <section data-tone="dark" className="ar-hero" style={{ background: a.bg, color: a.fg }}>
        <span aria-hidden="true" className="jaali" />
        <motion.div initial={{ opacity: 0, y: reduce ? 0 : 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.3, ease: EXHALE, delay: 0.2 }} className="ar-stand"><span className="ar-win"><ArticleArt id={a.id} /></span></motion.div>
        <Hill far /><Hill />
        <div className="relative z-[1] mx-auto max-w-[84rem] px-5 pt-28 sm:pt-36">
          <Link to="/articles" data-silent className="tap -ms-2 inline-flex items-center gap-2 rounded-full px-2 text-[0.95rem] no-underline opacity-85 hover:opacity-100" style={{ color: 'inherit' }}><ArrowLeft size={17} aria-hidden="true" className="rtl:rotate-180" />All articles</Link>
          <h1 data-no-tr className="ar-title" key={ur ? 'u' : 'e'}><SplitText delay={0.1} step={0.05} words={words} /></h1>
          <motion.p data-no-tr initial={{ opacity: 0, y: 12 }} animate={{ opacity: 0.92, y: 0 }} transition={{ delay: 0.5, duration: 1, ease: EXHALE }} className="ar-under serif">{p(a.r)}</motion.p>
          <p data-no-tr data-silent className="ar-meta"><span>{ur ? `${a.mins} منٹ میں پڑھیں` : `${a.mins} minute read`}</span><span>{ur ? `جانچا گیا: ${CHECKED[1]}` : `Checked ${CHECKED[0]}`}</span></p>
          {/* the two articles someone may open in an emergency lead with the call, before anything else on the page */}
          {a.urgent && (
            <div className="ar-urgent" data-silent>
              <p data-no-tr>{p(a.urgent)}</p>
              <div><a href="tel:1122" className="btn btn-alert no-underline"><Phone size={17} aria-hidden="true" /><span>Call 1122</span></a><a href="tel:115" className="btn border border-current/40 no-underline" style={{ color: 'inherit' }}><Phone size={16} aria-hidden="true" /><span>Edhi 115</span></a>{a.id === 'friend-talking-about-suicide' && <Link to="/safe" className="btn border border-current/40 no-underline" style={{ color: 'inherit' }}>I’m not safe right now</Link>}</div>
            </div>
          )}
        </div>
        <WaterEdge color="var(--zone)" />
      </section>

      <div className="zone border-t-0!">
        <div className="ar-page mx-auto max-w-[84rem] px-5">
          <aside className="ar-side"><Contents heads={heads} title={ur ? 'اس مضمون میں' : 'In this article'} /></aside>
          <article className="ar-text">
            <Listen target={box} resetKey={a.id} className="mb-6" />
            <div ref={box} data-no-tr={ur ? '' : undefined} className="ar-body"><Body a={a} blocks={blocks.slice(0, -1)} /></div>
          </article>
        </div>

        <motion.section initial={{ opacity: 0, transform: reduce ? 'none' : 'translateY(26px)' }} whileInView={{ opacity: 1, transform: 'translateY(0px)' }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 1, ease: EXHALE }} className="ar-end">
          <LandFoot far={`color-mix(in oklab, ${a.bg} 86%, ${a.fg})`} mid={`color-mix(in oklab, ${a.bg} 88%, #000)`} near={`color-mix(in oklab, ${a.bg} 70%, #000)`} className="-z-10 h-28 sm:h-36">
            <circle className="cl-glow" cx="760" cy="132" r="46" fill="#f7cf95" opacity=".25" /><circle cx="760" cy="132" r="28" fill="#f7cf95" />
          </LandFoot>
          <p data-no-tr className="serif">{end}</p>
        </motion.section>

        <div className="ar-after mx-auto max-w-[84rem] px-5">
          <section aria-labelledby="ar-more">
            <h2 id="ar-more" className="text-[1.6rem] sm:text-[2rem]">Go a little further</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {a.more.map((m) => <Link key={m.to} to={m.to} className="btn btn-accent no-underline">{m.t}<ArrowRight size={16} aria-hidden="true" className="rtl:rotate-180" /></Link>)}
              <ShareIt a={a} />
            </div>
            <p className="mt-5 max-w-[52ch] text-[0.92rem] text-muted">General information, not a medical assessment. Numbers, fees and rules can change, so check with the service itself.</p>
          </section>
          <section aria-labelledby="ar-src">
            <h2 id="ar-src" className="text-[1.6rem] sm:text-[2rem]">Where this comes from</h2>
            <ol className="ar-src mt-3">{a.src.map((id, n) => <li key={id} className="list-none"><span aria-hidden="true">{n + 1}</span><ul className="min-w-0 flex-1"><SourceRow s={SOURCES[id]} /></ul></li>)}</ol>
          </section>
        </div>

        <section data-silent aria-labelledby="ar-next" className="mx-auto max-w-[84rem] px-5 pt-6 pb-20">
          <h2 id="ar-next" className="text-[1.6rem] sm:text-[2rem]">Read next</h2>
          <div className="mt-2">{next.map((x) => <ArticleRow key={x.id} a={x} />)}</div>
        </section>
      </div>
      <NextRoom from="/understand" />
    </div>
  )
}
