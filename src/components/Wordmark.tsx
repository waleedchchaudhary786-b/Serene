import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'

/* The Serene mark: a sun rising inside an arch, a quiet doorway, over still water that holds its reflection.
   On arrival the sun rises into the arch and its reflection settles; on hover it lifts a little and three soft rays appear. */
export function Mark({ className = 'h-8 w-8', animate = true }: { className?: string; animate?: boolean }) {
  const reduce = useReducedMotion()
  const go = animate && !reduce
  const ease = [0.22, 1, 0.36, 1] as const
  return (
    <svg viewBox="0 0 32 32" className={`${className} shrink-0 overflow-visible`} aria-hidden="true">
      <defs>
        <clipPath id="mark-sky"><path d="M6.2 21 V13.2 a9.8 9.8 0 0 1 19.6 0 V21 Z" /></clipPath>
      </defs>
      {/* soft rays, shown on hover */}
      <g className="opacity-0 transition-opacity duration-700 group-hover:opacity-100" stroke="var(--disc)" strokeWidth="1.3" strokeLinecap="round">
        <path d="M16 6.2v-1.6M11.2 8l-1-1.2M20.8 8l1-1.2" />
      </g>
      {/* the arch */}
      <motion.path d="M6.2 21 V13.2 a9.8 9.8 0 0 1 19.6 0 V21" fill="none" stroke="var(--mark, var(--accent))" strokeWidth="1.7" strokeLinecap="round"
        initial={go ? { pathLength: 0 } : false} animate={{ pathLength: 1 }} transition={{ duration: 1.4, ease }} />
      {/* the sun, rising inside it */}
      <g clipPath="url(#mark-sky)">
        <motion.circle cx="16" r="5.6" fill="var(--disc)" className="transition-transform duration-700 ease-[var(--ease-exhale)] group-hover:-translate-y-[1.5px]"
          initial={go ? { cy: 26 } : false} animate={{ cy: 18.6 }} transition={{ duration: 1.6, delay: 0.3, ease }} />
      </g>
      {/* the horizon, then the water with the sun's reflection */}
      <path d="M3.2 21h25.6" stroke="var(--mark, var(--accent))" strokeWidth="1.7" strokeLinecap="round" />
      <motion.g initial={go ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 1.1 }}>
        <path d="M12.6 24.4h6.8" stroke="var(--disc)" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M14.3 27.4h3.4" stroke="var(--disc)" strokeWidth="1.3" strokeLinecap="round" opacity=".65" />
        <path d="M7 24.4h3.2M21.8 24.4H25" stroke="var(--mark, var(--accent))" strokeWidth="1.2" strokeLinecap="round" opacity=".5" />
        <path d="M9.8 27.4h2M20.2 27.4h2" stroke="var(--mark, var(--accent))" strokeWidth="1.1" strokeLinecap="round" opacity=".35" />
      </motion.g>
    </svg>
  )
}

/** Latin + Nastaliq wordmark beside the mark. */
export function Wordmark({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="group tap inline-flex items-center gap-2.5 no-underline" aria-label="Serene home">
      <Mark />
      <span className="flex flex-col leading-none">
        <span className="serif text-[1.45rem] leading-none text-ink" style={{ fontVariationSettings: "'SOFT' 100, 'opsz' 48", fontWeight: 460 }}>
          Seren<span className="ital">e</span>
        </span>
      </span>
      {!compact && (
        <span lang="ur" dir="rtl" className="hidden translate-y-[3px] font-urdu text-[0.95rem] leading-none text-muted sm:inline">پُرسکون</span>
      )}
    </Link>
  )
}
