import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { FAQ, type Faq } from '../../data/faq'
import { SourceTag } from '../SourceTag'
import { EXHALE } from '../../utils/motion'
import type { Msg } from '../../utils/companion'

/** Common questions, grouped. Tapping one asks it, and the answer arrives straight away. */
export function FaqBrowser({ onAsk, compact = false, start = 'feel' }: { onAsk: (f: Faq) => void; compact?: boolean; start?: string }) {
  const [k, setK] = useState(start)
  const g = FAQ.find((x) => x.k === k) ?? FAQ[1]
  return (
    <div>
      <div className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1 [scrollbar-width:none]" role="tablist" aria-label="Question topics" data-noswipe>
        {FAQ.map((x) => (
          <button key={x.k} type="button" role="tab" aria-selected={k === x.k} onClick={() => setK(x.k)}
            className={`relative min-h-10 shrink-0 rounded-full px-3.5 py-2 text-[0.86rem] whitespace-nowrap transition-colors duration-300 ${k === x.k ? (x.k === 'safe' ? 'text-on-alert' : 'text-on-accent') : x.k === 'safe' ? 'text-alert' : 'text-muted hover:text-ink'}`}>
            {k === x.k && <motion.span layoutId={compact ? 'faq-tab-mini' : 'faq-tab'} className={`absolute inset-0 rounded-full ${x.k === 'safe' ? 'bg-alert' : 'bg-accent'}`} transition={{ duration: 0.45, ease: EXHALE }} />}
            <span className="relative"><span aria-hidden="true" className="mr-1 font-mono">{x.g}</span>{x.t}</span>
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.ul key={k} className={`mt-2 flex flex-wrap gap-1.5 ${compact ? '' : 'sm:gap-2'}`} initial="h" animate="s" exit="h" variants={{ h: {}, s: { transition: { staggerChildren: 0.035 } } }}>
          {g.items.map((f) => (
            <motion.li key={f.q} variants={{ h: { opacity: 0, y: 6 }, s: { opacity: 1, y: 0 } }}>
              <button type="button" onClick={() => onAsk(f)}
                className={`rounded-2xl border border-line bg-surface px-3 py-2 text-left leading-snug transition-colors duration-300 hover:border-accent ${compact ? 'text-[0.82rem]' : 'text-[0.9rem]'}`}>{f.q}</button>
            </motion.li>
          ))}
        </motion.ul>
      </AnimatePresence>
    </div>
  )
}

/** Under a reply: where it comes from, and where to go next. */
export function BotExtras({ m, onSay, small = false }: { m: Msg; onSay?: (s: string) => void; small?: boolean }) {
  if (!m.src?.length && !m.chips?.length) return null
  return (
    <div className="mt-2 space-y-2">
      {m.src?.length ? <SourceTag ids={m.src} /> : null}
      {m.chips?.length ? (
        <div className="flex flex-wrap gap-1.5">
          {m.chips.map((c) => c.to
            ? <Link key={c.label} to={c.to} state={c.state} className={`rounded-full border border-line bg-bg/60 px-3 py-1.5 no-underline hover:border-accent ${small ? 'text-[0.78rem]' : 'text-[0.85rem]'}`}>{c.label} →</Link>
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
