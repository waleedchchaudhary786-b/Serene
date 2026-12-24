import { Ico } from './Ico'
import { SOURCES } from '../data/sources'

/** A small, quiet link to where a claim comes from. */
export function SourceTag({ ids, tone = 'muted', className = '' }: { ids: string[]; tone?: 'muted' | 'inherit'; className?: string }) {
  return (
    <span className={`inline-flex flex-wrap gap-1.5 align-middle ${className}`}>
      {ids.map((id) => {
        const s = SOURCES[id]
        if (!s) return null
        return (
          <a key={id} href={s.url} target="_blank" rel="noopener noreferrer" title={`${s.org}: ${s.title}`} onClick={(e) => e.stopPropagation()}
            className={`relative inline-flex items-center gap-1 rounded-full border px-2 py-0.5 after:absolute after:-inset-x-1 after:-inset-y-2.5 after:content-[''] font-mono text-[0.66rem] tracking-wide no-underline transition-colors duration-300 ${tone === 'muted' ? 'border-line text-muted hover:border-accent hover:text-accent' : 'border-current/30 opacity-80 hover:opacity-100'}`}>
            <Ico n="book" size="1.05em" />{s.org.split(/[,(·]/)[0].trim()}
          </a>
        )
      })}
    </span>
  )
}
