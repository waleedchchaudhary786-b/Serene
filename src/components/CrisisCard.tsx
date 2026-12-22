import { motion } from 'motion/react'
import { Phone, ExternalLink } from 'lucide-react'
import { HELPLINES } from '../data/helplines'
import { EXHALE } from '../utils/motion'

/** Warm, non-judgmental support card shown when crisis language appears. */
export function CrisisCard({ compact = false }: { compact?: boolean }) {
  const lines = HELPLINES.filter((h) => ['pk-1122', 'pk-1123', 'pk-rozan', 'pk-taskeen'].includes(h.id))
  return (
    <motion.div role="alert" initial={{ opacity: 0, y: 12, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.7, ease: EXHALE }}
      className="rounded-[1.5rem] border border-alert/40 bg-surface p-5 shadow-[0_20px_60px_-30px_rgba(176,74,46,0.5)]">
      <p className="serif text-[1.5rem] leading-tight">Thank you for telling me. <span className="ital text-alert">You matter.</span></p>
      {!compact && <p className="mt-2 text-[0.95rem] text-muted">What you are feeling sounds really heavy, and you deserve to talk to a real person about it right now. If you might act on these thoughts, please call emergency services.</p>}
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {lines.map((h) => (
          <a key={h.id} href={h.tel ? `tel:${h.tel}` : h.url} {...(h.url ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            className={`flex min-h-[56px] items-center gap-3.5 rounded-2xl px-4 py-3 no-underline ${h.kind === 'emergency' ? 'bg-alert text-on-alert' : 'bg-exit text-on-exit'}`}>
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white/15">{h.tel ? <Phone size={15} aria-hidden /> : <ExternalLink size={15} aria-hidden />}</span>
            <span className="flex min-w-0 flex-col gap-0.5 leading-snug">
              <span className="text-[1rem] font-semibold tracking-[0.01em]">{h.phone ?? 'findahelpline.com'}</span>
              <span className="text-[0.82rem] opacity-95">{h.name}</span>
              <span className="text-[0.78rem] opacity-75">{h.hours}</span>
            </span>
          </a>
        ))}
      </div>
      <p className="mt-3 text-[0.82rem] text-muted">If it is late at night, call 1122 or go to the nearest emergency department. You don’t have to explain everything. “I’m not safe right now” is enough. Outside Pakistan, <a href="https://findahelpline.com" target="_blank" rel="noopener noreferrer" className="font-semibold">find a line in your country</a>.</p>
    </motion.div>
  )
}
