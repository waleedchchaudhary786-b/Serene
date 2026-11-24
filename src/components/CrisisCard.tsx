import { motion } from 'motion/react'
import { Phone, ExternalLink } from 'lucide-react'
import { HELPLINES } from '../data/helplines'
import { EXHALE } from '../utils/motion'

/** Warm, non-judgmental support card shown when crisis language appears. */
export function CrisisCard({ compact = false }: { compact?: boolean }) {
  const lines = HELPLINES.filter((h) => ['pk-1122', 'pk-rozan', 'pk-taskeen', 'intl-fah'].includes(h.id))
  return (
    <motion.div role="alert" initial={{ opacity: 0, y: 12, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.7, ease: EXHALE }}
      className="rounded-[1.5rem] border border-alert/40 bg-surface p-5 shadow-[0_20px_60px_-30px_rgba(176,74,46,0.5)]">
      <p className="serif text-[1.5rem] leading-tight">Thank you for telling me. <span className="ital text-alert">You matter.</span></p>
      {!compact && <p className="mt-2 text-[0.95rem] text-muted">What you are feeling sounds really heavy, and you deserve to talk to a real person about it right now. If you might act on these thoughts, please call emergency services.</p>}
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {lines.map((h) => (
          <a key={h.id} href={h.tel ? `tel:${h.tel}` : h.url} {...(h.url ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            className={`flex min-h-[52px] items-center gap-3 rounded-2xl px-4 no-underline ${h.kind === 'emergency' ? 'bg-alert text-on-alert' : 'bg-exit text-on-exit'}`}>
            {h.tel ? <Phone size={16} aria-hidden /> : <ExternalLink size={16} aria-hidden />}
            <span className="flex flex-col leading-tight"><span className="text-[0.95rem] font-semibold">{h.phone ?? 'findahelpline.com'}</span><span className="text-[0.75rem] opacity-90">{h.name} · {h.hours}</span></span>
          </a>
        ))}
      </div>
      <p className="mt-3 text-[0.82rem] text-muted">If it is late at night, call 1122 or go to the nearest emergency department. You don’t have to explain everything. “I’m not safe right now” is enough.</p>
    </motion.div>
  )
}
