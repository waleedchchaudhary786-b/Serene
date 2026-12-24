import { Ico } from './Ico'
import { useReducedMotion, type Variants } from 'motion/react'
import { motion } from '../utils/loop'
import { X, Phone, ArrowRight, PenLine } from 'lucide-react'
import { Link } from 'react-router-dom'
import { EMERGENCY, TALK } from '../data/helplines'
import { HelplineCard } from './HelplineCard'
import { QuickExitButton } from './QuickExit'
import { EXHALE } from '../utils/motion'
import { useAnimatedDialog } from './Sheet'
import { SourceTag } from './SourceTag'
import { morphFrom } from './RouteCurtain'

/** "Need help now?" Native <dialog> gives focus trapping and Esc; it rises in, its parts arrive one after another,
    and it sinks away when closed. The emergency numbers arrive first, because they matter most. */
export function HelpSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const reduce = useReducedMotion()
  const { dialogProps, mounted, leaving, finish } = useAnimatedDialog(open, onClose)
  const item: Variants = {
    hidden: { opacity: 0, y: reduce ? 0 : 14 },
    show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EXHALE } },
  }

  return (
    <dialog {...dialogProps} aria-labelledby="help-title"
      className="m-0 h-[100dvh] max-h-none w-full max-w-none overflow-hidden bg-transparent p-0 text-ink sm:m-auto sm:h-auto sm:max-h-[88dvh] sm:w-[min(44rem,92vw)]">
      {mounted && (
        <motion.div
          initial={{ opacity: 0, y: reduce ? 0 : 40, scale: reduce ? 1 : 0.97 }}
          animate={leaving ? { opacity: 0, y: reduce ? 0 : 30, scale: reduce ? 1 : 0.97 } : { opacity: 1, y: 0, scale: 1 }}
          transition={leaving ? { duration: 0.3, ease: [0.4, 0, 1, 1] } : { duration: 0.55, ease: EXHALE }}
          onAnimationComplete={() => { if (leaving) finish() }}
          data-lenis-prevent className="zone thin-scrollbar flex h-full max-h-[100dvh] flex-col overflow-y-auto overscroll-contain sm:max-h-[88dvh] sm:rounded-[1.75rem] sm:border sm:border-line">
          <div className="sticky top-0 z-10 flex items-center justify-between gap-3 bg-zone/95 px-5 pt-[calc(1rem+env(safe-area-inset-top))] pb-3 backdrop-blur sm:px-8 sm:pt-4">
            <p className="label"><Ico n="help" lead />Help · right now</p>
            <button onClick={onClose} className="tap -mr-2 inline-flex items-center justify-center rounded-full text-muted hover:text-ink" aria-label="Close help">
              <motion.span whileHover={{ rotate: 90 }} transition={{ duration: 0.4, ease: EXHALE }} className="inline-flex"><X size={22} /></motion.span>
            </button>
          </div>

          <motion.div className="px-5 pb-[calc(2rem+env(safe-area-inset-bottom))] sm:px-8" initial="hidden" animate="show"
            variants={{ hidden: {}, show: { transition: { staggerChildren: 0.07, delayChildren: 0.1 } } }}>
            <motion.h2 variants={item} id="help-title" className="text-[2rem] sm:text-[2.4rem]">You reached out. <span className="ital text-accent">That matters.</span></motion.h2>
            <motion.p variants={item} className="mt-2 text-muted measure">
              If you might act on thoughts of ending your life, or you are in danger, call emergency services now.
              You do not need the right words. <q>I need help</q> is enough.
            </motion.p>

            <motion.div variants={item} className="mt-5 grid grid-cols-3 gap-2">
              {EMERGENCY.map((h, i) => (
                <motion.a key={h.id} href={`tel:${h.tel}`} whileTap={{ scale: 0.95 }}
                  initial={{ opacity: 0, scale: reduce ? 1 : 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.18 + i * 0.08, type: 'spring', stiffness: 320, damping: 22 }}
                  className="btn btn-alert h-auto flex-col gap-0 rounded-2xl py-3 no-underline">
                  <span className="flex items-center gap-1.5 font-mono text-[1.35rem] leading-tight">
                    <motion.span className="inline-flex" animate={reduce ? {} : { rotate: [0, -14, 12, -8, 0] }} transition={{ delay: 0.7 + i * 0.12, duration: 0.7, repeat: Infinity, repeatDelay: 4 }}>
                      <Phone size={15} aria-hidden="true" />
                    </motion.span>
                    {h.phone}
                  </span>
                  <span className="text-[0.78rem] font-medium opacity-90">{h.name.replace(' Ambulance', '')}</span>
                </motion.a>
              ))}
            </motion.div>

            <motion.div variants={item} className="mt-3 grid gap-2 sm:grid-cols-2">
              <Link to="/safe" onClick={(e) => { morphFrom(e.currentTarget, '#0f1514'); onClose() }} className="group relative flex items-center justify-between gap-3 overflow-hidden rounded-2xl bg-[#0f1514] px-4 py-3.5 text-[#ece6d2] no-underline">
                <motion.span aria-hidden="true" className="absolute -left-6 size-24 rounded-full bg-[radial-gradient(circle,#e8955a66,transparent_70%)]"
                  animate={reduce ? {} : { scale: [0.8, 1.25, 0.8], opacity: [0.6, 1, 0.6] }} transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }} />
                <span className="relative"><span className="flex items-center gap-1.5 font-semibold"><Ico n="help" size={17} />I’m not safe right now</span><span className="block text-[0.82rem] opacity-75">One calm page with everything you need</span></span>
                <ArrowRight size={18} className="relative transition-transform duration-500 group-hover:translate-x-1 rtl:rotate-180" />
              </Link>
              <Link to="/someone" onClick={onClose} className="group flex items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-4 py-3.5 no-underline">
                <span><span className="flex items-center gap-1.5 font-semibold"><Ico n="support" size={17} className="text-accent" />I’m worried about someone</span><span className="block text-[0.82rem] text-muted">Five steps you can take tonight</span></span>
                <ArrowRight size={18} className="transition-transform duration-500 group-hover:translate-x-1 rtl:rotate-180" />
              </Link>
            </motion.div>

            <motion.div variants={item} className="mt-2">
              <Link to="/helplines" state={{ who: 'write' }} onClick={onClose} className="group flex items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-4 py-3.5 no-underline">
                <span><span className="flex items-center gap-1.5 font-semibold"><PenLine size={16} className="text-accent" />Can’t talk out loud?</span><span className="block text-[0.82rem] text-muted">Write to a counsellor on WhatsApp or email instead</span></span>
                <ArrowRight size={18} className="transition-transform duration-500 group-hover:translate-x-1 rtl:rotate-180" />
              </Link>
            </motion.div>

            <motion.p variants={item} className="mt-6 flex items-center gap-2 text-[0.95rem] text-muted">
              <motion.span className="inline-flex" animate={reduce ? {} : { scale: [1, 1.35, 1] }} transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}>
                <Ico n="wind" size={18} className="text-glow-ink" />
              </motion.span>
              <span>While it rings, breathe out slowly, longer than you breathe in. <SourceTag ids={['slowBreath']} /></span>
            </motion.p>

            <motion.h3 variants={item} className="label mt-8 mb-3"><Ico n="call" lead />Talk to someone trained to listen</motion.h3>
            <motion.div variants={item} className="grid gap-3 sm:grid-cols-2">
              {TALK.map((h) => <HelplineCard key={h.id} h={h} dense />)}
            </motion.div>

            <motion.div variants={item} className="card mt-5 p-4 text-[0.92rem] text-muted">
              <strong className="text-ink">Late at night?</strong> Tele-Tabeeb 1123 says it is open day and night, free, across Pakistan. If you are in danger, call 1122 or 115, or go to the nearest hospital emergency department.
            </motion.div>

            <motion.div variants={item} className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t hairline pt-5">
              <Link to="/helplines" onClick={onClose} className="font-semibold text-exit-ink underline-offset-4 hover:underline">
                Full helpline directory →
              </Link>
              <QuickExitButton variant="compact" />
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </dialog>
  )
}
