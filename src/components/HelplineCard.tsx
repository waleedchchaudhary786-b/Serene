import { useState } from 'react'
import { Phone, ExternalLink, Mail, Copy, Check } from 'lucide-react'
import type { Helpline } from '../data/helplines'
import { openStatus } from '../services/care'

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
  const action = h.tel
    ? { href: `tel:${h.tel}`, label: `Call ${h.phone}`, icon: <Phone size={16} aria-hidden="true" /> }
    : { href: h.url!, label: 'Open directory', icon: <ExternalLink size={16} aria-hidden="true" /> }
  const email = h.who.match(/[\w.]+@[\w.]+\w/)?.[0]
  return (
    <article className={`tilt card relative flex flex-col gap-3 transition-[transform,border-color,box-shadow] duration-500 hover:-translate-y-1 hover:border-accent hover:shadow-[0_20px_40px_-28px_rgba(20,25,22,0.5)] ${dense ? 'p-4' : 'p-5 sm:p-6'}`}>
      <header className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h3 className="text-[1.25rem] text-ink">{h.name}</h3>
        {h.phone && <span className="font-mono text-[1.05rem] tracking-wide text-ink">{h.phone}</span>}
      </header>
      <OpenDot h={h} />
      <p className="label !normal-case !tracking-[0.04em]">
        {h.hours}{h.is_free === true ? ' · free' : ''}{h.country === 'INTL' ? ' · worldwide' : ' · Pakistan'}
      </p>
      {!dense && <p className="text-[0.97rem] text-muted [overflow-wrap:anywhere]">{h.who}</p>}
      {!dense && h.note && <p className="text-[0.9rem] text-muted">{h.note}</p>}
      <div className="mt-auto flex flex-wrap gap-2 pt-1">
        <a href={action.href} {...(h.url ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          className={`btn ${h.kind === 'emergency' ? 'btn-alert' : 'btn-exit'} no-underline`}>
          {action.icon}{action.label}
        </a>
        {!dense && h.phone && <CopyNum n={h.phone} />}
        {!dense && email && (
          <a href={`mailto:${email}`} className="btn btn-ghost no-underline"><Mail size={16} aria-hidden="true" />Email</a>
        )}
      </div>
      {!dense && <p className="font-mono text-[0.68rem] text-muted">checked {h.verified} · {h.source}</p>}
    </article>
  )
}
