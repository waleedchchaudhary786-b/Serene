import { motion } from 'motion/react'
import { LIQUID } from '../utils/motion'

/** An on and off switch, used across Your space. */
export function Toggle({ on, onChange, label, disabled }: { on: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled} onClick={() => onChange(!on)}
      className={`tap relative inline-flex h-8 w-14 shrink-0 items-center rounded-full border transition-colors duration-500 disabled:opacity-45 ${on ? 'border-transparent bg-accent' : 'border-line bg-surface'}`}>
      <motion.span layout transition={LIQUID} className={`absolute size-6 ${on ? 'right-1' : 'left-1'}`}>
        <span key={String(on)} className={`drop block size-6 rounded-full shadow ${on ? 'bg-on-accent' : 'bg-ink/40'}`} />
      </motion.span>
    </button>
  )
}

/** One setting: an icon, a title with a short note, and its control on the right. */
export function Row({ icon, title, note, children }: { icon: React.ReactNode; title: string; note?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b hairline py-4 last:border-0">
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-surface text-accent" aria-hidden="true">{icon}</span>
      <div className="min-w-0 flex-1 basis-[11rem]">
        <p className="font-semibold text-ink">{title}</p>
        {note && <p className="text-[0.86rem] text-muted">{note}</p>}
      </div>
      <div className="ml-auto">{children}</div>
    </div>
  )
}
