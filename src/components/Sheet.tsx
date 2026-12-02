import { useEffect, useRef, type ReactNode } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { X } from 'lucide-react'
import { EXHALE } from '../utils/motion'
import { pauseScroll } from './SmoothScroll'

/** A bottom sheet on phones, a centred panel on wider screens. Native <dialog>: focus trap, Esc and the Android back button for free. */
export function Sheet({ open, onClose, label, title, id, children, tone = 'zone', wide }: {
  open: boolean; onClose: () => void; label: string; title: ReactNode; id: string; children: ReactNode; tone?: 'zone' | 'night'; wide?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const reduce = useReducedMotion()
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
    pauseScroll(open)
    document.documentElement.style.overflow = open ? 'hidden' : ''
  }, [open])

  const night = tone === 'night'
  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby={`${id}-title`}
      onClick={(e) => { if (e.target === ref.current) onClose() }}
      className={`m-0 mt-auto max-h-none w-full max-w-none bg-transparent p-0 text-ink backdrop:bg-black/40 sm:m-auto ${wide ? 'sm:w-[min(46rem,94vw)]' : 'sm:w-[min(34rem,92vw)]'}`}>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: reduce ? 0 : 60 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: EXHALE }}
          drag={reduce ? false : 'y'} dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 0.6 }}
          onDragEnd={(_, i) => { if (i.offset.y > 120 || i.velocity.y > 600) onClose() }}
          data-lenis-prevent
          className={`flex max-h-[92dvh] flex-col overflow-hidden rounded-t-[1.75rem] border border-line sm:max-h-[88dvh] sm:rounded-[1.75rem] ${night ? 'bg-[#0f1514] text-[#ece6d2]' : 'zone bg-zone'}`}
          style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
          <div className="flex cursor-grab touch-none justify-center pt-2.5 pb-1 sm:hidden" aria-hidden="true">
            <span className={`h-1.5 w-11 rounded-full ${night ? 'bg-white/25' : 'bg-ink/20'}`} />
          </div>
          <div className="flex items-center justify-between gap-3 px-5 pt-2 pb-1 sm:px-7 sm:pt-5">
            <p className={`label ${night ? '!text-[#ece6d2]/60' : ''}`}>{label}</p>
            <button onClick={onClose} className={`tap -mr-2 inline-flex items-center justify-center rounded-full ${night ? 'text-[#ece6d2]/70 hover:text-[#ece6d2]' : 'text-muted hover:text-ink'}`} aria-label="Close">
              <X size={22} />
            </button>
          </div>
          <h2 id={`${id}-title`} className="px-5 text-[1.9rem] sm:px-7 sm:text-[2.2rem]">{title}</h2>
          <div className="overflow-y-auto overscroll-contain px-5 pt-3 pb-6 sm:px-7 sm:pb-8" onPointerDown={(e) => e.stopPropagation()}>
            {children}
          </div>
        </motion.div>
      )}
    </dialog>
  )
}
