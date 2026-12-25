import { Ico } from '../../components/Ico'
import { useEffect, useState, type ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import type { TargetAndTransition, Transition } from 'motion/react'
import { MoreHorizontal } from 'lucide-react'
import { EXHALE } from '../../utils/motion'
import { Creature } from './creatures'
import { REACTIONS, hasReacted, react, type Counts, type ReactKind } from '../../services/forum'

export const since = (iso: string) => {
  const m = Math.max(0, (Date.now() - new Date(iso).getTime()) / 6e4)
  return m < 1 ? 'just now' : m < 60 ? `${Math.floor(m)}m ago` : m < 1440 ? `${Math.floor(m / 60)}h ago` : `${Math.floor(m / 1440)}d ago`
}

/** The small character that belongs to a made-up name (creatures.tsx). */
export const Avatar = Creature

/* What each sign does when it is given: a heart beats twice, "not alone" draws six others in around it, "calm" takes one slow breath. */
const MOVES: Record<ReactKind, { animate: TargetAndTransition; transition: Transition }> = {
  heart: { animate: { scale: [1, 1.5, 0.95, 1.3, 1] }, transition: { duration: 0.95, times: [0, 0.2, 0.42, 0.62, 1], ease: 'easeInOut' } },
  alone: { animate: { scale: [1, 0.8, 0.8, 1.45, 1], y: [0, 0, 0, -2, 0] }, transition: { duration: 1.7, times: [0, 0.2, 0.6, 0.76, 1], ease: 'easeInOut' } },
  calm: { animate: { scale: [1, 1.4, 1.4, 1], opacity: [1, 0.75, 0.75, 1] }, transition: { duration: 2.8, times: [0, 0.4, 0.55, 1], ease: 'easeInOut' } },
}
function Sign({ k, g, play }: { k: ReactKind; g: ReactNode; play: number }) {
  const still = useReducedMotion()
  if (!play || still) return <span className="relative">{g}</span>
  const mid = 'pointer-events-none absolute top-1/2 left-1/2'
  return (
    <span key={play} className="relative">
      <motion.span className="inline-block" initial={false} animate={MOVES[k].animate} transition={MOVES[k].transition}>{g}</motion.span>
      <span aria-hidden="true">
        {k === 'heart' && [0, 1, 2, 3, 4].map((n) => { const s = n % 2 ? 1 : -1; return (
          <motion.span key={n} className="pointer-events-none absolute top-0 left-0 text-[#e2674f]" initial={{ opacity: 0, x: 0, y: 0, scale: 0.4 }}
            animate={{ opacity: [0, 1, 0.9, 0], x: [0, s * (5 + n * 2), s * (1 + n), s * (9 + n * 2)], y: [0, -14, -28, -42 - n * 4], scale: [0.4, 0.9, 0.8, 0.5], rotate: [0, s * 14, s * -8, s * 10] }}
            transition={{ duration: 1.5, delay: 0.12 + n * 0.13, ease: 'easeOut' }}>{g}</motion.span>) })}
        {k === 'alone' && (
          <motion.span className={`${mid} h-0 w-0 text-glow`} initial={{ rotate: 0 }} animate={{ rotate: 220 }} transition={{ duration: 1.3, ease: 'easeInOut' }}>
            {[0, 1, 2, 3, 4, 5].map((n) => { const x = Math.cos((n * Math.PI) / 3), y = Math.sin((n * Math.PI) / 3); return (
              <motion.span key={n} className="absolute -top-[5px] -left-[5px] h-[10px] w-[10px] text-center text-[10px] leading-[10px]" initial={{ opacity: 0, x: x * 34, y: y * 34, scale: 0.5 }}
                animate={{ opacity: [0, 1, 1, 0], x: [x * 34, x * 18, x * 16, 0], y: [y * 34, y * 18, y * 16, 0], scale: [0.5, 1, 1, 0.4] }} transition={{ duration: 1.3, times: [0, 0.35, 0.7, 1], ease: 'easeInOut' }}><span className="block size-[7px] rounded-full bg-glow" /></motion.span>) })}
          </motion.span>)}
        {k === 'calm' && [0, 1, 2].map((n) => <motion.span key={n} className={`${mid} -mt-2.5 -ml-2.5 h-5 w-5 rounded-full border border-current text-accent`} initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: [0, 0.65, 0], scale: [0.5, 1.5, 3.2] }} transition={{ duration: 2.2, delay: n * 0.5, times: [0, 0.3, 1], ease: 'easeOut' }} />)}
      </span>
    </span>
  )
}

/** Three gentle reactions. Each can be given once. The sign plays its own small movement on every tap. */
export function ReactionBar({ id, counts, compact = false }: { id: string; counts: Counts; compact?: boolean }) {
  const [c, setC] = useState(counts)
  const [plays, setPlays] = useState<Partial<Record<ReactKind, number>>>({})
  useEffect(() => setC(counts), [counts])
  return (
    <div className="flex flex-wrap gap-1.5" onClick={(e) => e.stopPropagation()}>
      {REACTIONS.map((r) => {
        const done = hasReacted(id, r.k)
        return (
          <motion.button key={r.k} whileTap={{ scale: 0.9 }} title={r.t} aria-label={`${r.t} (${c[r.k]})`} aria-pressed={done}
            onClick={async () => { setPlays((x) => ({ ...x, [r.k]: (x[r.k] ?? 0) + 1 })); if (await react(id, r.k)) setC((x) => ({ ...x, [r.k]: x[r.k] + 1 })) }}
            className={`tap relative inline-flex items-center gap-1.5 rounded-full border px-3 text-[0.85rem] transition-colors duration-500 ${done ? 'border-accent bg-accent/12 text-accent' : 'border-line hover:border-ink/40'}`}>
            <Sign k={r.k} g={<Ico n={r.g} size={15} />} play={plays[r.k] ?? 0} />
            {!compact && <span className="hidden sm:inline">{r.t}</span>}
            <motion.span key={c[r.k]} initial={{ y: -6, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="font-mono text-[0.78rem]">{c[r.k]}</motion.span>
          </motion.button>
        )
      })}
    </div>
  )
}

/** A small "…" menu. */
export function Menu({ items }: { items: { label: string; onClick: () => void; danger?: boolean }[] }) {
  const [o, setO] = useState(false)
  return (
    <div className="relative" onClick={(e) => e.stopPropagation()}>
      <button onClick={() => setO((x) => !x)} aria-label="More actions" aria-expanded={o} className="tap inline-flex items-center justify-center rounded-full text-muted hover:text-ink"><MoreHorizontal size={18} /></button>
      <AnimatePresence>
        {o && (<>
          <div className="fixed inset-0 z-10" onClick={() => setO(false)} />
          <motion.ul initial={{ opacity: 0, scale: 0.92, y: -6 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.25, ease: EXHALE }}
            className="absolute right-0 z-20 mt-1 min-w-[10rem] origin-top-right overflow-hidden rounded-2xl border border-line bg-surface py-1 shadow-[0_20px_40px_-20px_rgba(20,25,22,0.45)]">
            {items.map((it) => (
              <li key={it.label}><button onClick={() => { setO(false); it.onClick() }} className={`tap w-full px-4 text-start text-[0.92rem] hover:bg-bg ${it.danger ? 'text-alert' : ''}`}>{it.label}</button></li>
            ))}
          </motion.ul>
        </>)}
      </AnimatePresence>
    </div>
  )
}

/** Bottom toast with an optional Undo. */
export function Toast({ msg, onUndo, onClose }: { msg: string; onUndo?: () => void; onClose: () => void }) {
  useEffect(() => { const t = setTimeout(onClose, 5000); return () => clearTimeout(t) }, [onClose])
  return (
    <motion.div role="status" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} transition={{ duration: 0.5, ease: EXHALE }}
      className="fixed bottom-[calc(6.4rem+env(safe-area-inset-bottom))] left-1/2 z-[85] flex -translate-x-1/2 items-center gap-4 overflow-hidden rounded-full bg-ink py-2 pr-2 pl-5 text-bg shadow-xl lg:bottom-8">
      <span className="text-[0.92rem]">{msg}</span>
      {onUndo && <button onClick={() => { onUndo(); onClose() }} className="tap rounded-full bg-bg px-4 text-[0.85rem] font-semibold text-ink">Undo</button>}
      <motion.span className="absolute bottom-0 left-0 h-0.5 bg-glow" initial={{ width: '100%' }} animate={{ width: '0%' }} transition={{ duration: 5, ease: 'linear' }} />
    </motion.div>
  )
}

export function Edited({ at }: { at?: string | null }) {
  return at ? <span className="font-mono text-[0.72rem] text-muted" title={new Date(at).toLocaleString()}>· edited</span> : null
}

/** Textarea that grows with its text. */
export function GrowArea(props: React.ComponentProps<'textarea'> & { value: string }) {
  return <textarea {...props} rows={Math.min(10, Math.max(props.rows ?? 2, props.value.split('\n').length + Math.floor(props.value.length / 70)))} />
}

export const Pill = ({ children, c }: { children: ReactNode; c: string }) => (
  <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[0.7rem] tracking-wide text-[#fff6ec]" style={{ background: c }}>{children}</span>
)
