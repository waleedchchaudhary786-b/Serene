import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { FAQ, type Faq } from '../../data/faq'
import { LIQUID } from '../../utils/motion'

/** Common questions, grouped. Tapping one asks it, and the answer arrives straight away. */
export function FaqBrowser({ onAsk, compact = false, start = 'feel', memo, read }: { onAsk: (f: Faq) => void; compact?: boolean; start?: string; /** remembers the topic and how far down the list you were */ memo?: { k: string; y: number }; /** questions already opened */ read?: Set<string> }) {
  const [k, setK] = useState(memo?.k ?? start)
  const g = FAQ.find((x) => x.k === k) ?? FAQ[1]
  return (
    <div className={compact ? 'flex min-h-0 flex-1 flex-col' : undefined}>
      <div className="-mx-1 shrink-0 flex gap-1 overflow-x-auto px-1 pb-1 [scrollbar-width:none]" role="tablist" aria-label="Question topics" data-noswipe>
        {FAQ.map((x) => (
          <button key={x.k} type="button" role="tab" aria-selected={k === x.k} onClick={() => { setK(x.k); if (memo) { memo.k = x.k; memo.y = 0 } }}
            className={`relative min-h-10 shrink-0 rounded-full px-3.5 py-2 text-[0.86rem] whitespace-nowrap transition-colors duration-300 ${k === x.k ? (x.k === 'safe' ? 'text-on-alert' : 'text-on-accent') : x.k === 'safe' ? 'text-alert' : 'text-muted hover:text-ink'}`}>
            {k === x.k && <motion.span layoutId={compact ? 'faq-tab-mini' : 'faq-tab'} className={`absolute inset-0 rounded-full ${x.k === 'safe' ? 'bg-alert' : 'bg-accent'}`} transition={LIQUID} />}
            <span className="relative">{x.t}</span>
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.ul key={k} ref={(el) => { if (el && memo && el.scrollTop === 0) el.scrollTop = memo.y }} onScroll={memo ? (e) => { memo.y = e.currentTarget.scrollTop } : undefined} className={compact ? 'cb-qs thin-scrollbar' : 'mt-2 flex flex-wrap gap-1.5 sm:gap-2'} initial="h" animate="s" exit="h" variants={{ h: {}, s: { transition: { staggerChildren: 0.035 } } }}>
          {g.items.map((f) => (
            <motion.li key={f.q} variants={{ h: { opacity: 0, y: 6 }, s: { opacity: 1, y: 0 } }}>
              <button type="button" onClick={() => onAsk(f)}
                className={compact ? undefined : 'rounded-2xl border border-line bg-surface px-3 py-2 text-start text-[0.9rem] leading-snug transition-colors duration-300 hover:border-accent'} data-read={read?.has(f.q) || undefined}>{f.q}</button>
            </motion.li>
          ))}
        </motion.ul>
      </AnimatePresence>
    </div>
  )
}
