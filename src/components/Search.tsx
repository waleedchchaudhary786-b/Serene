import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Search as Icon, X } from 'lucide-react'
import { EXHALE } from '../utils/motion'
import { pauseScroll } from './SmoothScroll'
import { FindResults } from './find/Results'

/** The search window. Beside the page on a laptop, the whole screen on a phone, with the list always clear of the keyboard. */
export function SearchPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const from = document.activeElement as HTMLElement | null
    setQ(''); pauseScroll(true)
    const f = setTimeout(() => input.current?.focus(), 50)
    // phones: the keyboard covers part of the screen, so the list ends above it
    const vv = window.visualViewport
    const fit = () => panel.current?.style.setProperty('--kb', `${Math.max(0, Math.round(innerHeight - (vv?.height ?? innerHeight) - (vv?.offsetTop ?? 0)))}px`)
    fit(); vv?.addEventListener('resize', fit); vv?.addEventListener('scroll', fit)
    return () => { clearTimeout(f); vv?.removeEventListener('resize', fit); vv?.removeEventListener('scroll', fit); pauseScroll(false); if (from?.isConnected) from.focus({ preventScroll: true }) }
  }, [open])
  const keys = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { onClose(); return }
    if (e.key !== 'Tab') return
    // Tab stays inside the window while it is open
    const all = [...(panel.current?.querySelectorAll<HTMLElement>('input, a[href], button:not([tabindex="-1"])') ?? [])].filter((x) => x.offsetParent)
    const edge = e.shiftKey ? all[0] : all[all.length - 1]
    if (document.activeElement === edge) { e.preventDefault(); (e.shiftKey ? all[all.length - 1] : all[0])?.focus() }
  }
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fd-wrap" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-[#070a09]/45 backdrop-blur-sm" onClick={onClose} />
          <motion.div ref={panel} role="dialog" aria-modal="true" aria-label="Search" data-lenis-prevent onKeyDown={keys} initial={{ y: -20, scale: 0.97, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} exit={{ y: -10, opacity: 0 }}
            transition={{ duration: 0.4, ease: EXHALE }} className="fd-panel">
            <div className="fd-bar">
              <Icon size={19} className="shrink-0 text-accent" aria-hidden="true" />
              <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Type a feeling, a question or a city" aria-label="Search" dir="auto" type="text" inputMode="search" enterKeyHint="go" autoComplete="off" autoCorrect="off" spellCheck={false} className="fd-in" />
              {q && <button type="button" onClick={() => { setQ(''); input.current?.focus() }} className="fd-text">Clear</button>}
              <button type="button" onClick={onClose} aria-label="Close search" className="fd-x tap"><X size={19} aria-hidden="true" /></button>
            </div>
            <div className="fd-scroll">
              <FindResults q={q} setQ={setQ} input={input} onDone={onClose} />
            </div>
            <p className="fd-keys" aria-hidden="true"><span><kbd>↑</kbd><kbd>↓</kbd> <span>move</span></span><span><kbd>↵</kbd> <span>open</span></span><span><kbd>esc</kbd> <span>close</span></span></p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
