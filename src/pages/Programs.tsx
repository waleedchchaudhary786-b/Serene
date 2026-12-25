import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, useReducedMotion } from 'motion/react'
import { motion } from '../utils/loop'
import { ArrowLeft, ArrowRight, Check, Clock, Lock, Phone, PartyPopper, CalendarDays, Footprints, Leaf, Sprout } from 'lucide-react'
import { PageHeader } from '../components/PageHeader'
import { SourceTag } from '../components/SourceTag'
import { Reveal, EXHALE, SplitText } from '../utils/motion'
import { useHelp } from '../components/HelpContext'
import { Accented } from '../components/Accented'
import { ProgramArt } from '../components/programs/ProgramArt'
import { PROGRAMS, inSeason, programById, type Program, type Try } from '../data/programs'
import { finishStep, leave, start, stateOf, usePrograms } from '../services/programs'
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

function SitScene() {
  return (
    <svg viewBox="30 8 340 292" aria-hidden="true" className="os-scene">
      <defs>
        <clipPath id="os-arch">
          <path d="M100 272V130A100 100 0 0 1 300 130V272Z" />
        </clipPath>
        <linearGradient id="os-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--sky-1)' }} />
          <stop offset=".85" style={{ stopColor: 'var(--sky-3)' }} />
        </linearGradient>
        <radialGradient id="os-glow">
          <stop offset="0" stopColor="#ffd696" stopOpacity=".75" />
          <stop offset="1" stopColor="#ffd696" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path className="os-frame" d="M88 272V130A112 112 0 0 1 312 130V272Z" />
      <g clipPath="url(#os-arch)">
        <rect x="100" y="28" width="200" height="246" fill="url(#os-sky)" />
        {[
          [142, 92, 1.5],
          [176, 58, 1.2],
          [214, 80, 1.6],
          [262, 86, 1.2],
          [158, 132, 1.2],
        ].map(([t, n, r], i) => (
          <circle key={i} cx={t} cy={n} r={r} className="os-star" style={{ animationDelay: `${i * -0.9}s` }} />
        ))}
        <g className="os-sun">
          <circle cx="242" cy="160" r="50" className="os-halo" opacity=".18" />
          <circle cx="242" cy="160" r="38" className="os-halo" opacity=".32" />
          <circle cx="242" cy="160" r="26" className="os-disc" />
        </g>
        <path className="os-far" d="M90 196C122 172 156 176 190 190S262 168 310 182V274H90Z" />
        <path className="os-near" d="M90 224C130 208 168 226 208 220S276 204 310 214V274H90Z" />
      </g>
      <rect className="os-sill" x="-1600" y="268" width="3600" height="40" />
      <rect className="os-lip" x="-1600" y="268" width="3600" height="5" />
      <g className="os-things">
        <path d="M45 269L52 246C68 240 86 242 97 250C108 242 126 240 142 246L149 269Z" fill="#4e7565" />
        <path d="M54 264L59 241C72 235 88 237 97 245C106 237 122 235 135 241L140 264C124 258 107 260 97 267C87 260 70 258 54 264Z" fill="#fbf5e8" />
        <path
          d="M97 246V266M66 247C74 244 82 245 89 249M64 254C73 251 82 252 89 256M105 249C112 245 120 244 128 247M105 256C112 252 121 251 130 254"
          fill="none"
          stroke="#1d2320"
          strokeOpacity=".3"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <g transform="rotate(6 305 266)">
          <rect x="276" y="192" width="60" height="74" rx="5" fill="#fbf5e8" />
          <path d="M298 209H325M298 229H320M298 249H323" stroke="#1d2320" strokeOpacity=".3" strokeWidth="2" strokeLinecap="round" />
          <circle cx="287" cy="209" r="4" fill="none" stroke="#1d2320" strokeOpacity=".35" strokeWidth="1.4" />
          <circle cx="287" cy="249" r="4" fill="none" stroke="#1d2320" strokeOpacity=".35" strokeWidth="1.4" />
          <circle cx="287" cy="229" r="6.5" fill="#2f5d50" />
          <path d="M284 229L286.4 231.4L290.4 226.6" fill="none" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </g>
      <circle cx="200" cy="228" r="64" fill="url(#os-glow)" />
      <path d="M164 247H236C234 263 220 270 200 270S166 263 164 247Z" fill="#b04a2e" />
      <ellipse cx="200" cy="247" rx="36" ry="6" fill="#8d3a23" />
      <path d="M178 258H178.1M189 261H189.1M200 262H200.1M211 261H211.1M222 258H222.1" stroke="#f0a860" strokeWidth="3.4" strokeLinecap="round" />
      <g className="os-flame">
        <path d="M200 202C213 220 215 231 210 240C206 247 194 247 190 240C185 231 187 220 200 202Z" fill="#e8955a" />
        <path d="M200 217C207 228 208 234 205 240C203 244 197 244 195 240C192 234 193 228 200 217Z" fill="#fff0c9" />
      </g>
    </svg>
  )
}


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
        purpose="Short programs for the times of year that weigh the most. One new step opens each day you come back, and a missed day never locks anything."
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
        <div className="grid gap-6 md:grid-cols-3">
          {sorted.map((p, i) => {
            let s = stateOf(p.id, all)
            return (
              <Reveal key={p.id} delay={i * 0.08}>
                <Link to={`/programs/${p.id}`} className="card group relative flex h-full flex-col overflow-hidden !p-0 text-ink no-underline">
                  <div className="relative grid h-52 place-items-center overflow-hidden" style={{ background: p.bg }}>
                    <ProgramArt id={p.id} className="h-48 w-48 transition-transform duration-700 group-hover:scale-[1.06]" />
                    {now.includes(p) && (
                      <span className="absolute left-4 top-4 rounded-full bg-surface/90 px-3 py-1 font-mono text-[0.7rem] uppercase tracking-[0.14em] text-accent backdrop-blur">
                        in season
                      </span>
                    )}
                    {s.started && <ProgressRing done={s.done} total={s.total} colour={p.fg} />}
                  </div>
                  <div className="flex flex-1 flex-col p-6 sm:p-7">
                    <h2 className="text-[2rem] leading-tight">
                      <Accented text={p.title} accent={p.accent} />
                    </h2>
                    <p className="mt-2 text-muted">{p.short}</p>
                    <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.85rem] text-muted">
                      <span className="flex items-center gap-1.5">
                        <Footprints size={14} aria-hidden />
                        {`${p.steps.length} steps`}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock size={14} aria-hidden />
                        {`About ${p.mins} minutes a day`}
                      </span>
                    </p>
                    <div className="mt-auto pt-6">
                      {s.started ? (
                        <>
                          <Dots p={p} done={s.done} />
                          <p className="mt-3 flex items-center gap-2 text-[0.95rem]">
                            {s.finished ? (
                              'Finished. Well done.'
                            ) : s.openToday ? (
                              <>
                                {'Today’s step is ready '}
                                <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                              </>
                            ) : (
                              'Done for today. Next step tomorrow.'
                            )}
                          </p>
                        </>
                      ) : (
                        <span className="inline-flex items-center gap-2 text-accent">
                          {'Have a look '}
                          <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              </Reveal>
            )
          })}
        </div>
        <Reveal>
          <section className="card grid gap-6 p-6 sm:grid-cols-4 sm:p-8" aria-labelledby="how-h">
            <h2 id="how-h" className="text-[1.9rem] leading-tight sm:col-span-1">
              <Accented text="How they" accent="work" />
            </h2>
            {([
              [CalendarDays, 'One step a day', 'A new step opens each day you come back. Finish it and the next one waits for tomorrow.'],
              [Leaf, 'No falling behind', 'Miss a few days and nothing locks or resets. You pick up exactly where you left off.'],
              [Sprout, 'It all counts', 'Every step counts as practice, keeps your flame lit and helps your garden grow.'],
            ] as const).map(([Icon, t, d], k) => (
              <motion.div
                key={t}
                initial={{ opacity: 0, transform: 'translateY(10px)' }}
                whileInView={{ opacity: 1, transform: 'translateY(0px)' }}
                viewport={{ once: true }}
                transition={{ delay: k * 0.1, duration: 0.6, ease: EXHALE }}
              >
                <span className="grid size-10 place-items-center rounded-2xl bg-accent/12 text-accent">
                  <Icon size={18} aria-hidden />
                </span>
                <p className="mt-3 font-semibold">{t}</p>
                <p className="mt-1 text-[0.92rem] text-muted">{d}</p>
              </motion.div>
            ))}
          </section>
        </Reveal>
      </div>
    </div>
  )
}

function ProgressRing({ done, total, colour }: { done: number; total: number; colour: string }) {
  const R = 18, C = 2 * Math.PI * R
  return (
    <span className="absolute right-4 top-4 grid size-12 place-items-center rounded-full bg-black/10 backdrop-blur" role="img" aria-label={`${done} of ${total} steps done`}>
      <svg viewBox="0 0 44 44" className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx="22" cy="22" r={R} fill="none" stroke={colour} strokeOpacity=".25" strokeWidth="4" />
        <motion.circle cx="22" cy="22" r={R} fill="none" stroke={colour} strokeWidth="4" strokeLinecap="round" strokeDasharray={C}
          initial={{ strokeDashoffset: C }} whileInView={{ strokeDashoffset: C * (1 - done / total) }} viewport={{ once: true }} transition={{ duration: 1, ease: EXHALE }} />
      </svg>
      <span className="font-mono text-[0.68rem]" style={{ color: colour }}>{`${done}/${total}`}</span>
    </span>
  )
}

function Dots({ p, done, current }: { p: Program; done: number; current?: number }) {
  return (
    <ol className="flex flex-wrap gap-1.5" aria-label={`${done} of ${p.steps.length} steps done`}>
      {p.steps.map((_, k) => (
        <li key={k} className={`size-2.5 rounded-full border transition-colors duration-500 ${k < done ? 'border-transparent' : k === current ? 'border-accent' : 'border-line'}`} style={{ background: k < done ? p.colour : undefined }} />
      ))}
    </ol>
  )
}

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
  const shown = view ?? (s.next ?? p.steps.length - 1)
  const step = p.steps[shown]
  const isToday = shown === s.next && s.openToday
  const locked = shown === s.next && !s.openToday
  const note = notes[p.id]?.[shown] ?? ''
  const setNote = (v: string) => { const n = { ...notes, [p.id]: { ...(notes[p.id] ?? {}), [shown]: v.slice(0, 280) } }; setNotes(n); local.set('program-notes', n) }
  // the little to-do ticks are only for the moment
  const [ticks, setTicks] = useState<number[]>([])
  useEffect(() => { setTicks([]) }, [shown])

  const done = () => { finishStep(p.id); buzz('done'); setJust(true); setView(null) }
  const words = p.title.split(' ')

  return (
    <div className="min-h-full">
      {/* the program's own colour field, like the rooms */}
      <section data-tone={darkField(p.fg) ? 'dark' : 'light'} className="relative overflow-hidden" style={{ background: p.bg, color: p.fg }}>
        <div className="mx-auto grid max-w-[84rem] items-end gap-8 px-5 pt-28 pb-12 sm:pt-36 lg:grid-cols-[1.3fr_0.7fr] lg:pb-16">
          <div>
            <Link to="/programs" className="tap inline-flex items-center gap-2 no-underline opacity-80 hover:opacity-100" style={{ color: p.fg }}><ArrowLeft size={16} /> All programs</Link>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 0.8 }} transition={{ duration: 1 }} className="mt-6 font-mono text-[0.72rem] uppercase tracking-[0.16em]">{`Program · ${p.steps.length} steps · ${p.who}`}</motion.p>
            <h1 className="mt-3 text-[3.2rem] leading-[0.95] sm:text-[5rem] lg:text-[6rem]">
              <SplitText delay={0.1} words={[...words, [p.accent, 'ital']]} />
            </h1>
            <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 0.9, y: 0 }} transition={{ delay: 0.5, duration: 1, ease: EXHALE }} className="mt-5 max-w-[56ch] text-[1.12rem]">{p.long}</motion.p>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }} className="mt-6 flex flex-wrap gap-2 text-[0.85rem]">
              {([[Footprints, `${p.steps.length} steps`], [Clock, `About ${p.mins} minutes a day`], [CalendarDays, 'One opens each day you come back']] as const).map(([Icon, t]) => (
                <span key={t} className="flex items-center gap-1.5 rounded-full px-3.5 py-1.5" style={{ background: 'color-mix(in oklab, currentColor 12%, transparent)' }}><Icon size={14} aria-hidden />{t}</span>
              ))}
            </motion.div>
          </div>
          <motion.div initial={{ opacity: 0, scale: 0.9, rotate: -6 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ duration: 1.4, ease: EXHALE, delay: 0.2 }}
            className="mx-auto size-52 sm:size-64 lg:size-72"><ProgramArt id={p.id} className="h-full w-full" /></motion.div>
        </div>
        <svg viewBox="0 0 1440 60" preserveAspectRatio="none" className="block h-10 w-full sm:h-14" aria-hidden="true">
          <path d="M0 60 V30 C 240 0 480 0 720 26 S 1200 56 1440 22 V60 Z" fill="var(--bg)" />
        </svg>
      </section>

      <div className="mx-auto max-w-[60rem] space-y-8 px-5 pb-24 pt-6">
        {p.safety && (
          <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#b04a2e]/30 bg-[#b04a2e]/8 px-5 py-4 text-[0.95rem]">
            <span className="flex-1">{p.safety}</span>
            <button type="button" onClick={open} className="btn h-10 bg-[#b04a2e] px-4 text-white"><Phone size={15} /> Get help now</button>
          </div>
        )}

        {s.started && (
          <div className="-mb-4 flex items-baseline justify-between gap-4">
            <p className="label">your path</p>
            <p className="font-mono text-[0.8rem] text-muted">{s.finished ? `all ${s.total} steps done` : `step ${Math.min(s.done + 1, s.total)} of ${s.total}`}</p>
          </div>
        )}
        <Journey p={p} done={s.done} current={s.started && !s.finished ? s.next : null} view={view} onView={(k) => { setView(k === s.next ? null : k); buzz('tick') }} />

        {!s.started ? (
          <Reveal>
            <section className="card p-6 sm:p-8">
              <p className="label">{`${p.steps.length} steps · one each day you come back`}</p>
              <ol className="mt-5 grid gap-x-8 gap-y-2.5 sm:grid-cols-2">
                {p.steps.map((x, k) => <li key={k} className="flex gap-3 text-[0.98rem]"><span className="w-6 shrink-0 font-mono text-[0.8rem] leading-7" style={{ color: `color-mix(in oklab, ${p.colour} 65%, var(--ink))` }}>{String(k + 1).padStart(2, '0')}</span><span className="leading-7">{x.t}</span></li>)}
              </ol>
              <button type="button" onClick={() => { start(p.id); buzz('tick') }} className="btn btn-accent mt-7 h-14 px-7">Start step one</button>
            </section>
          </Reveal>
        ) : (
          <AnimatePresence mode="wait">
            {s.finished && view === null ? (
              <motion.section key="fin" initial={{ opacity: 0, transform: 'translateY(16px)' }} animate={{ opacity: 1, transform: 'translateY(0px)' }} exit={{ opacity: 0 }} transition={{ duration: 0.6, ease: EXHALE }}
                className="card relative overflow-hidden p-7 text-center sm:p-10">
                <PartyPopper className="mx-auto" style={{ color: p.colour }} size={30} aria-hidden />
                <h2 className="mt-4 text-[2.2rem]"><Accented text="You finished" accent={`${p.title.toLowerCase()} ${p.accent}`} /></h2>
                <p className="mx-auto mt-3 max-w-[46ch] text-muted">Every step was a choice to look after yourself. Tap any stone on the path above to read a step again whenever you need it.</p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button type="button" onClick={() => { start(p.id); buzz('tick') }} className="btn">Start again</button>
                  <Link to="/programs" className="btn btn-accent no-underline">See other programs</Link>
                </div>
              </motion.section>
            ) : (
              <motion.section key={`${shown}-${locked}`} initial={{ opacity: 0, transform: reduce ? 'none' : 'translateY(18px)' }} animate={{ opacity: 1, transform: 'translateY(0px)' }}
                exit={{ opacity: 0, transform: reduce ? 'none' : 'translateY(-10px)' }} transition={{ duration: 0.55, ease: EXHALE }} className="card relative overflow-hidden !p-0" aria-labelledby="step-h">
                <div className="h-1.5" style={{ background: p.colour }} />
                <div className="p-6 sm:p-9">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="label">{isToday ? 'today’s step' : locked ? 'tomorrow’s step' : `step ${shown + 1} · done`}</p>
                      <h2 id="step-h" className="mt-3 text-[2.1rem] leading-tight sm:text-[2.6rem]">{step.t}</h2>
                    </div>
                    <span className="serif shrink-0 text-[3.4rem] leading-none opacity-20" style={{ color: p.colour }} aria-hidden>{String(shown + 1).padStart(2, '0')}</span>
                  </div>
                  {locked ? (
                    <div className="mt-5">
                      <p className="flex items-center gap-2 text-muted"><Lock size={16} aria-hidden /> Opens tomorrow. Today’s step is done, so give it time to settle.</p>
                      {just && <Celebrate colour={p.colour} />}
                    </div>
                  ) : (
                    <>
                      <p className="mt-3 max-w-[60ch] text-[1.08rem] text-muted">{step.why}</p>
                      <p className="label mt-7">what to do</p>
                      <ul className="mt-3 space-y-1">
                        {step.do.map((d, k) => {
                          const on = ticks.includes(k)
                          return (
                            <motion.li key={k} initial={{ opacity: 0, transform: 'translateX(-10px)' }} animate={{ opacity: 1, transform: 'translateX(0px)' }} transition={{ delay: 0.2 + k * 0.1, duration: 0.5, ease: EXHALE }}>
                              <button type="button" role="checkbox" aria-checked={on} onClick={() => { setTicks((t) => (on ? t.filter((x) => x !== k) : [...t, k])); buzz('tick') }}
                                className="flex w-full items-start gap-3 rounded-2xl px-3 py-2.5 text-start text-[1.04rem] transition-colors hover:bg-bg/60">
                                <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border-2 transition-colors duration-300" style={{ borderColor: p.colour, background: on ? p.colour : 'transparent' }}>
                                  <AnimatePresence>{on && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}><Check size={14} color="#fff" strokeWidth={3} /></motion.span>}</AnimatePresence>
                                </span>
                                <span className={on ? 'text-muted line-through decoration-1' : ''}>{d}</span>
                              </button>
                            </motion.li>
                          )
                        })}
                      </ul>
                      <label className="mt-6 block">
                        <span className="label">a line for yourself · optional, stays on this device</span>
                        <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} placeholder="What came up for you today?"
                          className="mt-2 w-full resize-none rounded-2xl border border-line bg-bg/50 px-4 py-3 placeholder:text-muted/70 focus:border-accent focus:outline-none" />
                      </label>
                      <div className="mt-6 flex flex-wrap items-center gap-3">
                        {step.try && <TryIt t={step.try} />}
                        {isToday && <button type="button" onClick={done} className="btn btn-accent h-12 px-6"><Check size={17} /> Done for today</button>}
                        {view !== null && <button type="button" onClick={() => setView(null)} className="tap rounded-full px-4 py-2 text-[0.92rem] text-accent">Back to today</button>}
                      </div>
                    </>
                  )}
                </div>
              </motion.section>
            )}
          </AnimatePresence>
        )}

        <About p={p} />
        <MyNotes p={p} notes={notes[p.id] ?? {}} onView={(k) => { setView(k); buzz('tick'); scrollTo({ top: 0, behavior: 'smooth' }) }} />
        {s.started && <StopButton onStop={() => { leave(p.id); nav('/programs') }} />}
      </div>
    </div>
  )
}

/** The path through the program: a stone for each step. Done stones can be tapped to read again. */
function Journey({ p, done, current, view, onView }: { p: Program; done: number; current: number | null; view: number | null; onView: (k: number) => void }) {
  const n = p.steps.length, W = 920, H = 120
  const pts = useMemo(() => Array.from({ length: n }, (_, k) => { const t = n === 1 ? 0.5 : k / (n - 1); return [40 + t * (W - 80), H / 2 + Math.sin(t * Math.PI * 2.2) * 30] as const }), [n])
  const line = (to: number) => pts.slice(0, to).map(([x, y], k) => (k ? `L${x} ${y}` : `M${x} ${y}`)).join(' ')
  const reach = Math.min(done + (current !== null ? 1 : 0), n)
  return (
    <Reveal>
      <section aria-label="Your path through the program" tabIndex={0} className="overflow-x-auto rounded-xl [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-accent">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full min-w-[38rem]">
          <path d={line(n)} fill="none" stroke="var(--line)" strokeWidth="3" strokeDasharray="2 9" strokeLinecap="round" />
          {reach > 1 && <motion.path d={line(reach)} fill="none" stroke={p.colour} strokeWidth="3.5" strokeLinecap="round"
            initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.4, ease: EXHALE }} />}
          {pts.map(([x, y], k) => {
            const isDone = k < done, isNow = k === current, picked = view === k
            const can = isDone || isNow
            return (
              <g key={k} transform={`translate(${x} ${y})`} role={can ? 'button' : undefined} tabIndex={can ? 0 : undefined} aria-label={can ? `${k + 1}. ${p.steps[k].t}` : undefined}
                onClick={() => can && onView(k)} onKeyDown={(e) => { if (can && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onView(k) } }} className={can ? 'cursor-pointer outline-none' : undefined}>
                {isNow && <motion.circle r="20" fill={p.colour} initial={{ opacity: 0.35, scale: 0.8 }} animate={{ opacity: [0.35, 0, 0.35], scale: [0.8, 1.5, 0.8] }} transition={{ duration: 2.4, repeat: Infinity }} />}
                <motion.ellipse rx={picked ? 17 : 14} ry={picked ? 12 : 10} initial={{ opacity: 0, transform: 'scale(0.5)' }} whileInView={{ opacity: 1, transform: 'scale(1)' }} viewport={{ once: true }} transition={{ delay: 0.15 + k * 0.05 }}
                  fill={isDone ? p.colour : isNow ? 'var(--surface)' : 'var(--bg)'} stroke={isDone || isNow ? p.colour : 'var(--line)'} strokeWidth="2.5" />
                <text y="4" textAnchor="middle" fontSize="11" fontFamily="var(--font-mono, monospace)" fill={isDone ? '#fff' : 'currentColor'} opacity={isDone || isNow ? 1 : 0.5}>{k + 1}</text>
                <title>{p.steps[k].t}</title>
              </g>
            )
          })}
        </svg>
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

function About({ p }: { p: Program }) {
  const { open } = useHelp()
  return (
    <Reveal>
      <section className="grid gap-6 md:grid-cols-2" aria-label="About this program">
        <div className="card p-6 sm:p-7">
          <p className="label">who it is for</p>
          <ul className="mt-3 space-y-2">{p.forWho.map((w) => <li key={w} className="flex gap-3"><span className="mt-2 size-1.5 shrink-0 rounded-full" style={{ background: p.colour }} />{w}</li>)}</ul>
        </div>
        <div className="card p-6 sm:p-7">
          <p className="label">how it is built</p>
          <p className="mt-3">{p.based} <SourceTag ids={p.src} /></p>
          <p className="mt-3 text-[0.92rem] text-muted">These steps support you, they do not replace care from a professional. If things feel too heavy, <button type="button" onClick={open} className="text-accent underline underline-offset-4">talk to someone now</button>.</p>
        </div>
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
  const cls = 'btn h-12 px-5'
  if (t.reset) return <button type="button" onClick={reset} className={cls}>{t.t}</button>
  return <Link to={t.to ?? '/toolkit'} state={t.tool ? { tool: t.tool } : undefined} className={`${cls} no-underline`}>{t.t} <ArrowRight size={16} /></Link>
}
