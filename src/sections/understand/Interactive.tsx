import { useState, type ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react'
import { EXHALE, LIQUID } from '../../utils/motion'
import { SourceTag } from '../../components/SourceTag'

/** One short line up front; the rest opens on request. */
export function Expand({ lead, children }: { lead: ReactNode; children: ReactNode }) {
  const [o, setO] = useState(false)
  return (
    <div>
      <p className="text-[1.12rem] leading-relaxed">{lead}</p>
      <AnimatePresence initial={false}>
        {o && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.6, ease: EXHALE }} className="overflow-hidden">
          <div className="space-y-4 pt-4 text-muted">{children}</div>
        </motion.div>}
      </AnimatePresence>
      <button onClick={() => setO((x) => !x)} aria-expanded={o} className="tap mt-2 inline-flex items-center gap-1.5 text-[0.92rem] font-semibold text-accent">
        {o ? 'Show less' : 'Read a little more'}<motion.span animate={{ rotate: o ? 180 : 0 }}><ChevronDown size={16} /></motion.span>
      </button>
    </div>
  )
}

/** Tap a chip to see what it means. */
export function ChipReveal({ items, src }: { items: [string, string][]; src?: string[] }) {
  const [sel, setSel] = useState<number | null>(null)
  return (
    <div>
      <motion.ul className="isolate flex flex-wrap gap-2" initial="h" whileInView="s" viewport={{ once: true }} variants={{ h: {}, s: { transition: { staggerChildren: 0.04 } } }}>
        {items.map(([t], i) => (
          <motion.li key={t} className="relative" variants={{ h: { opacity: 0, y: 10, scale: 0.95 }, s: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.5, ease: EXHALE } } }}>
            {/* plain ground, then the moving green, then the words: the green slides under every word on its way */}
            <span aria-hidden="true" className="absolute inset-0 rounded-full bg-surface" />
            {sel === i && <motion.span aria-hidden="true" layoutId={`chip-${items[0][0]}`} className="absolute inset-0" style={{ zIndex: 1 }} transition={LIQUID}><span className="drop block h-full w-full rounded-full bg-accent" /></motion.span>}
            <button onClick={() => setSel(sel === i ? null : i)} aria-expanded={sel === i} style={{ zIndex: 2 }}
              className={`tap relative flex items-center gap-2 rounded-full border px-4 py-2 text-[0.95rem] transition-colors duration-500 ${sel === i ? 'border-transparent text-on-accent' : 'border-line hover:border-accent'}`}>
              <span className={`relative h-1.5 w-1.5 rounded-full ${sel === i ? 'bg-on-accent' : 'bg-glow'}`} /><span className="relative">{t}</span>
            </button>
          </motion.li>
        ))}
      </motion.ul>
      <AnimatePresence mode="wait">
        {sel !== null && (
          <motion.p key={sel} initial={{ opacity: 0, y: 8, height: 0 }} animate={{ opacity: 1, y: 0, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.5, ease: EXHALE }}
            className="card mt-4 overflow-hidden p-4 text-[1rem]">{items[sel][1]}</motion.p>
        )}
      </AnimatePresence>
      {src && <SourceTag ids={src} className="mt-3" />}
    </div>
  )
}

/** Warning signs, sorted into three tabs. */
export function SignsExplorer() {
  const G = [
    { k: 'Talking about', c: '#4e7565', l: ['Wanting to die', 'Great guilt or shame', 'Being a burden to others'] },
    { k: 'Feeling', c: '#d49a4a', l: ['Empty, hopeless or trapped', 'Extremely sad, anxious, agitated or angry', 'Pain that feels unbearable'] },
    { k: 'Doing', c: '#b04a2e', l: ['Withdrawing, saying goodbye, giving things away', 'Making a plan', 'Risky behaviour, extreme mood swings', 'Sleeping or eating much more or less', 'Drinking or using drugs more'] },
  ]
  const [i, setI] = useState(0)
  return (
    <div className="overflow-hidden rounded-[1.75rem] border border-line bg-surface">
      <div className="flex">
        {G.map((g, k) => (
          <button key={g.k} onClick={() => setI(k)} aria-pressed={i === k} className="tap relative flex-1 px-3 py-4 text-[0.92rem] font-semibold">
            {i === k && <motion.span layoutId="signs" className="absolute inset-0" style={{ background: g.c }} transition={LIQUID} />}
            <span className={`relative ${i === k ? 'text-[#fff6ec]' : 'text-muted'}`}>{g.k}</span>
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.ul key={i} className="space-y-2 p-5 sm:p-6" initial="h" animate="s" exit="h" variants={{ h: { opacity: 0 }, s: { opacity: 1, transition: { staggerChildren: 0.07 } } }}>
          {G[i].l.map((x) => (
            <motion.li key={x} variants={{ h: { opacity: 0, x: -12 }, s: { opacity: 1, x: 0 } }} className="flex items-center gap-3 text-[1.05rem]">
              <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: G[i].c }} />{x}
            </motion.li>
          ))}
        </motion.ul>
      </AnimatePresence>
      <div className="border-t border-line px-5 py-3 text-[0.9rem] text-muted">New or getting worse? Get help as soon as possible. <SourceTag ids={['nimhSigns']} /></div>
    </div>
  )
}

/** The next hour, as a checklist you tick through. Nothing is saved. */
export function NextHour({ steps }: { steps: string[] }) {
  const [d, setD] = useState<number[]>([])
  const pct = d.length / steps.length
  return (
    <div className="grid items-center gap-6 sm:grid-cols-[1fr_8rem]">
      <ol className="space-y-2">
        {steps.map((t, i) => {
          const on = d.includes(i)
          return (
            <li key={t}><button onClick={() => setD((x) => (on ? x.filter((y) => y !== i) : [...x, i]))} aria-pressed={on}
              className={`tap flex w-full items-start gap-4 rounded-2xl border px-4 py-3 text-left transition-colors duration-500 ${on ? 'border-accent bg-accent/10' : 'border-line bg-surface'}`}>
              <motion.span animate={{ backgroundColor: on ? 'var(--accent)' : 'rgba(0,0,0,0)', scale: on ? [1, 1.25, 1] : 1 }} transition={{ duration: 0.5 }}
                className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-accent font-mono text-[0.8rem] text-on-accent">{on ? '✓' : <span className="text-accent">{i + 1}</span>}</motion.span>
              <span>{t}</span>
            </button></li>
          )
        })}
      </ol>
      <div className="mx-auto grid h-32 w-32 place-items-center">
        <svg viewBox="0 0 100 100" className="absolute h-32 w-32 -rotate-90"><circle cx="50" cy="50" r="44" fill="none" stroke="var(--line)" strokeWidth="6" />
          <motion.circle cx="50" cy="50" r="44" fill="none" stroke="var(--glow)" strokeWidth="6" strokeLinecap="round" animate={{ pathLength: pct }} transition={{ duration: 0.8, ease: EXHALE }} /></svg>
        <span className="serif text-center text-[1rem] leading-tight">{pct === 1 ? <span className="ital text-accent">You did it.</span> : <>{d.length}/{steps.length}<br /><span className="label">steps</span></>}</span>
      </div>
    </div>
  )
}

/** One step at a time, with big numbers. */
export function Stepper({ steps }: { steps: [string, string][] }) {
  const [i, setI] = useState(0)
  const [dir, setDir] = useState(1)
  const go = (n: number) => { setDir(n > i ? 1 : -1); setI(n) }
  return (
    <div className="overflow-hidden rounded-[1.75rem] bg-accent p-6 text-on-accent sm:p-8">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[0.72rem] tracking-[0.16em] uppercase opacity-80">step {i + 1} of {steps.length}</span>
        <span className="flex gap-0">{steps.map((_, k) => <button key={k} onClick={() => go(k)} aria-label={`Step ${k + 1}`} className="-m-2 grid h-10 w-10 place-items-center"><motion.span className="block h-2 rounded-full bg-on-accent" animate={{ width: k === i ? 22 : 8, opacity: k === i ? 1 : 0.4 }} /></button>)}</span>
      </div>
      <div className="relative mt-4 min-h-[9rem]">
        <AnimatePresence mode="wait" custom={dir}>
          <motion.div key={i} custom={dir} initial={{ opacity: 0, x: 40 * dir }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 * dir }} transition={{ duration: 0.5, ease: EXHALE }} className="flex gap-5">
            <span className="serif text-[4.5rem] leading-none opacity-40">{i + 1}</span>
            <div><p className="serif text-[1.9rem] leading-tight">{steps[i][0]}</p><p className="mt-2 max-w-[44ch] opacity-90">{steps[i][1]}</p></div>
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="mt-4 flex gap-2">
        <button onClick={() => go(Math.max(0, i - 1))} disabled={i === 0} className="btn border border-on-accent/30 disabled:opacity-30" aria-label="Previous"><ChevronLeft size={18} /></button>
        <button onClick={() => go(Math.min(steps.length - 1, i + 1))} disabled={i === steps.length - 1} className="btn bg-on-accent text-accent disabled:opacity-30">Next <ChevronRight size={18} /></button>
      </div>
    </div>
  )
}

/** Panic as a wave: it rises, peaks and passes. */
export function PanicWave() {
  const reduce = useReducedMotion()
  const path = 'M0 150 C 60 150 90 140 120 110 C 160 60 180 20 210 20 C 250 20 280 90 330 125 C 380 150 450 150 600 150'
  return (
    <div className="card overflow-hidden p-5 sm:p-7">
      <svg viewBox="0 0 600 180" className="w-full">
        <defs><linearGradient id="pw" x1="0" x2="1"><stop offset="0" stopColor="var(--accent)" /><stop offset=".35" stopColor="var(--alert)" /><stop offset=".7" stopColor="var(--glow)" /><stop offset="1" stopColor="var(--accent)" /></linearGradient></defs>
        <path d={`${path} V180 H0 Z`} fill="url(#pw)" opacity=".15" />
        <motion.path d={path} fill="none" stroke="url(#pw)" strokeWidth="4" strokeLinecap="round" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 2.4, ease: 'easeInOut' }} />
        {!reduce && <circle r="9" fill="var(--alert)"><animateMotion dur="7s" repeatCount="indefinite" path={path} /></circle>}
        {[[110, 'it builds'], [210, 'the peak'], [340, 'it eases'], [520, 'it passes']].map(([x, l]) => (
          <text key={l as string} x={x as number} y="172" textAnchor="middle" fontSize="15" fill="var(--muted)" fontFamily="JetBrains Mono Variable, monospace">{l}</text>
        ))}
      </svg>
      <p className="mt-3 text-[1rem]">Panic feels like it will keep rising forever. It doesn’t. Breathe out slowly and let the wave pass. If you have chest pain and aren’t sure what it is, get medical help. <SourceTag ids={['nhsPanic', 'cyclicSigh']} /></p>
    </div>
  )
}

/** Tap what you could cut back on and watch the volume come down. */
export function VolumeDown({ items }: { items: [string, string[]][] }) {
  const [on, setOn] = useState<number[]>([])
  const level = 1 - on.length / items.length * 0.75
  return (
    <div className="grid items-center gap-6 sm:grid-cols-[1fr_9rem]">
      <div className="flex flex-wrap gap-2">
        {items.map(([t, ids], i) => {
          const a = on.includes(i)
          return (
            <motion.button key={t} whileTap={{ scale: 0.95 }} onClick={() => setOn((x) => (a ? x.filter((y) => y !== i) : [...x, i]))} aria-pressed={a}
              className={`tap flex items-center gap-2 rounded-full border px-4 py-2 text-[0.95rem] transition-all duration-500 ${a ? 'border-accent bg-accent/10 line-through decoration-accent/60' : 'border-line bg-surface'}`}>
              {t}{ids.length > 0 && <SourceTag ids={ids} />}
            </motion.button>
          )
        })}
      </div>
      <div className="flex h-32 items-end justify-center gap-1.5" aria-label="Anxiety volume">
        {Array.from({ length: 9 }).map((_, k) => (
          <motion.span key={k} className="w-3 rounded-full" animate={{ height: `${Math.max(8, (k + 1) / 9 * 100 * level)}%`, backgroundColor: k / 9 < level ? (k > 5 ? 'var(--alert)' : 'var(--glow)') : 'var(--line)' }}
            transition={{ duration: 0.6, ease: EXHALE, delay: k * 0.03 }} />
        ))}
      </div>
    </div>
  )
}
