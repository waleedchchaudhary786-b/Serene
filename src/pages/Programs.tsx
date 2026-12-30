import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, useReducedMotion } from 'motion/react'
import { motion } from '../utils/loop'
import { ArrowLeft, ArrowRight, Check, ChevronDown, Lock, Phone } from 'lucide-react'
import { Hill, PageHeader } from '../components/PageHeader'
import { LandFoot, Sitter } from '../components/LandFoot'
import { WaterEdge } from '../components/WaterEdge'
import { SitScene } from '../sections/SitScene'
import { ProgramWindow } from '../sections/SillArt'
import { SourceTag } from '../components/SourceTag'
import { Reveal, EXHALE, SplitText, useMedia } from '../utils/motion'
import { useHelp } from '../components/HelpContext'
import { Accented } from '../components/Accented'
import { ProgramArt } from '../components/programs/ProgramArt'
import { PROGRAMS, inSeason, programById, type Program, type Try } from '../data/programs'
import { finishStep, leave, start, stateOf, usePrograms, type State } from '../services/programs'
import { local } from '../services/store'
import { buzz } from '../native'
import { noteSpot } from '../services/resume'

export default function Programs() {
  const { id } = useParams()
  const p = id ? programById(id) : undefined
  return p ? <One key={p.id} p={p} /> : <List />
}

/** True when the text colour is pale, so the navbar knows the field behind it is dark. */
const darkField = (hex: string) => { const n = parseInt(hex.slice(1), 16); return 0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255) > 150 }

const wear = (p: Program) => ({ '--g': p.bg, '--gf': p.fg, background: p.bg, color: p.fg }) as CSSProperties

/* ── all programs ─────────────────────────────────────── */
function List() {
  let all = usePrograms(),
    now = inSeason(),
    sorted = [...PROGRAMS].sort((a, b) => Number(now.includes(b)) - Number(now.includes(a)))
  return (
    <div className="zone min-h-full">
      <PageHeader
        art="programs"
        label="Programs"
        title="A small step each day"
        purpose="Short programs for the times of year that weigh the most."
      />
      <div className="mx-auto max-w-[84rem] space-y-10 px-5 pb-24">
        <Reveal>
          <Link to="/sitting" className="os-card group no-underline">
            <span className="os-words">
              <span className="block font-mono text-[0.72rem] uppercase tracking-[0.14em] opacity-80">about 15 minutes, once</span>
              <span className="serif mt-2 block text-[2.6rem] leading-none sm:text-[3.4rem]">One sitting</span>
              <span className="mt-3 block max-w-[46ch] text-[1.05rem]">No days to keep up with. Read a little, choose one small thing, and leave with a plan.</span>
              <span className="btn btn-accent mt-6 h-12 px-6">
                {'Begin '}
                <ArrowRight size={17} className="transition-transform group-hover:translate-x-1 rtl:rotate-180" />
              </span>
            </span>
            <SitScene />
          </Link>
        </Reveal>
        <div className="pgc-row">
          {sorted.map((p, i) => <Reveal key={p.id} delay={i * 0.08}><Card p={p} on={now.includes(p)} s={stateOf(p.id, all)} /></Reveal>)}
        </div>
        <Reveal>
          <section className="pt-4" aria-labelledby="how-h">
            <h2 id="how-h" className="text-[2.2rem] leading-tight sm:text-[3rem]">
              <Accented text="How they" accent="work" />
            </h2>
            <ul className="pg-how">
              {([
                ['day', 'One step a day', 'Finish it, and the next one waits for tomorrow.'],
                ['gap', 'No falling behind', 'Miss a few days and nothing resets.'],
                ['counts', 'It all counts', 'Every step lights your flame and grows your garden.'],
              ] as const).map(([id, t, d], k) => (
                <motion.li key={t} initial={{ opacity: 0, transform: 'translateY(10px)' }} whileInView={{ opacity: 1, transform: 'translateY(0px)' }} viewport={{ once: true }} transition={{ delay: k * 0.1, duration: 0.6, ease: EXHALE }}>
                  <span className="pv-frame"><ProgramWindow id={id} /></span>
                  <span className="min-w-0"><span className="serif block text-[1.35rem] leading-tight sm:text-[1.6rem]">{t}</span><span className="mt-1.5 block text-[0.97rem] text-muted">{d}</span></span>
                </motion.li>
              ))}
            </ul>
          </section>
        </Reveal>
      </div>
    </div>
  )
}

/** A program as a place: its own sky and hills, its window standing on them, and a stone on the near hill for every step.
    The stones you have finished are lit. */
function Card({ p, s, on }: { p: Program; s: State; on: boolean }) {
  return (
    <Link to={`/programs/${p.id}`} className="pgc group no-underline" data-pale={!darkField(p.fg) || undefined} style={wear(p)}>
      <Hill far /><span className="pgc-win dg-win"><ProgramArt id={p.id} className="h-full w-full" /></span><Hill />
      <span className="pgc-words">
        {on && <span className="pgc-now"><i aria-hidden="true" />in season</span>}
        <span className="serif pgc-t"><Accented text={p.title} accent={p.accent} className="ital" /></span>
        <span className="pgc-s">{p.short}</span>
      </span>
      <span className="pgc-foot">
        <Stones n={p.steps.length} done={s.done} now={s.started && s.openToday ? s.next : null} />
        <span>{!s.started ? `About ${p.mins} minutes a day` : s.finished ? 'Finished. Well done.' : s.openToday ? 'Today’s step is ready' : 'Done for today'}</span>
      </span>
      <span className="pgc-go" aria-hidden="true"><ArrowRight size={18} className="rtl:rotate-180" /></span>
    </Link>
  )
}
const Stones = ({ n, done, now }: { n: number; done: number; now: number | null }) => (
  <span className="pgc-stones" role="img" aria-label={`${done} of ${n} steps done`}>
    {Array.from({ length: n }, (_, k) => <i key={k} data-lit={k < done || undefined} data-now={k === now || undefined} style={{ translate: `0 ${(Math.sin((k / (n - 1)) * 6.6) * 5).toFixed(1)}px` }} />)}
  </span>
)

/* ── one program ──────────────────────────────────────── */
type Notes = Record<string, Record<number, string>>
function One({ p }: { p: Program }) {
  useEffect(() => { noteSpot(`/programs/${p.id}`, 'Programs', `${p.title} ${p.accent}`) }, [p])
  const all = usePrograms()
  const s = stateOf(p.id, all)
  const reduce = useReducedMotion()
  const nav = useNavigate()
  const { open } = useHelp()
  const [view, setView] = useState<number | null>(null)
  const [just, setJust] = useState(false)
  const [notes, setNotes] = useState<Notes>(() => local.get<Notes>('program-notes', {}))
  const today = useRef<HTMLDivElement>(null)
  const shown = view ?? (s.next ?? p.steps.length - 1)
  const isToday = shown === s.next && s.openToday
  const locked = shown === s.next && !s.openToday
  const setNote = (v: string) => { const n = { ...notes, [p.id]: { ...(notes[p.id] ?? {}), [shown]: v.slice(0, 280) } }; setNotes(n); local.set('program-notes', n) }
  const done = () => { finishStep(p.id); buzz('done'); setJust(true); setView(null) }
  const down = () => setTimeout(() => today.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }), 80)
  const begin = () => { start(p.id); buzz('latch'); down() }
  const words = p.title.split(' ')

  return (
    <div className="min-h-full">
      {/* the program's own colour field, like the rooms: its name, one line, and the way in */}
      <section data-tone={darkField(p.fg) ? 'dark' : 'light'} className="dg-hero pgo" style={wear(p)}>
        <Hill far />
        <motion.div initial={{ opacity: 0, y: reduce ? 0 : 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.3, ease: EXHALE, delay: 0.2 }} className="dg-stand"><span className="dg-win"><ProgramArt id={p.id} className="h-full w-full" /></span></motion.div>
        <Hill />
        <div className="relative z-[1] mx-auto max-w-[84rem] px-5 pt-28 sm:pt-36">
          <div className="sm:max-w-[calc(100%-19rem)] lg:max-w-[46rem]">
            <Link to="/programs" className="tap inline-flex items-center gap-2 no-underline opacity-80 hover:opacity-100" style={{ color: p.fg }}><ArrowLeft size={16} className="rtl:rotate-180" /> All programs</Link>
            <h1 className="mt-5 text-[3.4rem] leading-[0.95] sm:text-[5rem] lg:text-[6.4rem]">
              <SplitText delay={0.1} words={[...words, [p.accent, 'ital']]} />
            </h1>
            <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 0.92, y: 0 }} transition={{ delay: 0.5, duration: 1, ease: EXHALE }} className="mt-5 max-w-[34ch] text-[1.15rem]">{p.short}</motion.p>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }} className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
              {!s.started ? <button type="button" onClick={begin} className="btn pgo-go">Start step one</button> : !s.finished && <button type="button" onClick={() => { setView(null); down() }} className="btn pgo-go">{s.openToday ? <>Today’s step</> : <>See your path</>}</button>}
              <span className="text-[0.95rem] opacity-85">{`About ${p.mins} minutes a day`}</span>
            </motion.div>
          </div>
        </div>
        <WaterEdge color="var(--bg)" />
      </section>

      <div className="dg-in mx-auto max-w-[60rem] space-y-6 px-5 pb-24 pt-6" style={{ '--g': p.colour, '--gf': '#fbf3e4' } as CSSProperties}>
        <Journey p={p} done={s.done} current={s.started && !s.finished ? s.next : null} open={s.openToday} view={view} onView={(k) => { setView(k === s.next ? null : k); buzz('tick'); down() }} />

        <div ref={today} className="scroll-mt-28">
          {s.started && (
            <AnimatePresence mode="wait">
              {s.finished && view === null ? (
                <motion.section key="fin" initial={{ opacity: 0, transform: 'translateY(16px)' }} animate={{ opacity: 1, transform: 'translateY(0px)' }} exit={{ opacity: 0 }} transition={{ duration: 0.6, ease: EXHALE }}
                  className="relative isolate overflow-hidden rounded-[2rem] p-7 pb-36 text-center sm:p-10 sm:pb-44" style={wear(p)}>
                  <LandFoot far="color-mix(in oklab, var(--g) 84%, var(--gf))" near="color-mix(in oklab, var(--g) 70%, #0c1512)" className="-z-10 h-32 sm:h-40">
                    <circle className="cl-glow" cx="600" cy="104" r="62" fill="#f7cf95" opacity=".3" /><circle cx="600" cy="104" r="38" fill="#f7c873" /><Sitter x={600} y={196} s={1.3} shirt="#f3e2c4" seat="#b04a2e" />
                  </LandFoot>
                  <h2 className="mt-4 text-[2.2rem]"><Accented text="You finished" accent={`${p.title.toLowerCase()} ${p.accent}`} className="ital" /></h2>
                  <p className="mx-auto mt-3 max-w-[40ch] opacity-90">Tap any stone on the path above to read a step again.</p>
                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <button type="button" onClick={begin} className="btn border border-current/50">Start again</button>
                    <Link to="/programs" className="btn bg-[#f3ecdf] text-[#1d2320] no-underline">See other programs</Link>
                  </div>
                </motion.section>
              ) : (
                <motion.div key={`${shown}-${locked}`} initial={{ opacity: 0, transform: reduce ? 'none' : 'translateY(18px)' }} animate={{ opacity: 1, transform: 'translateY(0px)' }}
                  exit={{ opacity: 0, transform: reduce ? 'none' : 'translateY(-10px)' }} transition={{ duration: 0.5, ease: EXHALE }}>
                  <Today p={p} k={shown} state={isToday ? 'today' : locked ? 'locked' : 'done'} just={just} note={notes[p.id]?.[shown] ?? ''} setNote={setNote} onDone={done} onBack={view !== null ? () => setView(null) : undefined} />
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </div>

        {p.safety && (
          <div className="pg-safe">
            <span className="min-w-0 flex-1">{p.safety}</span>
            <button type="button" onClick={open} className="btn btn-alert shrink-0"><Phone size={15} /> Get help now</button>
          </div>
        )}
        <MyNotes p={p} notes={notes[p.id] ?? {}} onView={(k) => { setView(k); buzz('tick'); down() }} />
        <About p={p} />
        {s.started && <StopButton onStop={() => { leave(p.id); nav('/programs') }} />}
      </div>
    </div>
  )
}

/** One step. The hills carry its name, and the sun behind them climbs with every little thing you do. */
function Today({ p, k, state, just, note, setNote, onDone, onBack }: { p: Program; k: number; state: 'today' | 'locked' | 'done'; just: boolean; note: string; setNote: (v: string) => void; onDone: () => void; onBack?: () => void }) {
  const step = p.steps[k], reduce = useReducedMotion(), moon = p.id === 'ramadan'
  const [lit, setLit] = useState<number[]>(state === 'done' ? step.do.map((_, i) => i) : []) // only for the moment, never saved
  const [why, setWhy] = useState(false), [write, setWrite] = useState(!!note)
  const all = lit.length === step.do.length, up = state === 'locked' ? 0.15 : lit.length / step.do.length
  return (
    <section className="pgs" aria-labelledby="step-h">
      <div className="pgs-top" style={wear(p)}>
        <Hill far />
        <motion.span aria-hidden="true" className="pgs-sun" initial={false} animate={{ y: `${(1 - up) * 74}%` }} transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 60, damping: 12 }}>
          {moon ? <svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="38" fill="#f4e3b4" opacity=".14" /><path d="M46 12a28 28 0 1 0 17 45a23 23 0 1 1 -17 -45Z" fill="#f4e3b4" /></svg> : <svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="38" fill="#f7cf95" opacity=".35" /><circle cx="40" cy="40" r="25" fill="#f7b955" /></svg>}
        </motion.span>
        <Hill />
        <span className="pgs-words">
          <span className="block text-[0.95rem] opacity-85">{state === 'today' ? 'Today’s step' : state === 'locked' ? 'Tomorrow’s step' : 'A step you finished'}</span>
          <h2 id="step-h" className="mt-1.5 max-w-[15ch] text-[2.1rem] leading-[1.05] sm:text-[2.8rem]">{step.t}</h2>
        </span>
      </div>
      <div className="pgs-in">
        {state === 'locked' ? (
          <>
            {just && <Celebrate colour={p.colour} />}
            <p className={`flex items-center gap-2.5 text-muted ${just ? 'mt-2' : ''}`}><Lock size={16} aria-hidden /> Opens tomorrow.</p>
          </>
        ) : (
          <>
            <ul className="pgs-do">
              {step.do.map((d, i) => {
                const on = lit.includes(i)
                return (
                  <motion.li key={i} initial={{ opacity: 0, transform: 'translateY(10px)' }} animate={{ opacity: 1, transform: 'translateY(0px)' }} transition={{ delay: 0.12 + i * 0.08, duration: 0.5, ease: EXHALE }}>
                    <button type="button" aria-pressed={on} onClick={() => { setLit((t) => (on ? t.filter((x) => x !== i) : [...t, i])); buzz(on ? 'tick' : 'latch') }} className="dg-slip">
                      <span aria-hidden="true" className="dg-pane"><i /><b /></span><span className="min-w-0 flex-1 text-[1.06rem] leading-snug">{d}</span>
                    </button>
                  </motion.li>
                )
              })}
            </ul>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              {state === 'today' && <button type="button" onClick={onDone} className={`btn btn-accent h-12 px-6 ${all ? 'pgs-ready' : ''}`}><Check size={17} /> Done for today</button>}
              {step.try && <TryIt t={step.try} />}
              {onBack && <button type="button" onClick={onBack} className="tap rounded-full px-3 text-[0.95rem] text-accent">Back to today</button>}
            </div>
            <div className="pgs-more">
              <button type="button" aria-expanded={why} onClick={() => { setWhy(!why); buzz('tick') }}>Why this helps<ChevronDown size={16} aria-hidden className={why ? 'rotate-180' : ''} /></button>
              <button type="button" aria-expanded={write} onClick={() => { setWrite(!write); buzz('tick') }}>Add a line for yourself<ChevronDown size={16} aria-hidden className={write ? 'rotate-180' : ''} /></button>
            </div>
            <Fold open={why}><p className="max-w-[58ch] pt-3 text-[1.02rem] text-muted">{step.why}</p></Fold>
            <Fold open={write}>
              <label className="block pt-4"><span className="sr-only">A line for yourself</span>
                <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} placeholder="What came up for you today?" className="pgs-line serif" />
                <span className="text-[0.88rem] text-muted">Stays on this device.</span>
              </label>
            </Fold>
          </>
        )}
      </div>
    </section>
  )
}
/** The same fold, with its words left on the page while it is shut, so search engines and find-in-page can still read them. */
const Folded = ({ open, children }: { open: boolean; children: React.ReactNode }) => (
  <motion.div initial={false} animate={open ? { height: 'auto', opacity: 1 } : { height: 0, opacity: 0 }} transition={{ duration: 0.5, ease: EXHALE }} inert={!open} className="overflow-hidden">{children}</motion.div>
)
const Fold = ({ open, children }: { open: boolean; children: React.ReactNode }) => (
  <AnimatePresence initial={false}>{open && <motion.div className="overflow-hidden" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease: EXHALE }}>{children}</motion.div>}</AnimatePresence>
)

/** The path through the program: a stone for each step, walking to and fro up the hillside. Any stone tells you its name;
    the ones you have reached can be opened again. What waits at the top climbs as you go. */
function Journey({ p, done, current, open, view, onView }: { p: Program; done: number; current: number | null; open: boolean; view: number | null; onView: (k: number) => void }) {
  const wide = useMedia('(min-width: 640px)'), reduce = useReducedMotion()
  const n = p.steps.length, per = wide ? (n > 10 ? 7 : n > 7 ? 5 : 7) : n > 10 ? 5 : 4, rows = Math.ceil(n / per)
  const W = wide ? 900 : 380, rh = wide ? 104 : 84, padX = wide ? 86 : 40, H = rows * rh + (wide ? 40 : 30)
  const pts = useMemo(() => Array.from({ length: n }, (_, k) => {
    const row = Math.floor(k / per), i = k % per, t = i / (per - 1), x = padX + (row % 2 ? 1 - t : t) * (W - padX * 2)
    return [x, H - (wide ? 46 : 38) - row * rh - Math.sin(t * Math.PI) * (wide ? 14 : 9)] as const
  }), [n, per, W, H, rh, padX, wide])
  // from stone to stone in soft bends; at the end of a row it curls up to the next
  const line = (to: number) => pts.slice(0, to).map(([x, y], k) => { if (!k) return `M${x} ${y}`; const [a, b] = pts[k - 1]; if (Math.abs(a - x) < 2) { const s = x > W / 2 ? 1 : -1; return `C${a + s * padX * 0.62} ${b} ${x + s * padX * 0.62} ${y} ${x} ${y}` } return `Q${(a + x) / 2} ${(b + y) / 2 + (wide ? 5 : 3)} ${x} ${y}` }).join(' ')
  const dark = darkField(p.fg), lit = dark ? '#f7c873' : p.colour, onLit = dark ? '#2a1a0a' : '#fff'
  const reach = Math.min(done + (current !== null ? 1 : 0), n)
  const home = view ?? current ?? (done ? n - 1 : 0)
  const [peek, setPeek] = useState(home)
  useEffect(() => { setPeek(home) }, [home])
  const word = peek < done ? 'Done' : peek === current ? (open ? 'Today' : 'Tomorrow') : 'Opens later'
  return (
    <Reveal>
      <section aria-label="Your path through the program" className="pgp" data-pale={!dark || undefined} style={wear(p)}>
        <motion.span aria-hidden="true" className="pgp-goal" initial={false} animate={{ y: reduce ? 0 : 26 - (done / n) * 40, scale: 0.86 + (done / n) * 0.3 }} transition={{ duration: 1.4, ease: EXHALE }}>
          {p.id === 'ramadan' ? <svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="38" fill="#f4e3b4" opacity=".12" /><path d="M46 12a28 28 0 1 0 17 45a23 23 0 1 1 -17 -45Z" fill="#f4e3b4" /></svg> : <svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="38" fill="#fff0c9" opacity=".3" /><circle cx="40" cy="40" r="26" fill="#f9b955" /></svg>}
        </motion.span>
        <Hill far /><Hill />
        <svg viewBox={`0 0 ${W} ${H}`} className="relative z-[3] block w-full rtl:-scale-x-100">
          <path d={line(n)} fill="none" stroke="currentColor" strokeOpacity=".5" strokeWidth="3" strokeDasharray="1 10" strokeLinecap="round" />
          {reach > 1 && <motion.path key={W} d={line(reach)} fill="none" stroke={lit} strokeWidth="4" strokeLinecap="round" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.6, ease: EXHALE }} />}
          {pts.map(([x, y], k) => {
            const isDone = k < done, isNow = k === current, on = peek === k, go = () => { setPeek(k); if (isDone || isNow) onView(k); else buzz('tick') }
            return (
              <g key={k} transform={`translate(${x} ${y})`} role="button" tabIndex={0} aria-pressed={on} aria-label={`${k + 1}. ${p.steps[k].t}`} onClick={go} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go() } }} className="pgp-stone">
                <rect x="-24" y="-26" width="48" height="52" fill="transparent" />
                {isNow && open && <motion.ellipse rx="24" ry="17" fill={lit} initial={{ opacity: 0.35 }} animate={{ opacity: [0.35, 0, 0.35], scale: [0.85, 1.45, 0.85] }} transition={{ duration: 2.8, repeat: Infinity }} />}
                <ellipse cy="5" rx={on ? 23 : 19} ry={on ? 16 : 13} fill="color-mix(in oklab, var(--g) 52%, #0c1512)" opacity=".55" />
                <ellipse rx={on ? 23 : 19} ry={on ? 16 : 13} fill={isDone ? lit : isNow ? '#fff6e4' : 'var(--st)'} stroke={on ? 'currentColor' : 'none'} strokeWidth="2.5" />
                <text y="5" textAnchor="middle" fontSize="14" fontWeight="600" className="rtl:-scale-x-100" fill={isDone ? onLit : isNow ? '#1d2320' : 'currentColor'}>{k + 1}</text>
              </g>
            )
          })}
        </svg>
        <AnimatePresence mode="wait" initial={false}>
          <motion.p key={peek} aria-live="polite" initial={{ opacity: 0, y: reduce ? 0 : 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="pgp-say">
            <span className="serif">{p.steps[peek].t}</span><span className="pgp-when">{word}</span>
          </motion.p>
        </AnimatePresence>
      </section>
    </Reveal>
  )
}

/** A soft burst when a step is done. */
function Celebrate({ colour }: { colour: string }) {
  return (
    <div className="relative mt-5">
      <motion.p initial={{ opacity: 0, transform: 'translateY(6px)' }} animate={{ opacity: 1, transform: 'translateY(0px)' }} transition={{ duration: 0.6, ease: EXHALE }} className="serif ital text-[1.4rem]" style={{ color: colour }}>Well done. See you tomorrow.</motion.p>
      <div aria-hidden className="pointer-events-none absolute left-24 top-2">
        {Array.from({ length: 10 }, (_, k) => (
          <motion.span key={k} className="absolute size-2 rounded-full" style={{ background: k % 2 ? colour : '#f7c27a' }}
            initial={{ opacity: 1, x: 0, y: 0 }} animate={{ opacity: 0, x: Math.cos(k * 0.63) * 70, y: Math.sin(k * 0.63) * 40 - 20 }} transition={{ duration: 1.2, ease: 'easeOut' }} />
        ))}
      </div>
    </div>
  )
}

/** Who it is for and what it is built on: there for anyone who wants it, folded away for everyone else. */
function About({ p }: { p: Program }) {
  const { open } = useHelp()
  const [more, setMore] = useState(false)
  return (
    <Reveal>
      <section className="pg-about">
        <button type="button" aria-expanded={more} onClick={() => { setMore(!more); buzz('tick') }} className="pg-about-b"><span className="serif">About this program</span><ChevronDown size={20} aria-hidden className={more ? 'rotate-180' : ''} /></button>
        <Folded open={more}>
          <div className="space-y-4 pb-2 pt-3 text-[1rem]">
            <ul className="space-y-1.5">{p.forWho.map((w) => <li key={w} className="flex gap-3"><span className="mt-2.5 size-1.5 shrink-0 rounded-full" style={{ background: p.colour }} />{w}</li>)}</ul>
            <p className="max-w-[62ch]">{p.based} <SourceTag ids={p.src} /></p>
            <h2 className="serif pt-3 text-[1.35rem] leading-tight">What each step is about</h2>
            <ol className="max-w-[62ch] space-y-3">{p.steps.map((x, i) => <li key={x.t} className="flex gap-3"><span aria-hidden="true" className="serif w-6 shrink-0 text-[1.1rem] leading-snug opacity-60">{i + 1}</span><div><h3 className="text-[1.02rem] font-semibold [font-family:inherit]">{x.t}</h3><p className="text-muted">{x.why}</p></div></li>)}</ol>
          </div>
        </Folded>
        <p className="mt-2 text-[0.92rem] text-muted">These steps support you, they do not replace care from a professional. If things feel too heavy, <button type="button" onClick={open} className="text-accent underline underline-offset-4">talk to someone now</button>.</p>
      </section>
    </Reveal>
  )
}

function MyNotes({ p, notes, onView }: { p: Program; notes: Record<number, string>; onView: (k: number) => void }) {
  const list = Object.entries(notes).filter(([, v]) => v.trim()).map(([k, v]) => [Number(k), v] as const).sort((a, b) => a[0] - b[0])
  if (!list.length) return null
  return (
    <Reveal>
      <section className="card p-6 sm:p-7" aria-label="Your notes">
        <p className="label">your notes from this program</p>
        <ul className="mt-4 space-y-4">
          {list.map(([k, v]) => (
            <li key={k} className="border-l-2 pl-4" style={{ borderColor: p.colour }}>
              <button type="button" onClick={() => onView(k)} className="text-[0.85rem] text-muted hover:text-ink"><span>{`${k + 1}.`}</span> <span>{p.steps[k].t}</span></button>
              <p className="serif mt-0.5 text-[1.15rem]" data-no-tr>{v}</p>
            </li>
          ))}
        </ul>
      </section>
    </Reveal>
  )
}

/** Asks once, inline, before clearing a program. */
function StopButton({ onStop }: { onStop: () => void }) {
  const [ask, setAsk] = useState(false)
  return ask ? (
    <p className="flex flex-wrap items-center gap-3 text-[0.9rem] text-muted">Stop and clear your steps? You can start again any time.
      <button type="button" onClick={onStop} className="tap rounded-full border border-line px-4 py-1.5 text-ink">Yes, stop</button>
      <button type="button" onClick={() => setAsk(false)} className="tap rounded-full px-3 py-1.5 text-accent">Keep going</button>
    </p>
  ) : <button type="button" onClick={() => setAsk(true)} className="text-[0.88rem] text-muted underline underline-offset-4 hover:text-ink">Stop this program</button>
}

function TryIt({ t }: { t: Try }) {
  const { reset } = useHelp()
  const cls = 'btn btn-ghost h-12 px-5'
  if (t.reset) return <button type="button" onClick={reset} className={cls}>{t.t}</button>
  return <Link to={t.to ?? '/toolkit'} state={t.tool ? { tool: t.tool } : undefined} className={`${cls} no-underline`}>{t.t} <ArrowRight size={16} className="rtl:rotate-180" /></Link>
}
