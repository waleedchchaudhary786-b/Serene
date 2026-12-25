import { useEffect } from 'react'
import { Search as Icon } from 'lucide-react'

/* The always-visible parts of search. The window and its index are loaded on first use (see App.tsx). */
export function SearchButton({ onOpen }: { onOpen: () => void }) {
  return (
    <button type="button" onClick={onOpen} aria-label="Search the site (Ctrl+K)" title="Search (Ctrl+K)" aria-haspopup="dialog" className="nv-find tap">
      <Icon size={17} aria-hidden="true" /><span className="nv-find-w">Search</span>
    </button>
  )
}

/** Ctrl/Cmd+K or "/" opens search from anywhere. */
export function useSearchShortcut(open: () => void) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement)?.closest?.('input, textarea, [contenteditable]')
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) { e.preventDefault(); open() }
    }
    addEventListener('keydown', k); return () => removeEventListener('keydown', k)
  }, [open])
}
