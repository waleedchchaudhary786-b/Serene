import { buzz } from '../../native'
import { useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronDown, ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { EXHALE, LIQUID } from '../../utils/motion'
import { SourceTag } from '../../components/SourceTag'

/** One short line up front; the rest opens on request. */
export function Expand({ lead, children }: { lead: ReactNode; children: ReactNode }) {
  const [o, setO] = useState(false)
  return (
    <div>
      <p className="text-[1.12rem] leading-relaxed">{lead}</p>
      {/* folded, not removed: search engines and the page's own search can still read it */}
      <motion.div initial={false} animate={o ? { height: 'auto', opacity: 1 } : { height: 0, opacity: 0 }} transition={{ duration: 0.6, ease: EXHALE }} inert={!o} className="overflow-hidden">
        <div className="space-y-4 pt-4 text-muted">{children}</div>
      </motion.div>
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
      {/* each answer opens under the thing you tapped, and the green stone slides across to it */}
      <motion.ul className="isolate grid items-start gap-2 sm:grid-cols-2" initial="h" whileInView="s" viewport={{ once: true }} variants={{ h: {}, s: { transition: { staggerChildren: 0.04 } } }}>
        {items.map(([t, d], i) => (
          <motion.li key={t} variants={{ h: { opacity: 0, y: 10, scale: 0.97 }, s: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.5, ease: EXHALE } } }}
            className={`rounded-[1.25rem] border bg-surface transition-colors duration-500 ${sel === i ? 'border-accent' : 'border-line hover:border-ink/40'}`}>
            <button onClick={() => setSel(sel === i ? null : i)} aria-expanded={sel === i} className="tap flex w-full items-center gap-3 px-4 py-2.5 text-start text-[1rem] leading-snug font-semibold">
              <span className="min-w-0 flex-1">{t}</span>
              <span aria-hidden="true" className="relative grid size-7 shrink-0 place-items-center">
                <span className="absolute inset-0 rounded-full border border-line" />
                {sel === i && <motion.span layoutId={`chip-${items[0][0]}`} className="absolute inset-0" transition={LIQUID}><span className="drop block h-full w-full rounded-full bg-accent" /></motion.span>}
                <span className={`relative transition-transform duration-500 ${sel === i ? 'rotate-45 text-on-accent' : 'text-muted'}`}><Plus size={15} /></span>
              </span>
            </button>
            <div className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[var(--ease-exhale)] ${sel === i ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`} inert={sel !== i}><p className="min-h-0 overflow-hidden px-4 text-[0.98rem] text-muted"><span className="block pb-4">{d}</span></p></div>
          </motion.li>
        ))}
      </motion.ul>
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
    <div className="grid items-center gap-6 sm:grid-cols-[1fr_9rem]">
      <ol className="space-y-2">
        {steps.map((t, i) => {
          const on = d.includes(i)
          return (
            <li key={t}><button onClick={() => { buzz(on ? 'tick' : 'latch'); setD((x) => (on ? x.filter((y) => y !== i) : [...x, i])) }} aria-pressed={on}
              className={`tap flex w-full items-start gap-4 rounded-2xl border px-4 py-3 text-start transition-colors duration-500 ${on ? 'border-accent bg-accent/10' : 'border-line bg-surface'}`}>
              <motion.span animate={{ backgroundColor: on ? 'var(--accent)' : 'rgba(0,0,0,0)', scale: on ? [1, 1.25, 1] : 1 }} transition={{ duration: 0.5 }}
                className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-accent font-mono text-[0.8rem] text-on-accent">{on ? '✓' : <span className="text-accent">{i + 1}</span>}</motion.span>
              <span>{t}</span>
            </button></li>
          )
        })}
      </ol>
      {/* the sun comes up a little with every step */}
      <div className="mx-auto w-36 text-center">
        <svg viewBox="0 0 120 120" className="block w-full" role="img" aria-label={`${d.length}/${steps.length}`}>
          <clipPath id="nh-c"><circle cx="60" cy="60" r="47" /></clipPath>
          <g clipPath="url(#nh-c)"><motion.rect width="120" height="120" initial={false} animate={{ fill: ['#33466b', '#7d6a80', '#c98a6b', '#efb98c', '#f6d3a8'][Math.round(pct * 4)] }} transition={{ duration: 1.2 }} />
            <motion.g initial={false} animate={{ y: 58 - pct * 58 }} transition={{ duration: 1.4, ease: EXHALE }}><circle cx="60" cy="44" r="27" fill="#fbe6c2" opacity=".28" /><circle cx="60" cy="44" r="16" fill="#fbe6c2" /></motion.g>
            <path d="M0 80C24 68 46 76 66 76S100 66 120 72V120H0Z" fill="#4e7565" /><path d="M0 96C30 88 60 98 84 92S110 90 120 92V120H0Z" fill="#2f5d50" /></g>
          <g transform="rotate(-90 60 60)" fill="none" strokeWidth="6"><circle cx="60" cy="60" r="54" stroke="var(--line)" /><motion.circle cx="60" cy="60" r="54" stroke="var(--glow)" strokeLinecap="round" initial={false} animate={{ pathLength: pct, opacity: pct ? 1 : 0 }} transition={{ duration: 0.8, ease: EXHALE }} /></g>
        </svg>
        <p className="serif mt-2 text-[1.1rem]" aria-live="polite">{pct === 1 ? <span className="ital text-accent">You did it.</span> : <><span>{d.length}/{steps.length}</span> <span className="label">steps</span></>}</p>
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
const SWELL = 'M-20 150 C60 150 106 140 140 112 C174 84 190 50 222 50 C258 50 288 96 336 122 C384 148 450 150 620 150'
export function PanicWave() {
  return (
    <div className="card overflow-hidden">
      {/* a small boat goes up the wave, over the top and down into calm water, again and again */}
      <div dir="ltr" className="cut-art relative aspect-[600/290] w-full overflow-hidden bg-[#efc9a2] text-[#f3ecdf]">
        <svg viewBox="0 -60 600 290" className="absolute inset-0 h-full w-full" aria-hidden="true">
          <circle cx="462" cy="70" r="78" fill="#f9dcae" opacity=".45" /><circle cx="462" cy="70" r="46" fill="#fbe6c2" />
          <path d="M40 -8q8 -8 15 0q7 -8 15 0M84 -26q6 -6 11 0q5 -6 11 0" fill="none" stroke="#8a5a45" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M-20 128 C80 112 150 104 214 78 C262 60 300 104 380 118 S520 124 620 116 V240 H-20Z" fill="#8fae9c" />
          <path className="pw-back" d="M-60 150 C40 142 120 128 176 92 C214 66 250 72 286 104 C330 138 440 138 660 134 V240 H-60Z" fill="#5f8a78" />
          <g className="pw-boat"><path d="M-17 -9 H17 L11 1 H-11Z" fill="#b04a2e" /><path d="M-1 -11 V-37 L-16 -12Z" fill="#fff6e4" /><path d="M2 -11 V-32 L14 -12Z" fill="#f3e2c4" /></g>
          <path d={`${SWELL} V240 H-20Z`} fill="#2f5d50" />
          <motion.path d={SWELL} fill="none" stroke="#f3ecdf" strokeWidth="4" strokeLinecap="round" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 2.4, ease: 'easeInOut' }} />
          <path d="M150 128 C178 104 196 74 222 72 C246 72 268 100 296 122" fill="none" stroke="#f3ecdf" strokeOpacity=".28" strokeWidth="3" strokeLinecap="round" />
          <path d="M-20 196 C80 184 170 200 280 192 S500 184 620 194 V240 H-20Z" fill="#1f3a33" />
        </svg>
        {[[15, 'it builds'], [38, 'the peak'], [61, 'it eases'], [86, 'it passes']].map(([x, l]) => (
          <span key={l as string} className="absolute bottom-[5%] -translate-x-1/2 whitespace-nowrap font-mono text-[0.68rem] sm:bottom-[4%] sm:text-[0.85rem]" style={{ left: `${x}%` }}>{l}</span>
        ))}
      </div>
      <p className="p-5 text-[1rem] sm:p-7">Panic feels like it will keep rising forever. It doesn’t. Breathe out slowly and let the wave pass. If you have chest pain and aren’t sure what it is, get medical help. <SourceTag ids={['nhsPanic', 'cyclicSigh']} /></p>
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
