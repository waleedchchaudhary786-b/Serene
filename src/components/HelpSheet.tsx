import { useEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { X, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'
import { EMERGENCY, TALK } from '../data/helplines'
import { HelplineCard } from './HelplineCard'
import { Glyph } from './Glyph'
import { QuickExitButton } from './QuickExit'
import { EXHALE } from '../utils/motion'
import { pauseScroll } from './SmoothScroll'

/** "Need help now?" sheet. Native <dialog> gives focus trapping and Esc for free. */
export function HelpSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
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

  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby="help-title"
      onClick={(e) => { if (e.target === ref.current) onClose() }}
      className="m-0 h-[100dvh] max-h-none w-full max-w-none bg-transparent p-0 text-ink sm:m-auto sm:h-auto sm:max-h-[88dvh] sm:w-[min(44rem,92vw)]">
      {open && (
        <motion.div
          initial={{ opacity: 0, y: reduce ? 0 : 24 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EXHALE }}
          data-lenis-prevent className="zone flex h-full max-h-[100dvh] flex-col overflow-y-auto overscroll-contain sm:max-h-[88dvh] sm:rounded-[1.75rem] sm:border sm:border-line">
          <div className="sticky top-0 z-10 flex items-center justify-between gap-3 bg-zone/95 px-5 pt-4 pb-3 backdrop-blur sm:px-8">
            <p className="label">§ Help · right now</p>
            <button onClick={onClose} className="tap -mr-2 inline-flex items-center justify-center rounded-full text-muted hover:text-ink" aria-label="Close help">
              <X size={22} />
            </button>
          </div>

          <div className="px-5 pb-8 sm:px-8">
            <h2 id="help-title" className="text-[2rem] sm:text-[2.4rem]">You reached out. That matters.</h2>
            <p className="mt-2 text-muted measure">
              If you might act on thoughts of ending your life, or you are in danger, call emergency services now.
              You do not need the right words. <q>I need help</q> is enough.
            </p>

            <div className="mt-5 grid grid-cols-3 gap-2">
              {EMERGENCY.map((h) => (
                <a key={h.id} href={`tel:${h.tel}`} className="btn btn-alert h-auto flex-col gap-0 rounded-2xl py-3 no-underline">
                  <span className="flex items-center gap-1.5 font-mono text-[1.35rem] leading-tight"><Phone size={15} aria-hidden="true" />{h.phone}</span>
                  <span className="text-[0.78rem] font-medium opacity-90">{h.name.replace(' Ambulance', '')}</span>
                </a>
              ))}
            </div>

            <p className="mt-6 flex items-center gap-2 text-[0.95rem] text-muted">
              <Glyph name="pause" tone="glow" className="text-lg" />
              While it rings, breathe out slowly, longer than you breathe in.
            </p>

            <h3 className="label mt-8 mb-3">✦ Talk to someone trained to listen</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {TALK.map((h) => <HelplineCard key={h.id} h={h} dense />)}
            </div>

            <div className="card mt-5 p-4 text-[0.92rem] text-muted">
              <strong className="text-ink">Late at night?</strong> We could not confirm a mental health line in Pakistan that is
              open around the clock right now. After hours, call 1122 or 115, or go to the nearest hospital emergency department.
              Find A Helpline also lists text and chat services that may be open.
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t hairline pt-5">
              <Link to="/helplines" onClick={onClose} className="font-semibold text-exit-ink underline-offset-4 hover:underline">
                Full helpline directory →
              </Link>
              <QuickExitButton variant="compact" />
            </div>
          </div>
        </motion.div>
      )}
    </dialog>
  )
}
