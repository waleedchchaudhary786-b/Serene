import { ArrowDown } from 'lucide-react'
import { buzz } from '../native'
import { scrollToY } from './SmoothScroll'

/** What a long page holds, at the top of it, so nothing further down is missed. One tap goes straight there. */
export function Jump({ items, className = '' }: { items: [string, string][]; className?: string }) {
  const go = (id: string) => {
    const el = document.getElementById(id); if (!el) return
    buzz('snap'); scrollToY(el.getBoundingClientRect().top + window.scrollY - 118)
    // the way there may wake sections that were resting, so look again once it has arrived, and tell screen readers where they are
    setTimeout(() => { const off = el.getBoundingClientRect().top - 118; if (Math.abs(off) > 24) scrollToY(window.scrollY + off); el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true }) }, 900)
  }
  return (
    <nav aria-label="On this page" className={`mx-auto max-w-[84rem] px-5 ${className}`}>
      <p className="label mb-2.5">on this page</p>
      <ul className="jump-row">
        {items.map(([id, t]) => <li key={id}><button type="button" onClick={() => go(id)} className="tap inline-flex items-center gap-2 rounded-full border border-line bg-surface/80 px-4 text-[0.97rem] whitespace-nowrap transition-colors duration-300 hover:border-accent hover:text-accent"><span>{t}</span><ArrowDown size={14} aria-hidden="true" className="opacity-55" /></button></li>)}
      </ul>
    </nav>
  )
}
