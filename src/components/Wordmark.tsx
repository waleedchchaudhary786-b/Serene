import { Link } from 'react-router-dom'

/** Latin + Nastaliq wordmark. The small disc above the 'oo' is the horizon sun. */
export function Wordmark({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="group tap inline-flex items-center gap-2.5 no-underline" aria-label="Sukoon home">
      <svg viewBox="0 0 28 28" className="h-7 w-7 shrink-0" aria-hidden="true">
        <circle cx="14" cy="13" r="6.2" className="fill-[var(--disc)] transition-transform duration-700 ease-[var(--ease-exhale)] group-hover:-translate-y-0.5" />
        <path d="M3 18.5h22" stroke="var(--accent)" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M7 22h14M10.5 25h7" stroke="var(--accent)" strokeWidth="1.2" strokeLinecap="round" opacity=".55" />
      </svg>
      <span className="serif text-[1.45rem] leading-none text-ink" style={{ fontVariationSettings: "'SOFT' 100, 'opsz' 48", fontWeight: 460 }}>
        Sukoon
      </span>
      {!compact && (
        <span lang="ur" dir="rtl" className="hidden min-[420px]:inline font-urdu text-[0.95rem] leading-none text-muted translate-y-[3px]">سکون</span>
      )}
    </Link>
  )
}
