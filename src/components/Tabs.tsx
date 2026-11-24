import { motion } from 'motion/react'
import { EXHALE } from '../utils/motion'

/** Pill tabs with a gliding highlight. Scrolls sideways on narrow screens. */
export function Tabs<T extends string>({ id, tabs, value, onChange }: { id: string; tabs: { key: T; label: string; hint?: string }[]; value: T; onChange: (k: T) => void }) {
  return (
    <div role="tablist" aria-label={id} className="-mx-5 flex gap-1 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
      <div className="flex gap-1 rounded-full border border-line bg-surface/70 p-1 backdrop-blur">
        {tabs.map((t) => (
          <button key={t.key} role="tab" aria-selected={value === t.key} onClick={() => onChange(t.key)}
            className={`relative tap whitespace-nowrap rounded-full px-4 text-[0.92rem] font-semibold transition-colors duration-500 sm:px-5 ${value === t.key ? 'text-on-accent' : 'text-ink/70 hover:text-ink'}`}>
            {value === t.key && <motion.span layoutId={`tab-${id}`} className="absolute inset-0 rounded-full bg-accent" transition={{ duration: 0.6, ease: EXHALE }} />}
            <span className="relative">{t.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
