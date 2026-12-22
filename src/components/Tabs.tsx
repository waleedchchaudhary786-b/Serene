import { LIQUID } from '../utils/motion'
import { useEffect, useRef } from 'react'
import { motion } from 'motion/react'

/** Pill tabs with a gliding highlight. Scrolls sideways on narrow screens and keeps the chosen tab in view. */
export function Tabs<T extends string>({ id, tabs, value, onChange }: { id: string; tabs: { key: T; label: string; hint?: string }[]; value: T; onChange: (k: T) => void }) {
  const strip = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const s = strip.current, b = s?.querySelector<HTMLElement>('[aria-selected="true"]')
    if (!s || !b) return
    const left = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2
    s.scrollTo({ left: Math.max(0, left), behavior: 'smooth' })
  }, [value])
  return (
    <div ref={strip} role="tablist" aria-label={id} className="-mx-5 flex gap-1 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
      <div className="relative flex gap-1 rounded-full border border-line bg-surface/95 p-1 backdrop-blur-md">
        {tabs.map((t) => (
          <button key={t.key} role="tab" aria-selected={value === t.key} onClick={() => onChange(t.key)}
            className={`relative tap whitespace-nowrap rounded-full px-4 text-[0.92rem] font-semibold transition-colors duration-500 sm:px-5 ${value === t.key ? 'text-on-accent' : 'text-ink/70 hover:text-ink'}`}>
            {value === t.key && <motion.span layoutId={`tab-${id}`} className="absolute inset-0" transition={LIQUID}><span className="drop block h-full w-full rounded-full bg-accent" /></motion.span>}
            <span className="relative">{t.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
