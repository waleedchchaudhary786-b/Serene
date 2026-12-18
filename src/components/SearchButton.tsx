import { useEffect } from 'react'
import { Search as Icon } from 'lucide-react'

/* The always-visible parts of search. The palette and its index are loaded on first use (see App.tsx). */
export function SearchButton({ onOpen }: { onOpen: () => void }) {
  return (
    <button type="button" onClick={onOpen} aria-label="Search the site (Ctrl+K)" title="Search (Ctrl+K)"
      className="tap inline-flex items-center justify-center rounded-full border border-line text-ink hover:border-accent hover:text-accent"><Icon size={17} /></button>
  )
}

export function useSearchShortcut(open: () => void) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement)?.closest?.('input, textarea, [contenteditable]')
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) { e.preventDefault(); open() }
    }
    addEventListener('keydown', k); return () => removeEventListener('keydown', k)
  }, [open])
}
