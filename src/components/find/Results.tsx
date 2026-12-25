import { useDeferredValue, useEffect, useId, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, ChevronDown, Phone } from 'lucide-react'
import { Ico } from '../Ico'
import { useLang } from '../../i18n/lang'
import { useHelp } from '../HelpContext'
import { SourceTag } from '../SourceTag'
import { OpenDot } from '../HelplineCard'
import { HELPLINES, EMERGENCY } from '../../data/helplines'
import { EXHALE, LIQUID } from '../../utils/motion'
import { INDEX, colourOf, find, kindOf, marked, type Entry, type Kind } from '../../services/find'
import { BestArt, FeelArt, inkOn, type Feel } from './FeelArt'

const FEELS: [Feel, string, string][] = [
  ['sleep', 'Can’t sleep', 'I can’t sleep'], ['panic', 'Panicking', 'Panicking'], ['low', 'Feeling low', 'Low mood'], ['spiral', 'Overthinking', 'Overthinking'],
  ['angry', 'Angry', 'Angry'], ['lonely', 'Lonely', 'Lonely'], ['family', 'Trouble at home', 'Family'], ['exam', 'Exam stress', 'Exam stress'],
]
const HEAD: Record<Kind, string> = { guide: 'Guides to read', tool: 'Things to do now', help: 'People to call', answer: 'Questions people ask', near: 'Care near you', page: 'Places on Serene' }
const FEW = 3
/* the places most people head for, listed before anything is typed */
const FIRST = INDEX.slice(0, 8)
/* What was looked for on this visit. It lives only in memory, so it is gone when the page is closed, and it is never written down. */
let looked: string[] = []

/** Everything under a search box. The search window and the menu both use it; `input` is the box it listens to. */
export function FindResults({ q, setQ, input, onDone, wide = false }: { q: string; setQ: (s: string) => void; input: RefObject<HTMLInputElement | null>; onDone: () => void; wide?: boolean }) {
  const { lang, ready, t } = useLang()
  const tx = (s: string) => (lang === 'ur' ? t(s) : s)
  const nav = useNavigate(), help = useHelp(), id = useId()
  const late = useDeferredValue(q)
  const res = useMemo(() => find(late, lang, t), [late, lang, ready, t])
  const [i, setI] = useState(0)
  const [all, setAll] = useState<Kind[]>([])
  const [ans, setAns] = useState<string | null>(null)
  const [past, setPast] = useState(looked)
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => { setI(0); setAll([]); setAns(null) }, [late])

  const shown = res.groups.map((g) => ({ ...g, more: all.includes(g.k) ? 0 : Math.max(0, g.items.length - FEW), items: all.includes(g.k) ? g.items : g.items.slice(0, FEW) }))
  const blank = !late.trim()
  const flat = blank ? FIRST : [...(res.best ? [res.best] : []), ...shown.flatMap((g) => g.items)]
  const at = (e: Entry) => flat.indexOf(e)

  const keep = () => { const s = q.trim(); if (s.length > 1 && !res.crisis) { looked = [s, ...looked.filter((x) => x !== s)].slice(0, 4); setPast(looked) } }
  const go = (e: Entry) => {
    if (e.faq) { setAns((x) => (x === e.t ? null : e.t)); return }
    keep(); onDone()
    if (e.act) { setTimeout(e.act === 'reset' ? help.reset : e.act === 'chai' ? help.chai : help.space, 250); return }
    if (e.href) { const a = box.current?.querySelector<HTMLAnchorElement>(`a[href="${e.href}"]`); if (a) a.click(); else location.href = e.href; return }
    nav(e.to!, { state: e.state })
  }
  // Esc is left alone: once closes, and twice quickly is the way out of Serene.
  // The box keeps the focus while arrow keys walk the list, so typing can go on at any moment
  const now = useRef({ i, flat, go }); now.current = { i, flat, go }
  useEffect(() => {
    const el = input.current; if (!el) return
    const k = (e: KeyboardEvent) => {
      if (e.isComposing) return
      const s = now.current, n = s.flat.length
      const to = (x: number) => { e.preventDefault(); setI(x); requestAnimationFrame(() => box.current?.querySelector('[role=option][aria-selected=true]')?.scrollIntoView({ block: 'nearest' })) }
      if (e.key === 'ArrowDown' && n) to((s.i + 1) % n)
      else if (e.key === 'ArrowUp' && n) to((s.i - 1 + n) % n)
      else if (e.key === 'Enter' && s.flat[s.i]) { e.preventDefault(); s.go(s.flat[s.i]) }
    }
    el.addEventListener('keydown', k); return () => el.removeEventListener('keydown', k)
  }, [input])
  const live = flat.length > 0
  useEffect(() => {
    const el = input.current; if (!el) return
    el.setAttribute('role', 'combobox'); el.setAttribute('aria-autocomplete', 'list'); el.setAttribute('aria-expanded', String(live))
    if (live) { el.setAttribute('aria-controls', `${id}l`); el.setAttribute('aria-activedescendant', `${id}o${i}`) } else { el.removeAttribute('aria-controls'); el.removeAttribute('aria-activedescendant') }
  }, [input, live, i, id])

  const pick = (s: string) => { setQ(tx(s)); input.current?.focus({ preventScroll: true }) }
  const name = (e: Entry): ReactNode => marked(tx(e.t), res.marks).map((m, k) => (m.on ? <mark key={k} className="fd-m">{m.s}</mark> : m.s))

  const row = (e: Entry) => {
    const n = at(e), on = n === i, c = colourOf(e), k = kindOf(e), line = e.line && HELPLINES.find((h) => h.id === e.line), open = ans === e.t
    const tel = e.href?.startsWith('tel:') ? e.href : e.tel ? `tel:${e.tel}` : null
    return (
      <li key={e.t + (e.city ?? '')} role="presentation" className="fd-row" onPointerMove={(x) => { if (x.pointerType === 'mouse' && !on) setI(n) }}>
        {on && <motion.span layoutId={`${id}hl`} className="fd-hl" transition={LIQUID} />}
        <button type="button" role="option" id={`${id}o${n}`} aria-selected={on} tabIndex={-1} aria-expanded={e.faq ? open : undefined} onClick={() => go(e)} className="fd-go">
          {!e.faq && <span className="fd-win" style={{ background: c, color: inkOn(c) }} aria-hidden="true"><Ico n={e.g} size={18} /></span>}
          <span className="min-w-0 flex-1">
            <span className="fd-t" data-no-tr>{name(e)}</span>
            {!e.faq && (line && line.kind !== 'emergency' ? <span className="fd-s"><OpenDot h={line} /></span> : <span className="fd-s">{line ? line.who.split('. ')[0] : tx(e.sub)}</span>)}
          </span>
          {e.faq && <ChevronDown size={18} aria-hidden="true" className={`fd-chev ${open ? 'rotate-180' : ''}`} />}
        </button>
        {tel && <a href={tel} onClick={keep} className="fd-call" aria-label={`Call ${e.t}`}><Phone size={14} aria-hidden="true" />{k === 'help' && <span dir="ltr" className="fd-num">{e.call}</span>}<span className={k === 'help' ? 'fd-callw' : ''}>Call</span></a>}
        {e.faq && (
          <AnimatePresence initial={false}>
            {open && (
              <motion.div className="fd-ans" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease: EXHALE }}>
                <div className="fd-ans-in">
                  <p>{e.faq.a}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {e.faq.chips?.map((x) => <Link key={x.label} to={x.to} state={x.state} onClick={() => { keep(); onDone() }} className="fd-chip no-underline">{x.label}</Link>)}
                    {!!e.faq.src?.length && <SourceTag ids={e.faq.src} />}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </li>
    )
  }

  const feels = (
    <ul className="fd-feels">
      {FEELS.map(([k, label, say], n) => (
        <motion.li key={k} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EXHALE, delay: 0.04 + n * 0.03 }}>
          <button type="button" onClick={() => pick(say)} className="fd-feel"><FeelArt k={k} /><span>{label}</span></button>
        </motion.li>
      ))}
    </ul>
  )

  /* nothing typed yet */
  if (blank) return (
    <div ref={box} className="fd fd-empty">
      <section aria-label="What’s going on?">
        <h2 className="fd-h serif">What’s going on?</h2>
        {feels}
      </section>
      {past.length > 0 && (
        <section className="fd-past">
          <div className="fd-past-top"><h3 className="fd-g">You looked for</h3><button type="button" className="fd-text" onClick={() => { looked = []; setPast([]); input.current?.focus() }}>Clear</button></div>
          <div className="flex flex-wrap gap-2" data-no-tr>{past.map((s) => <button key={s} type="button" dir="auto" className="fd-chip" onClick={() => { setQ(s); input.current?.focus({ preventScroll: true }) }}>{s}</button>)}</div>
          <p className="fd-note">Kept only until you close Serene.</p>
        </section>
      )}
      <Link to="/safe" onClick={onDone} className="fd-safe no-underline"><Ico n="help" size={20} /><span className="flex-1">I’m not safe right now</span><ArrowRight size={17} aria-hidden="true" className="rtl:-scale-x-100" /></Link>
      <div role="listbox" id={`${id}l`} aria-label={tx('Go straight to')} className="fd-group fd-first">
        <h3 className="fd-g" role="presentation">Go straight to</h3>
        <ul role="presentation">{FIRST.map(row)}</ul>
      </div>
      <p className="fd-note">Type the way you text: English, Roman Urdu or Urdu.</p>
    </div>
  )

  const c = res.best ? colourOf(res.best) : '', ink = res.best ? inkOn(c) : ''
  return (
    <div ref={box} className={`fd ${wide ? 'fd-wide' : ''}`}>
      <p className="sr-only" role="status">{res.count === 1 ? '1 result' : `${res.count} results`}</p>
      {res.fixed && <p className="fd-fixed"><span>Showing results for</span> <b data-no-tr>{res.fixed}</b></p>}
      {res.crisis && (
        <section className="fd-sos">
          <p className="fd-sos-t serif">Please reach a person now.</p>
          <p className="fd-sos-s">You don’t have to explain it well. “I’m not okay” is enough.</p>
          <div className="mh-calls mt-4">
            {EMERGENCY.map((h) => <a key={h.id} href={`tel:${h.tel}`} className="btn btn-alert mh-call no-underline"><span className="mh-num serif">{h.phone}</span><span className="mh-who"><Ico n="call" size={13} stroke={2.2} /><span>{h.name.split(' ')[0]}</span></span></a>)}
          </div>
          <Link to="/safe" onClick={onDone} className="fd-sos-go no-underline"><span>Open the I’m not safe page</span><ArrowRight size={17} aria-hidden="true" className="rtl:-scale-x-100" /></Link>
        </section>
      )}
      {flat.length > 0 && (
        <div role="listbox" id={`${id}l`} aria-label="Search results" className="fd-list">
          {res.best && (
            <motion.button key={res.best.t} type="button" role="option" id={`${id}o0`} aria-selected={i === 0} tabIndex={-1} onClick={() => go(res.best!)} onPointerMove={() => i !== 0 && setI(0)}
              initial={{ opacity: 0.4, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: EXHALE }} className="fd-best" style={{ background: c, color: ink }}>
              <span className="fd-best-w">
                <span className="fd-best-t serif" data-no-tr>{name(res.best)}</span>
                <span className="fd-best-s">{tx(res.best.sub)}</span>
                <span className="fd-best-go">{res.best.act || kindOf(res.best) === 'tool' ? <span>Start</span> : <span>Open</span>}<ArrowRight size={16} aria-hidden="true" className="rtl:-scale-x-100" /></span>
              </span>
              <span className="fd-best-win" aria-hidden="true"><BestArt dark={ink === '#1d2320'} /><Ico n={res.best.g} size={38} stroke={1.5} /></span>
            </motion.button>
          )}
          {shown.map((g) => (
            <div key={g.k} role="group" aria-label={tx(HEAD[g.k])} className="fd-group">
              <h3 className="fd-g" role="presentation">{g.k === 'near' && res.city ? `Care in ${res.city}` : HEAD[g.k]}</h3>
              <ul role="presentation">{g.items.map(row)}</ul>
              {g.more > 0 && <button type="button" className="fd-text fd-more" onClick={() => setAll((x) => [...x, g.k])}>{`Show ${g.more} more`}</button>}
              {g.k === 'near' && res.city && <Link to="/helplines" state={{ city: res.city }} onClick={() => { keep(); onDone() }} className="fd-text fd-more">{`All care in ${res.city}`}</Link>}
            </div>
          ))}
        </div>
      )}
      {!flat.length && (
        <section className="fd-none">
          <p className="fd-h serif">Nothing here by that name.</p>
          <p className="fd-none-s">Try a shorter word, or start with one of these.</p>
          {feels}
          <div className="mt-5 flex flex-wrap gap-2">
            <Link to="/companion" onClick={onDone} className="fd-chip no-underline">Say it to the companion</Link>
            <Link to="/helplines" onClick={onDone} className="fd-chip no-underline">Talk to a person</Link>
          </div>
        </section>
      )}
    </div>
  )
}
