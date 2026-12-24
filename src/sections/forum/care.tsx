import { Ico } from '../../components/Ico'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence } from 'motion/react'
import { motion } from '../../utils/loop'
import { EyeOff, Lock, LifeBuoy, PenLine } from 'lucide-react'
import { SourceTag } from '../../components/SourceTag'
import { useHelp } from '../../components/HelpContext'
import { EXHALE } from '../../utils/motion'
import { isLive } from '../../services/forum'

/* Gentle guidance for posting safely, from #chatsafe. One tip at a time, changing as you type. */
const TIPS = [
  'Share your experience, not details of any harm. Others reading may be struggling too.',
  'If you’re replying, say what you heard before giving advice.',
  'Point people to help: a helpline, a doctor, a trusted person.',
  'Don’t share your full name, school, address or phone number.',
  'It’s okay to step away. Look after yourself first.',
]
export function ChatSafeTips({ typing }: { typing: number }) {
  const [i, setI] = useState(0)
  useEffect(() => { if (typing > 0 && typing % 120 === 0) setI((x) => (x + 1) % TIPS.length) }, [typing])
  return (
    <div className="mt-3 flex items-start gap-2 rounded-2xl bg-accent/8 p-3 text-[0.88rem]">
      <motion.span aria-hidden="true" animate={{ rotate: [0, 12, -8, 0] }} transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 8 }} className="mt-0.5"><Ico n="idea" size={16} className="text-accent" /></motion.span>
      <AnimatePresence mode="wait">
        <motion.p key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.45, ease: EXHALE }} className="flex-1">
          {TIPS[i]} <button type="button" onClick={() => setI((x) => (x + 1) % TIPS.length)} className="text-muted underline underline-offset-2">next tip</button> <SourceTag ids={['chatsafe']} />
        </motion.p>
      </AnimatePresence>
    </div>
  )
}

export function CWToggle({ on, auto, set }: { on: boolean; auto: boolean; set: (v: boolean) => void }) {
  return (
    <label className="mt-3 flex cursor-pointer items-center gap-3 text-[0.9rem]">
      <span className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-300 ${on ? 'bg-accent' : 'bg-line'}`}>
        <motion.span className="absolute top-0.5 size-5 rounded-full bg-surface shadow" animate={{ left: on ? 22 : 2 }} transition={{ type: 'spring', stiffness: 500, damping: 30 }} />
      </span>
      <input type="checkbox" className="sr-only" checked={on} onChange={(e) => set(e.target.checked)} />
      <span><EyeOff size={14} className="mr-1 inline" />Add a content warning{auto && <span className="text-muted"> · suggested, as it mentions something heavy</span>}</span>
    </label>
  )
}

/** When a post sounds like a crisis: we don't block, we turn towards the person. */
export function CrisisRoute({ onPrivate, onEdit, sending }: { onPrivate: () => void; onEdit: () => void; sending: boolean }) {
  const help = useHelp()
  return (
    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.6, ease: EXHALE }} className="overflow-hidden">
      <div className="mt-4 rounded-[1.5rem] bg-[#0f1514] p-5 text-[#ece6d2]">
        <motion.span aria-hidden="true" className="mb-3 block size-10 rounded-full bg-[radial-gradient(circle,#e8955a,transparent_70%)]" animate={{ scale: [0.85, 1.15, 0.85] }} transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }} />
        <p className="serif text-[1.4rem]">It sounds like you’re carrying something really painful.</p>
        <p className="mt-2 text-[0.95rem] opacity-85">Thank you for putting it into words. A real person can help more than a forum right now, and you don’t have to wait.</p>
        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          <button type="button" onClick={help.open} className="btn bg-[#e8955a] text-[#1d2320]"><LifeBuoy size={16} />Talk to someone now</button>
          <Link to="/safe" className="btn border border-white/25 text-[#ece6d2] no-underline">I’m not safe</Link>
          <button type="button" onClick={onEdit} className="btn border border-white/25 text-[#ece6d2]"><PenLine size={16} />Change my words</button>
        </div>
        <button type="button" onClick={onPrivate} disabled={sending} className="mt-4 inline-flex items-start gap-2 text-start text-[0.9rem] underline-offset-4 opacity-90 hover:underline disabled:opacity-50">
          <Lock size={15} className="mt-0.5 shrink-0" />
          <span>{isLive() ? 'Post it privately instead. Only you and our moderators will see it, and a moderator may reply with support.' : 'Keep it privately on this device. Nobody else will see it.'}</span>
        </button>
      </div>
    </motion.div>
  )
}

/** Readers choose whether to open a post that mentions something heavy. */
export function CWBody({ cw, children }: { cw?: boolean; children: React.ReactNode }) {
  const [open, setOpen] = useState(!cw)
  return (
    <div className="relative">
      <motion.div animate={{ filter: open ? 'blur(0px)' : 'blur(7px)', opacity: open ? 1 : 0.55 }} transition={{ duration: 0.6, ease: EXHALE }} aria-hidden={!open} className={open ? '' : 'pointer-events-none select-none'}>{children}</motion.div>
      <AnimatePresence>
        {!open && (
          <motion.button type="button" onClick={(e) => { e.stopPropagation(); setOpen(true) }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.95 }}
            className="absolute inset-0 grid place-items-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-[0.85rem] shadow"><EyeOff size={14} />Content warning · tap to read</span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  )
}

export function StatusBadge({ status }: { status?: string }) {
  if (!status || status === 'published') return null
  const t = status === 'pending' ? 'Waiting for a moderator · only you can see this' : status === 'held' ? 'Private · only you and moderators can see this' : 'Removed'
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-glow/20 px-2.5 py-1 font-mono text-[0.68rem] text-glow-ink">
      <motion.span className="size-1.5 rounded-full bg-glow" animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 2, repeat: Infinity }} />{t}
    </span>
  )
}
