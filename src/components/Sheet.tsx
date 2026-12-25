import { useEffect, useRef, useState, type ReactNode } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { X } from 'lucide-react'
import { EXHALE, FLOAT } from '../utils/motion'
import { buzz } from '../native'
import { pauseScroll } from './SmoothScroll'

/** Opens a native <dialog> with an entrance, and plays an exit before it really closes,
    whether closed by the X, a tap outside, Escape or the Android back button (which sends a cancel event). */
export function useAnimatedDialog(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDialogElement>(null)
  const [mounted, setMounted] = useState(false)
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open) {
      setLeaving(false); setMounted(true)
      if (!d.open) d.showModal()
      d.dataset.state = 'open'
      pauseScroll(true)
      document.documentElement.classList.add('locked')
    } else if (d.open) {
      setLeaving(true)
      d.dataset.state = 'closing'
    }
  }, [open])

  /** Called by the panel when its exit animation has finished. */
  const finish = () => {
    if (open) return
    const d = ref.current
    if (d?.open) d.close()
    setMounted(false); setLeaving(false)
    pauseScroll(false)
    if (!document.querySelector('dialog[open]')) document.documentElement.classList.remove('locked')
  }

  const dialogProps = {
    ref,
    // Escape and the Android back button: animate out instead of vanishing.
    onCancel: (e: React.SyntheticEvent) => { e.preventDefault(); onClose() },
    onClick: (e: React.MouseEvent) => { if (e.target === ref.current) onClose() },
  }
  return { dialogProps, mounted, leaving, finish }
}

/** A bottom sheet on phones, a centred panel on wider screens. */
export function Sheet({ open, onClose, label, title, id, children, tone = 'zone', wide, bare, scene }: {
  open: boolean; onClose: () => void; label: ReactNode; title: ReactNode; id: string; children: ReactNode; tone?: 'zone' | 'night'; wide?: boolean
  /** No visible scrollbar (content still scrolls if a small screen needs it). */
  bare?: boolean
  /** A picture that fills the whole sheet, behind everything. */
  scene?: ReactNode
}) {
  const reduce = useReducedMotion()
  const { dialogProps, mounted, leaving, finish } = useAnimatedDialog(open, onClose)
  const night = tone === 'night'
  const past = useRef(false)
  return (
    <dialog {...dialogProps} aria-labelledby={`${id}-title`}
      className={`sheet m-0 mt-auto max-h-none w-full max-w-none overflow-hidden bg-transparent p-0 text-ink sm:m-auto ${wide ? 'sm:w-[min(46rem,94vw)]' : 'sm:w-[min(34rem,92vw)]'}`}>
      {mounted && (
        <motion.div
          initial={{ opacity: 0, y: reduce ? 0 : 110, scale: reduce ? 1 : 0.95 }}
          animate={leaving ? { opacity: 0, y: reduce ? 0 : 60, scale: reduce ? 1 : 0.98 } : { opacity: 1, y: 0, scale: 1 }}
          transition={leaving ? { duration: 0.32, ease: [0.4, 0, 1, 1] } : { ...FLOAT, opacity: { duration: 0.3 } }}
          onAnimationComplete={() => { if (leaving) finish() }}
          drag={reduce || leaving ? false : 'y'} dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 0.6 }}
          onDragStart={() => { past.current = false }} onDrag={(_, i) => { if (i.offset.y > 120 !== past.current) { past.current = !past.current; if (past.current) buzz('snap') } }}
          onDragEnd={(_, i) => { if (i.offset.y > 120 || i.velocity.y > 600) onClose() }}
          data-lenis-prevent
          className={`relative isolate flex max-h-[92dvh] flex-col overflow-hidden rounded-t-[1.75rem] border border-line sm:max-h-[88dvh] sm:rounded-[1.75rem] ${night ? 'bg-[#0f1514] text-[#ece6d2]' : 'zone bg-zone'}`}
          style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
          {scene}
          <div className="flex cursor-grab touch-none justify-center pt-2.5 pb-1 sm:hidden" aria-hidden="true">
            <span className={`h-1.5 w-11 rounded-full ${night ? 'bg-white/25' : 'bg-ink/20'}`} />
          </div>
          <div className="flex items-center justify-between gap-3 px-5 pt-2 pb-1 sm:px-7 sm:pt-5">
            <p className={`label ${night ? '!text-[#ece6d2]/60' : ''}`}>{label}</p>
            <button onClick={onClose} className={`tap -mr-2 inline-flex items-center justify-center rounded-full ${night ? 'text-[#ece6d2]/70 hover:text-[#ece6d2]' : 'text-muted hover:text-ink'}`} aria-label="Close">
              <motion.span whileHover={{ rotate: 90 }} transition={{ duration: 0.4, ease: EXHALE }} className="inline-flex"><X size={22} /></motion.span>
            </button>
          </div>
          <motion.h2 id={`${id}-title`} initial={{ opacity: 0, y: reduce ? 0 : 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12, duration: 0.6, ease: EXHALE }}
            className="px-5 text-[1.9rem] sm:px-7 sm:text-[2.2rem]">{title}</motion.h2>
          <motion.div initial={{ opacity: 0, y: reduce ? 0 : 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.7, ease: EXHALE }}
            className={`overflow-y-auto overscroll-contain px-5 pt-3 pb-6 sm:px-7 sm:pb-8 ${bare ? 'no-scrollbar' : 'thin-scrollbar'}`} onPointerDown={(e) => e.stopPropagation()}>
            {children}
          </motion.div>
        </motion.div>
      )}
    </dialog>
  )
}
