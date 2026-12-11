import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowLeft, ArrowRight, Check, Lock, Phone, Sparkles } from 'lucide-react'
import { PageHeader } from '../components/PageHeader'
import { Reveal, EXHALE } from '../utils/motion'
import { useHelp } from '../components/HelpContext'
import { PROGRAMS, inSeason, programById, type Program, type Try } from '../data/programs'
import { finishStep, leave, start, stateOf, usePrograms } from '../services/programs'
import { Accented } from '../components/Accented'
import { buzz } from '../native'

export default function Programs() {
  const { id } = useParams()
  const p = id ? programById(id) : undefined
  return p ? <One p={p} /> : <List />
}

/* ── all programs ─────────────────────────────────────── */
function List() {
  const all = usePrograms()
  const now = inSeason()
  const sorted = [...PROGRAMS].sort((a, b) => Number(now.includes(b)) - Number(now.includes(a)))
  return (
    <div className="zone min-h-full">
      <PageHeader index="❖" label="Programs" title="A small step each day"
        purpose="Short programs for the times of year that weigh the most. One new step opens each day you come back, and a missed day never locks anything." />
      <div className="mx-auto grid max-w-[84rem] gap-6 px-5 pb-24 md:grid-cols-3">
        {sorted.map((p, i) => {
          const s = stateOf(p.id, all)
          return (
            <Reveal key={p.id} delay={i * 0.08}>
              <Link to={`/programs/${p.id}`} className="card group relative flex h-full flex-col overflow-hidden p-6 text-ink no-underline transition-transform duration-500 hover:-translate-y-1 sm:p-7">
                <span aria-hidden className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full opacity-15 blur-2xl transition-opacity duration-700 group-hover:opacity-30" style={{ background: p.colour }} />
                <div className="flex items-center justify-between gap-3">
                  <span className="grid size-12 place-items-center rounded-2xl text-[1.4rem] text-white" style={{ background: p.colour }} aria-hidden>{p.glyph}</span>
                  {now.includes(p) && <span className="rounded-full bg-accent/12 px-3 py-1 font-mono text-[0.72rem] uppercase tracking-[0.14em] text-accent">in season</span>}
                </div>
                <h2 className="mt-5 text-[2rem] leading-tight"><Accented text={p.title} accent={p.accent} /></h2>
                <p className="mt-2 text-muted">{p.short}</p>
                <p className="mt-1 text-[0.85rem] text-muted/80">{`${p.steps.length} steps · ${p.who}`}</p>
                <div className="mt-auto pt-6">
                  {s.started ? (
                    <>
                      <Dots p={p} done={s.done} />
                      <p className="mt-3 flex items-center gap-2 text-[0.95rem]">{s.finished ? 'Finished. Well done.' : s.openToday ? <>Today’s step is ready <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" /></> : 'Done for today. Next step tomorrow.'}</p>
                    </>
                  ) : <span className="inline-flex items-center gap-2 text-accent">Have a look <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" /></span>}
                </div>
              </Link>
            </Reveal>
          )
        })}
      </div>
    </div>
  )
}

function Dots({ p, done, current }: { p: Program; done: number; current?: number }) {
  return (
    <ol className="flex flex-wrap gap-1.5" aria-label={`${done} of ${p.steps.length} steps done`}>
      {p.steps.map((_, k) => (
        <motion.li key={k} initial={false} animate={{ backgroundColor: k < done ? p.colour : 'rgba(0,0,0,0)', scale: k === current ? 1.25 : 1 }}
          className={`size-2.5 rounded-full border ${k < done ? 'border-transparent' : k === current ? 'border-accent' : 'border-line'}`} />
      ))}
    </ol>
  )
}

/* ── one program ──────────────────────────────────────── */
function One({ p }: { p: Program }) {
  const all = usePrograms()
  const s = stateOf(p.id, all)
  const reduce = useReducedMotion()
  const nav = useNavigate()
  const { open } = useHelp()
  // which step is on screen: today's by default, or one already done that they tapped to reread
  const [view, setView] = useState<number | null>(null)
  const [just, setJust] = useState(false)
  const shown = view ?? (s.next ?? p.steps.length - 1)
  const step = p.steps[shown]
  const isToday = shown === s.next && s.openToday
  const locked = shown === s.next && !s.openToday

  const done = () => { finishStep(p.id); buzz('done'); setJust(true); setView(null) }

  return (
    <div className="zone min-h-full">
      <header className="mx-auto max-w-[56rem] px-5 pt-28 sm:pt-36">
        <Link to="/programs" className="tap inline-flex items-center gap-2 text-muted no-underline hover:text-ink"><ArrowLeft size={16} /> All programs</Link>
        <div className="mt-6 flex items-center gap-4">
          <motion.span initial={{ opacity: 0, transform: 'scale(0.6) rotate(-12deg)' }} animate={{ opacity: 1, transform: 'scale(1) rotate(0deg)' }} transition={{ duration: 0.8, ease: EXHALE }}
            className="grid size-14 place-items-center rounded-2xl text-[1.6rem] text-white" style={{ background: p.colour }} aria-hidden>{p.glyph}</motion.span>
          <h1 className="text-[2.6rem] leading-none sm:text-[3.6rem]"><Accented text={p.title} accent={p.accent} /></h1>
        </div>
        <p className="mt-5 max-w-[60ch] text-[1.08rem] text-muted">{p.long}</p>
      </header>

      <div className="mx-auto max-w-[56rem] space-y-6 px-5 pb-24 pt-8">
        {p.safety && (
          <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#b04a2e]/30 bg-[#b04a2e]/8 px-5 py-4 text-[0.95rem]">
            <span className="flex-1">{p.safety}</span>
            <button type="button" onClick={open} className="btn h-10 bg-[#b04a2e] px-4 text-white"><Phone size={15} /> Get help now</button>
          </div>
        )}

        {!s.started ? (
          <Reveal>
            <section className="card p-6 sm:p-8">
              <p className="label">{`${p.steps.length} steps · one each day you come back`}</p>
              <ol className="mt-5 grid gap-x-8 gap-y-2 sm:grid-cols-2">
                {p.steps.map((x, k) => <li key={k} className="flex gap-3 text-[0.98rem]"><span className="w-6 shrink-0 font-mono text-[0.8rem] leading-7 text-muted">{String(k + 1).padStart(2, '0')}</span><span className="leading-7">{x.t}</span></li>)}
              </ol>
              <button type="button" onClick={() => { start(p.id); buzz('tick') }} className="btn btn-accent mt-7 h-14 px-7">Start step one</button>
            </section>
          </Reveal>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <Dots p={p} done={s.done} current={s.next ?? undefined} />
              <p className="font-mono text-[0.8rem] text-muted">{s.finished ? `all ${s.total} steps done` : `step ${Math.min(s.done + 1, s.total)} of ${s.total}`}</p>
            </div>

            <AnimatePresence mode="wait">
              {s.finished && view === null ? (
                <motion.section key="fin" initial={{ opacity: 0, transform: 'translateY(16px)' }} animate={{ opacity: 1, transform: 'translateY(0px)' }} exit={{ opacity: 0 }} transition={{ duration: 0.6, ease: EXHALE }}
                  className="card relative overflow-hidden p-7 text-center sm:p-10">
                  <Sparkles className="mx-auto text-accent" size={30} aria-hidden />
                  <h2 className="mt-4 text-[2.2rem]"><Accented text="You finished" accent={`${p.title.toLowerCase()} ${p.accent}`} /></h2>
                  <p className="mx-auto mt-3 max-w-[46ch] text-muted">Every step was a choice to look after yourself. Tap any step above to read it again whenever you need it.</p>
                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <button type="button" onClick={() => { start(p.id); buzz('tick') }} className="btn">Start again</button>
                    <Link to="/programs" className="btn btn-accent no-underline">See other programs</Link>
                  </div>
                </motion.section>
              ) : (
                <motion.section key={`${shown}-${locked}`} initial={{ opacity: 0, transform: reduce ? 'none' : 'translateY(18px)' }} animate={{ opacity: 1, transform: 'translateY(0px)' }}
                  exit={{ opacity: 0, transform: reduce ? 'none' : 'translateY(-10px)' }} transition={{ duration: 0.55, ease: EXHALE }} className="card relative overflow-hidden p-6 sm:p-9"
                  aria-labelledby="step-h">
                  <span aria-hidden className="pointer-events-none absolute -left-16 -top-16 size-48 rounded-full opacity-10 blur-2xl" style={{ background: p.colour }} />
                  <p className="label">{isToday ? 'today’s step' : locked ? 'tomorrow’s step' : `step ${shown + 1} · done`}</p>
                  <h2 id="step-h" className="mt-3 text-[2.1rem] leading-tight sm:text-[2.6rem]">{step.t}</h2>
                  {locked ? (
                    <div className="mt-5">
                      <p className="flex items-center gap-2 text-muted"><Lock size={16} aria-hidden /> Opens tomorrow. Today’s step is done, so give it time to settle.</p>
                      {just && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="serif ital mt-4 text-[1.3rem] text-accent">Well done. See you tomorrow.</motion.p>}
                    </div>
                  ) : (
                    <>
                      <p className="mt-3 max-w-[60ch] text-[1.08rem] text-muted">{step.why}</p>
                      <ul className="mt-6 space-y-3">
                        {step.do.map((d, k) => (
                          <motion.li key={k} initial={{ opacity: 0, transform: 'translateX(-10px)' }} animate={{ opacity: 1, transform: 'translateX(0px)' }} transition={{ delay: 0.2 + k * 0.1, duration: 0.5, ease: EXHALE }}
                            className="flex gap-3 text-[1.05rem]"><span className="mt-2.5 size-2 shrink-0 rounded-full" style={{ background: p.colour }} />{d}</motion.li>
                        ))}
                      </ul>
                      <div className="mt-7 flex flex-wrap items-center gap-3">
                        {step.try && <TryIt t={step.try} />}
                        {isToday && <button type="button" onClick={done} className="btn btn-accent h-12 px-6"><Check size={17} /> Done for today</button>}
                      </div>
                    </>
                  )}
                </motion.section>
              )}
            </AnimatePresence>

            {/* earlier steps, to reread */}
            {s.done > 0 && (
              <section aria-label="Steps so far">
                <p className="label">steps so far</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {p.steps.slice(0, s.done).map((x, k) => (
                    <button key={k} type="button" onClick={() => { setView(view === k ? null : k); buzz('tick') }} aria-pressed={view === k}
                      className={`tap rounded-full border px-4 py-2 text-[0.9rem] transition-colors ${view === k ? 'border-transparent bg-ink text-surface' : 'border-line hover:border-accent'}`}>
                      <span>{`${k + 1}.`}</span> <span>{x.t}</span>
                    </button>
                  ))}
                  {view !== null && <button type="button" onClick={() => setView(null)} className="tap rounded-full px-4 py-2 text-[0.9rem] text-accent">Back to today</button>}
                </div>
              </section>
            )}
            <StopButton onStop={() => { leave(p.id); nav('/programs') }} />
          </>
        )}
      </div>
    </div>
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
