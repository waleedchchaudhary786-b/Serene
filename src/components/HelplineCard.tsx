import { useState } from 'react'
import { ChevronDown, Phone, ExternalLink, Mail, Copy, Check } from 'lucide-react'
import type { Helpline } from '../data/helplines'
import { openStatus } from '../services/care'
import { buzz } from '../native'

/** A live dot: open now (in Pakistan time) or when it opens next. */
export function OpenDot({ h }: { h: Helpline }) {
  const st = openStatus(h.id, h.kind === 'emergency' || /round the clock|24/i.test(h.hours))
  if (!st) return null
  return (
    <span className={`inline-flex items-center gap-1.5 text-[0.84rem] font-semibold ${st.open ? 'text-accent' : 'text-muted'}`}>
      <span className="relative grid size-2 place-items-center" aria-hidden="true">{st.open && <span className="absolute size-2 animate-ping rounded-full bg-accent/50" />}<span className={`size-2 rounded-full ${st.open ? 'bg-accent' : 'bg-muted/60'}`} /></span>
      {st.text}
    </span>
  )
}

function CopyNum({ n }: { n: string }) {
  const [ok, setOk] = useState(false)
  return (
    <button onClick={async () => { try { await navigator.clipboard.writeText(n); setOk(true); setTimeout(() => setOk(false), 1500) } catch { /* clipboard blocked */ } }}
      className="btn btn-ghost" aria-label={`Copy ${n}`}>{ok ? <><Check size={16} className="pop-in" />Copied</> : <><Copy size={16} />Copy</>}</button>
  )
}

export function HelplineCard({ h, dense = false }: { h: Helpline; dense?: boolean }) {
  const [more, setMore] = useState(false)
  const action = h.tel
    ? { href: `tel:${h.tel}`, label: `Call ${h.phone}`, icon: <Phone size={16} aria-hidden="true" /> }
    : { href: h.url!, label: 'Open directory', icon: <ExternalLink size={16} aria-hidden="true" /> }
  const email = h.who.match(/[\w.]+@[\w.]+\w/)?.[0]
  // on a phone the notes and the date we checked fold away, so the next number is never far down
  const tuck = dense ? '' : more ? '' : 'max-sm:hidden'
  return (
    <article className={`hl-card tilt card relative flex flex-col transition-[transform,border-color,box-shadow] duration-500 hover:-translate-y-1 hover:border-accent hover:shadow-[0_20px_40px_-28px_rgba(20,25,22,0.5)] ${dense ? 'gap-3 p-4' : 'gap-2.5 p-4 sm:gap-3 sm:p-6'}`}>
      <header className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
        <h3 className="text-[1.25rem] text-ink">{h.name}</h3>
        {h.phone && <span className="font-mono text-[1.05rem] tracking-wide text-ink">{h.phone}</span>}
      </header>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5"><OpenDot h={h} />
        <p className="label !normal-case !tracking-[0.04em]">
          {h.hours}{h.is_free === true ? ' · free' : ''}{h.country === 'INTL' ? ' · worldwide' : ' · Pakistan'}
        </p></div>
      {!dense && <p className="text-[0.97rem] leading-snug text-muted [overflow-wrap:anywhere] sm:leading-normal">{h.who}</p>}
      {!dense && h.note && <p className={`text-[0.9rem] text-muted ${tuck}`}>{h.note}</p>}
      <div className="mt-auto flex flex-wrap gap-2 pt-1">
        <a href={action.href} {...(h.url ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          className={`btn ${h.kind === 'emergency' ? 'btn-alert' : 'btn-exit'} no-underline max-sm:shrink-0 max-sm:grow`}>
          {action.icon}{action.label}
        </a>
        {!dense && h.phone && <CopyNum n={h.phone} />}
        {!dense && email && (
          <a href={`mailto:${email}`} className="btn btn-ghost no-underline"><Mail size={16} aria-hidden="true" />Email</a>
        )}
      </div>
      {!dense && !more && <button type="button" onClick={() => setMore(true)} className="tap -my-1.5 inline-flex items-center gap-1.5 self-start text-[0.88rem] text-muted sm:hidden">{h.note ? 'Notes, and when we checked' : 'When we checked'}<ChevronDown size={14} aria-hidden="true" /></button>}
      {!dense && <p className={`font-mono text-[0.68rem] text-muted ${tuck}`}>checked {h.verified} · {h.source}</p>}
    </article>
  )
}

/** Danger first: the three short numbers as big doors, and who they are folded underneath. */
export function DangerDoors({ list }: { list: Helpline[] }) {
  return (
    <div className="hs">
      <div className="hs-row">
        {list.map((h) => <a key={h.id} href={`tel:${h.tel}`} className="hs-door"><Phone size={16} aria-hidden="true" /><b data-no-tr>{h.phone}</b><span>{h.name}</span></a>)}
      </div>
      <details className="hs-more"><summary>Who answers, and when we checked<ChevronDown size={16} aria-hidden="true" /></summary>
        <ul>{list.map((h) => <li key={h.id}><strong>{h.name}</strong><OpenDot h={h} /><span>{h.who}</span><span className="hs-src">checked {h.verified} · {h.source}</span></li>)}</ul>
      </details>
    </div>
  )
}

/** One line of the list: who it is, whether they are open now, and a call button. Tap the name for the rest. */
export function HelplineRow({ h }: { h: Helpline }) {
  const [on, setOn] = useState(false)
  const email = h.who.match(/[\w.]+@[\w.]+\w/)?.[0], id = `hr-${h.id}`
  return (
    <li className="hr" data-on={on || undefined}>
      <div className="hr-top">
        <button type="button" onClick={() => { setOn((o) => !o); buzz('tick') }} aria-expanded={on} aria-controls={id} className="hr-name">
          <span className="hr-t serif">{h.name}</span>
          <span className="hr-s"><OpenDot h={h} />{h.phone && <span className="hr-n" data-no-tr>{h.phone}</span>}</span>
          <ChevronDown size={18} aria-hidden="true" />
        </button>
        <a href={h.tel ? `tel:${h.tel}` : h.url} {...(h.tel ? {} : { target: '_blank', rel: 'noopener noreferrer' })} aria-label={h.tel ? `Call ${h.phone}` : 'Open directory'} className="hr-call">{h.tel ? <Phone size={19} aria-hidden="true" /> : <ExternalLink size={18} aria-hidden="true" />}</a>
      </div>
      <div className="hr-body" id={id} inert={!on}><div>
        <p>{h.who}</p>{h.note && <p className="text-muted">{h.note}</p>}
        <p className="hr-h">{h.hours}{h.is_free === true ? ' · free' : ''}{h.country === 'INTL' ? ' · worldwide' : ' · Pakistan'}</p>
        <div className="flex flex-wrap gap-2">{h.phone && <CopyNum n={h.phone} />}{email && <a href={`mailto:${email}`} className="btn btn-ghost no-underline"><Mail size={16} aria-hidden="true" />Email</a>}{h.tel && h.url && <a href={h.url} target="_blank" rel="noopener noreferrer" className="btn btn-ghost no-underline"><ExternalLink size={16} aria-hidden="true" />Website</a>}</div>
        <p className="hs-src">checked {h.verified} · {h.source}</p>
      </div></div>
    </li>
  )
}
