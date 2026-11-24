import { Phone, ExternalLink, Mail } from 'lucide-react'
import type { Helpline } from '../data/helplines'

export function HelplineCard({ h, dense = false }: { h: Helpline; dense?: boolean }) {
  const action = h.tel
    ? { href: `tel:${h.tel}`, label: `Call ${h.phone}`, icon: <Phone size={16} aria-hidden="true" /> }
    : { href: h.url!, label: 'Open directory', icon: <ExternalLink size={16} aria-hidden="true" /> }
  const email = h.who.match(/[\w.]+@[\w.]+\w/)?.[0]
  return (
    <article className={`card flex flex-col gap-3 ${dense ? 'p-4' : 'p-5 sm:p-6'}`}>
      <header className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h3 className="text-[1.25rem] text-ink">{h.name}</h3>
        {h.phone && <span className="font-mono text-[1.05rem] tracking-wide text-ink">{h.phone}</span>}
      </header>
      <p className="label !normal-case !tracking-[0.04em]">
        {h.hours}{h.is_free === true ? ' · free' : ''}{h.country === 'INTL' ? ' · worldwide' : ' · Pakistan'}
      </p>
      {!dense && <p className="text-[0.97rem] text-muted">{h.who}</p>}
      {!dense && h.note && <p className="text-[0.9rem] text-muted">{h.note}</p>}
      <div className="mt-auto flex flex-wrap gap-2 pt-1">
        <a href={action.href} {...(h.url ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          className={`btn ${h.kind === 'emergency' ? 'btn-alert' : 'btn-exit'} no-underline`}>
          {action.icon}{action.label}
        </a>
        {!dense && email && (
          <a href={`mailto:${email}`} className="btn btn-ghost no-underline"><Mail size={16} aria-hidden="true" />Email</a>
        )}
      </div>
      {!dense && <p className="font-mono text-[0.68rem] text-muted">checked {h.verified} · {h.source}</p>}
    </article>
  )
}
