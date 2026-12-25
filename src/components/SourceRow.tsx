import type { Source } from '../data/sources'

/** One source on one line of a reference list: what it is, who published it, and a way out to it. */
export function SourceRow({ s, kind }: { s: Source; kind?: string }) {
  return (
    <a href={s.url} target="_blank" rel="noopener noreferrer" data-cursor="read ↗" className="src-row group">
      <span className="min-w-0 flex-1">
        <span className="block leading-snug font-semibold text-ink">{s.title}</span>
        <span className="mt-0.5 block text-[0.86rem] text-muted">{kind && <><span>{kind}</span><span aria-hidden="true"> · </span></>}<span>{s.org}</span></span>
      </span>
      <span aria-hidden="true" className="text-exit-ink transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">↗</span>
    </a>
  )
}
