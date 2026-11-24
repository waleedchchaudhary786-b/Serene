import { useEffect, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { MoreHorizontal } from 'lucide-react'
import { EXHALE } from '../../utils/motion'
import { REACTIONS, hasReacted, react, type Counts, type ReactKind } from '../../services/forum'

export const since = (iso: string) => {
  const m = Math.max(0, (Date.now() - new Date(iso).getTime()) / 6e4)
  return m < 1 ? 'just now' : m < 60 ? `${Math.floor(m)}m ago` : m < 1440 ? `${Math.floor(m / 60)}h ago` : `${Math.floor(m / 1440)}d ago`
}

const HUES = ['#2f5d50', '#b04a2e', '#d49a4a', '#4e7565', '#c98b6b', '#1d2b45', '#87a08a']
/** A soft two-letter mark for a made-up name. */
export function Avatar({ name, size = 36 }: { name: string; size?: number }) {
  const h = [...name].reduce((a, c) => a + c.charCodeAt(0), 0)
  const ini = name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()
  return (
    <span aria-hidden className="grid shrink-0 place-items-center rounded-full font-mono font-semibold text-[#fff6ec]"
      style={{ width: size, height: size, fontSize: size * 0.33, background: `radial-gradient(circle at 30% 25%, ${HUES[(h + 2) % HUES.length]}, ${HUES[h % HUES.length]})` }}>{ini}</span>
  )
}

/** Three gentle reactions. Each can be given once. Bursts on tap. */
export function ReactionBar({ id, counts, compact = false }: { id: string; counts: Counts; compact?: boolean }) {
  const [c, setC] = useState(counts)
  const [burst, setBurst] = useState<ReactKind | null>(null)
  useEffect(() => setC(counts), [counts])
  return (
    <div className="flex flex-wrap gap-1.5" onClick={(e) => e.stopPropagation()}>
      {REACTIONS.map((r) => {
        const done = hasReacted(id, r.k)
        return (
          <motion.button key={r.k} whileTap={{ scale: 0.9 }} title={r.t} aria-label={`${r.t} (${c[r.k]})`} aria-pressed={done}
            onClick={async () => { if (await react(id, r.k)) { setC((x) => ({ ...x, [r.k]: x[r.k] + 1 })); setBurst(r.k); setTimeout(() => setBurst(null), 900) } }}
            className={`tap relative inline-flex items-center gap-1.5 rounded-full border px-3 text-[0.85rem] transition-colors duration-500 ${done ? 'border-accent bg-accent/12 text-accent' : 'border-line hover:border-ink/40'}`}>
            <span className="relative">{r.g}
              <AnimatePresence>{burst === r.k && [0, 1, 2, 3, 4, 5].map((k) => (
                <motion.span key={k} className="absolute top-0 left-0 text-glow" initial={{ opacity: 1, x: 0, y: 0, scale: 0.6 }}
                  animate={{ opacity: 0, x: Math.cos(k * 1.05) * 24, y: Math.sin(k * 1.05) * 24 - 8, scale: 1.3 }} exit={{ opacity: 0 }} transition={{ duration: 0.8 }}>{r.g}</motion.span>
              ))}</AnimatePresence>
            </span>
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
              <li key={it.label}><button onClick={() => { setO(false); it.onClick() }} className={`tap w-full px-4 text-left text-[0.92rem] hover:bg-bg ${it.danger ? 'text-alert' : ''}`}>{it.label}</button></li>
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
      className="fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom))] left-1/2 z-[85] flex -translate-x-1/2 items-center gap-4 overflow-hidden rounded-full bg-ink py-2 pr-2 pl-5 text-bg shadow-xl lg:bottom-8">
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
