import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Copy, Check, X } from 'lucide-react'
import { EXHALE } from '../utils/motion'
import { HELPLINES } from '../data/helplines'
import { SERVICES } from '../data/services'

const shown = (tel: string) => HELPLINES.find((h) => h.tel === tel)?.phone ?? SERVICES.find((s) => s.tel === tel)?.phone ?? tel

/* Preview build only. The preview runs inside a sandboxed frame that many phones will not let hand a number to the
   dialler, so a call button could seem dead there. Every call still tries to dial as normal; alongside it, a small
   note shows the number with a Copy button. The published site never shows this. */
export function PreviewCallNote() {
  const [num, setNum] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    const on = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a[href^="tel:"]') as HTMLAnchorElement | null
      if (!a) return
      setNum(decodeURIComponent(a.getAttribute('href')!.slice(4))); setCopied(false)
    }
    document.addEventListener('click', on, true)
    return () => document.removeEventListener('click', on, true)
  }, [])
  useEffect(() => { if (!num) return; const t = setTimeout(() => setNum(null), 9000); return () => clearTimeout(t) }, [num])
  const copy = async () => { try { await navigator.clipboard.writeText(num!); setCopied(true) } catch { setCopied(false) } }
  return (
    <AnimatePresence>
      {num && (
        <motion.div key={num} role="status" initial={{ opacity: 0, transform: 'translateY(16px)' }} animate={{ opacity: 1, transform: 'translateY(0px)' }}
          exit={{ opacity: 0, transform: 'translateY(10px)' }} transition={{ duration: 0.4, ease: EXHALE }}
          className="fixed inset-x-3 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-[90] mx-auto max-w-md rounded-2xl border border-line bg-bg p-4 shadow-[0_18px_50px_-20px_rgba(0,0,0,0.45)] sm:bottom-6">
          <div className="flex items-start gap-3">
            <p className="flex-1 text-[0.92rem] text-muted">If your phone didn’t open the dialler, this preview can’t start calls. The published site calls straight away.</p>
            <button type="button" onClick={() => setNum(null)} aria-label="Close" className="tap -m-2 grid size-10 shrink-0 place-items-center rounded-full text-muted hover:text-ink"><X size={16} /></button>
          </div>
          <div className="mt-3 flex items-center justify-between gap-3">
            <span className="serif text-[1.8rem] leading-none" data-no-tr style={{ fontVariantNumeric: 'tabular-nums' }}>{shown(num)}</span>
            <button type="button" onClick={copy} className="btn btn-accent h-11 px-4">{copied ? <Check size={16} /> : <Copy size={16} />}{copied ? 'Copied' : 'Copy number'}</button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
