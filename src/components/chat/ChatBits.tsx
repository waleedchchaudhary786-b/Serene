import { Link } from 'react-router-dom'
import type { Faq } from '../../data/faq'
import { SourceTag } from '../SourceTag'
import type { Msg } from '../../utils/companion'

/** Under a reply: where it comes from, and where to go next. */
export function BotExtras({ m, onSay, small = false }: { m: Msg; onSay?: (s: string) => void; small?: boolean }) {
  if (!m.src?.length && !m.chips?.length) return null
  return (
    <div className="mt-2 space-y-2">
      {m.src?.length ? <SourceTag ids={m.src} /> : null}
      {m.chips?.length ? (
        <div className="flex flex-wrap gap-1.5">
          {m.chips.map((c) => c.to
            ? <Link key={c.label} to={c.to} state={c.state} className={`rounded-full border border-line bg-bg/60 px-3 py-1.5 no-underline hover:border-accent ${small ? 'text-[0.78rem]' : 'text-[0.85rem]'}`}>{c.label}<span aria-hidden="true" className="ms-1.5 inline-block rtl:-scale-x-100">→</span></Link>
            : <button key={c.label} type="button" onClick={() => onSay?.(c.say!)} className={`rounded-full border border-line bg-bg/60 px-3 py-1.5 hover:border-accent ${small ? 'text-[0.78rem]' : 'text-[0.85rem]'}`}>{c.label}</button>)}
        </div>
      ) : null}
    </div>
  )
}

export const faqMsgs = (f: Faq): Msg[] => [
  { id: crypto.randomUUID(), from: 'me', text: f.q },
  { id: crypto.randomUUID(), from: 'bot', text: f.a, chips: f.chips, src: f.src },
]
