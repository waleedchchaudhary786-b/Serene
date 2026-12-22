/* "Your November": the story of a month in cards you tap through, ending with an intention to carry forward
   and a picture to share. The picture shows only which days you showed up and a few counts, never moods or words. */
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, useReducedMotion } from 'motion/react'
import { motion } from '../../utils/loop'
import { ChevronLeft, ChevronRight, Download, Moon, Share2, X } from 'lucide-react'
import { KINDS } from '../../services/practice'
import { INTENTIONS, MONTHS, SHIFT_T, intentionFor, lightWord, recap, setIntention, type Recap as R, type Day } from '../../services/mirror'
import { gardenFor } from '../../services/garden'
import { GardenScene } from '../garden/GardenScene'
import { buzz } from '../../native'
import { EXHALE } from '../../utils/motion'

const SLIDE_MS = 7000
// each card has its own light: deep night blue, sage, clay, dusk, moss, ink
const BG = [
  'radial-gradient(120% 80% at 80% 10%, #33507a 0%, #1d2b45 55%, #141d30 100%)',
  'radial-gradient(120% 80% at 20% 0%, #3f7563 0%, #2f5d50 50%, #1f4036 100%)',
  'radial-gradient(120% 80% at 80% 0%, #9a603c 0%, #7a4a2e 55%, #5a341f 100%)',
  'radial-gradient(120% 90% at 50% 0%, #e59a6a 0%, #8a5a6e 40%, #2d2f52 100%)',
  'radial-gradient(120% 80% at 30% 0%, #4d6e4f 0%, #2f4a3c 55%, #1f3329 100%)',
  'radial-gradient(120% 80% at 70% 0%, #3a4552 0%, #1d2320 60%, #121614 100%)',
]
const ACC = '#f7c27a'
const WD = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const ord = (n: number) => (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th')
const lightColour = (v: number) => (v >= 7.5 ? '#f0a04b' : v >= 5.5 ? '#e9c27a' : v >= 3.5 ? '#9fb3a8' : '#6d7f94')

export function RecapStory({ year, month, onClose }: { year: number; month: number; onClose: () => void }) {
  const r = useMemo(() => recap(year, month), [year, month])
  const reduce = !!useReducedMotion()
  const slides = useMemo(() => buildSlides(r), [r])
  const [i, setI] = useState(0)
  const [held, setHeld] = useState(false)
  const go = useCallback((d: number) => { setI((x) => { const n = x + d; if (n >= slides.length) { onClose(); return x } return Math.max(0, n) }); buzz('tick') }, [slides.length, onClose])

  // moves on by itself, unless held, on the last card, or with reduced motion
  const [p, setP] = useState(0)
  const pRef = useRef(0)
  useEffect(() => { pRef.current = 0; setP(0) }, [i])
  useEffect(() => {
    if (reduce || held || i === slides.length - 1) return
    let raf = 0, last = performance.now()
    const tick = (t: number) => {
      const dt = t - last; last = t
      pRef.current = Math.min(1, pRef.current + dt / SLIDE_MS); setP(pRef.current)
      if (pRef.current >= 1) { go(1); return }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [i, held, reduce, go, slides.length])
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1) }
    addEventListener('keydown', k); const o = document.body.style.overflow; document.body.style.overflow = 'hidden'
    return () => { removeEventListener('keydown', k); document.body.style.overflow = o }
  }, [go, onClose])

  return createPortal(
    <motion.div role="dialog" aria-modal="true" aria-label={`Your ${r.name}`} className="fixed inset-0 z-[90] grid place-items-center bg-[#0d1210]/80 p-0 backdrop-blur-md sm:p-6"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
      <motion.div className="relative h-full w-full overflow-hidden text-[#fbf6ee] shadow-[0_40px_120px_-30px_rgba(0,0,0,0.7)] sm:h-[min(92vh,48rem)] sm:max-w-[28rem] sm:rounded-[2rem]"
        initial={{ transform: 'translateY(30px) scale(0.96)' }} animate={{ transform: 'translateY(0px) scale(1)' }} transition={{ duration: 0.6, ease: EXHALE }}
        onPointerDown={() => setHeld(true)} onPointerUp={() => setHeld(false)} onPointerCancel={() => setHeld(false)} onPointerLeave={() => setHeld(false)}>
        {/* the backgrounds cross-fade from card to card */}
        <AnimatePresence initial={false}>
          <motion.div key={i % BG.length} className="absolute inset-0" style={{ background: BG[i % BG.length] }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.9 }} />
        </AnimatePresence>
        <Motes reduce={reduce} />

        {/* progress */}
        <div className="absolute inset-x-4 top-[calc(0.9rem+env(safe-area-inset-top))] z-20 flex gap-1.5" aria-hidden>
          {slides.map((_, k) => (
            <span key={k} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/25">
              <span className="block h-full origin-left rounded-full bg-white" style={{ transform: `scaleX(${k < i ? 1 : k > i ? 0 : reduce || i === slides.length - 1 ? 1 : p})` }} />
            </span>
          ))}
        </div>
        <div className="absolute inset-x-4 top-[calc(1.7rem+env(safe-area-inset-top))] z-30 flex items-center justify-between">
          <span className="font-mono text-[0.68rem] uppercase tracking-[0.22em] text-white/55">{`Serene · ${r.name} ${r.year}`}</span>
          <button type="button" onClick={onClose} aria-label="Close" className="grid size-10 place-items-center rounded-full bg-white/10 text-white backdrop-blur"><X size={18} /></button>
        </div>

        {/* tap the left or right side to move, like a story */}
        <button type="button" aria-label="Previous" onClick={() => go(-1)} className="absolute inset-y-0 left-0 z-10 w-1/3 cursor-w-resize" />
        <button type="button" aria-label="Next" onClick={() => go(1)} className="absolute inset-y-0 right-0 z-10 w-2/3 cursor-e-resize" />

        <AnimatePresence mode="wait">
          <motion.div key={i} className="pointer-events-none absolute inset-0 z-[15] flex flex-col justify-center px-7 pb-24 pt-24 sm:px-9"
            initial={{ opacity: 0, transform: reduce ? 'none' : 'translateY(24px)' }} animate={{ opacity: 1, transform: 'translateY(0px)' }}
            exit={{ opacity: 0, transform: reduce ? 'none' : 'translateY(-16px)' }} transition={{ duration: 0.55, ease: EXHALE }}>
            {slides[i]}
          </motion.div>
        </AnimatePresence>

        <div className="absolute inset-x-0 bottom-[calc(1.2rem+env(safe-area-inset-bottom))] z-20 flex items-center justify-between px-5">
          <button type="button" onClick={() => go(-1)} disabled={i === 0} aria-label="Previous card" className="grid size-11 place-items-center rounded-full bg-white/10 disabled:opacity-0"><ChevronLeft size={20} /></button>
          {i === slides.length - 1 ? <ShareButton r={r} /> : <span className="font-mono text-[0.72rem] tracking-[0.2em] text-white/60">{`${i + 1} / ${slides.length}`}</span>}
          <button type="button" onClick={() => go(1)} aria-label={i === slides.length - 1 ? 'Close' : 'Next card'} className="grid size-11 place-items-center rounded-full bg-white/10"><ChevronRight size={20} /></button>
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  )
}

/** Slow points of light drifting up behind the cards. */
function Motes({ reduce }: { reduce: boolean }) {
  if (reduce) return null
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {Array.from({ length: 14 }, (_, k) => (
        <motion.span key={k} className="absolute size-1.5 rounded-full bg-white" style={{ left: `${(k * 37) % 100}%`, bottom: '-2%' }}
          animate={{ y: [0, -900], opacity: [0, 0.5, 0] }} transition={{ duration: 14 + (k % 5) * 3, repeat: Infinity, delay: k * 1.3, ease: 'linear' }} />
      ))}
    </div>
  )
}

/* ── pieces the cards are made of ─────────────────────── */
const Small = ({ children }: { children: ReactNode }) => <p className="mt-4 max-w-[27ch] text-[1.1rem] leading-snug text-white/85">{children}</p>
const Kicker = ({ children }: { children: ReactNode }) => <p className="mb-5 font-mono text-[0.72rem] uppercase tracking-[0.24em] text-white/60">{children}</p>
const Rise = ({ d = 0, children }: { d?: number; children: ReactNode }) => (
  <motion.div initial={{ opacity: 0, transform: 'translateY(16px)' }} animate={{ opacity: 1, transform: 'translateY(0px)' }} transition={{ delay: d, duration: 0.7, ease: EXHALE }}>{children}</motion.div>
)
function Count({ to, ms = 1200 }: { to: number; ms?: number }) {
  const reduce = useReducedMotion()
  const [n, setN] = useState(reduce ? to : 0)
  useEffect(() => {
    if (reduce) return
    let raf = 0; const t0 = performance.now()
    const step = (t: number) => { const k = Math.min(1, (t - t0) / ms); setN(Math.round(to * (1 - Math.pow(1 - k, 3)))); if (k < 1) raf = requestAnimationFrame(step) }
    raf = requestAnimationFrame(step); return () => cancelAnimationFrame(raf)
  }, [to, ms, reduce])
  return <>{n.toLocaleString('en')}</>
}

function buildSlides(r: R) {
  const nextM = (r.month + 1) % 12, nextY = r.month === 11 ? r.year + 1 : r.year, next = MONTHS[nextM]
  const s: ReactNode[] = []
  s.push(<Cover key="cover" r={r} />)
  if (r.showedUp >= 1) s.push(<Calendar key="cal" r={r} />)
  if (r.checkIns >= 3) s.push(<Shape key="shape" r={r} />)
  if (r.lightest) s.push(<Lightest key="best" d={r.lightest} />)
  if (r.topKinds.length) s.push(<Did key="did" r={r} />)
  if (r.nights >= 3 || r.shifts >= 3 || r.programSteps > 0) s.push(<Care key="care" r={r} />)
  const g = gardenFor(new Date(r.year, r.month + 1, 0)), before = gardenFor(new Date(r.year, r.month, 0))
  if (g.days > 0) s.push(<GardenSlide key="garden" grown={g.plants.length - before.plants.length} g={g} />)
  s.push(<Intention key="int" y={nextY} m={nextM} next={next} />)
  return s
}

function Cover({ r }: { r: R }) {
  return (
    <div>
      {/* a sun rising behind the title */}
      <motion.div aria-hidden className="pointer-events-none absolute -right-16 top-24 size-64 rounded-full" initial={{ opacity: 0, transform: 'translateY(60px)' }} animate={{ opacity: 1, transform: 'translateY(0px)' }}
        transition={{ duration: 1.6, ease: EXHALE }} style={{ background: 'radial-gradient(closest-side, rgba(249,181,46,0.55), rgba(249,181,46,0.15) 60%, transparent)' }} />
      <Kicker>{r.complete ? 'your month on Serene' : 'your month so far'}</Kicker>
      <Rise><p className="serif text-[3rem] leading-none">Your</p></Rise>
      <p className="serif ital mt-1 text-[5rem] leading-[0.95] sm:text-[5.6rem]" style={{ color: ACC }}>
        <span className="sr-only">{r.name}</span>
        {r.name.split('').map((ch, k) => (
          <motion.span key={k} className="inline-block" data-no-tr aria-hidden initial={{ opacity: 0, transform: 'translateY(0.4em) rotate(6deg)' }} animate={{ opacity: 1, transform: 'translateY(0em) rotate(0deg)' }}
            transition={{ delay: 0.15 + k * 0.05, duration: 0.7, ease: EXHALE }}>{ch}</motion.span>
        ))}
      </p>
      <Rise d={0.7}><Small>{r.showedUp === 0 ? 'A quiet month here. That is allowed too.' : `You showed up on ${r.showedUp} ${r.showedUp === 1 ? 'day' : 'days'}. Let’s look back at them together.`}</Small></Rise>
    </div>
  )
}

/** The month as a calendar that fills itself in: colour for how it felt, a ring for days you practised. */
function Calendar({ r }: { r: R }) {
  const first = new Date(r.year, r.month, 1), lead = (first.getDay() + 6) % 7, total = new Date(r.year, r.month + 1, 0).getDate()
  return (
    <div>
      <Kicker>your month in colour</Kicker>
      <Rise><p className="serif text-[2.3rem] leading-tight">{`${r.showedUp} ${r.showedUp === 1 ? 'day' : 'days'} with you in them`}</p></Rise>
      <div className="mt-6 grid grid-cols-7 gap-1.5 font-mono text-[0.62rem] text-white/50">
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, k) => <span key={k} className="text-center">{d}</span>)}
        {Array.from({ length: lead }, (_, k) => <span key={`l${k}`} />)}
        {Array.from({ length: total }, (_, k) => {
          const d = r.days[k]
          return (
            <motion.span key={k} initial={{ opacity: 0, transform: 'scale(0.4)' }} animate={{ opacity: 1, transform: 'scale(1)' }} transition={{ delay: 0.3 + k * 0.035, duration: 0.4, ease: EXHALE }}
              className={`grid aspect-square place-items-center rounded-full ${d?.kinds.length ? 'ring-2 ring-white/80' : ''}`}
              style={{ background: d?.light != null ? lightColour(d.light) : 'rgba(255,255,255,0.08)', color: d?.light != null ? '#1d2320' : undefined }}>{k + 1}</motion.span>
          )
        })}
      </div>
      <Rise d={1.6}><p className="mt-5 text-[0.85rem] text-white/60">Colour for how a day felt, a ring for the days you practised.</p></Rise>
    </div>
  )
}

function Shape({ r }: { r: R }) {
  return (
    <div>
      <Kicker>how it felt</Kicker>
      <Rise><p className="serif text-[2.5rem] leading-tight"><span>{`Your ${r.name} felt`}</span> <span className="ital" style={{ color: ACC }}>{lightWord(r.lightAvg!)}</span></p></Rise>
      <Rise d={0.2}><MoodLine r={r} /></Rise>
      <Rise d={0.5}><Small>{r.firstHalf !== null && r.secondHalf !== null && Math.abs(r.secondHalf - r.firstHalf) >= 1
        ? (r.secondHalf > r.firstHalf ? 'The second half of the month felt lighter than the first.' : 'The second half got heavier. That is worth being gentle about.')
        : r.lightestWeek !== null ? `Week ${r.lightestWeek + 1} was your lightest.` : `From ${r.checkIns} check-ins.`}</Small></Rise>
    </div>
  )
}

function Lightest({ d }: { d: Day }) {
  const did = [...new Set(d.kinds.map((k) => KINDS[k].label))].slice(0, 3)
  return (
    <div>
      <Kicker>your lightest day</Kicker>
      <Rise><p className="serif text-[4.6rem] leading-none" style={{ color: ACC }}>{`${d.date.getDate()}${ord(d.date.getDate())}`}</p></Rise>
      <Rise d={0.15}><p className="serif mt-2 text-[2rem] leading-tight">{WD[d.date.getDay()]}</p></Rise>
      <Rise d={0.4}><Small>{did.length ? 'That day you made time for' : 'A day that simply felt lighter. Those count too.'}</Small></Rise>
      {did.length > 0 && <Rise d={0.55}><div className="mt-3 flex flex-wrap gap-2">{did.map((k) => <span key={k} className="rounded-full bg-white/12 px-3 py-1.5 text-[0.9rem]">{k}</span>)}</div></Rise>}
      <Rise d={0.7}><p className="mt-5 text-[0.95rem] text-white/65">What was different about it? Small things often matter most.</p></Rise>
    </div>
  )
}

function Did({ r }: { r: R }) {
  const top = r.topKinds[0]?.n || 1
  return (
    <div>
      <Kicker>what you did</Kicker>
      <Rise><p className="serif text-[4.6rem] leading-none"><Count to={r.points} /></p></Rise>
      <Rise d={0.1}><p className="mt-1 text-white/70">points from small practices</p></Rise>
      <ol className="mt-7 space-y-4">
        {r.topKinds.map((k, n) => (
          <motion.li key={k.kind} initial={{ opacity: 0, transform: 'translateX(-14px)' }} animate={{ opacity: 1, transform: 'translateX(0px)' }} transition={{ delay: 0.35 + n * 0.15, duration: 0.6, ease: EXHALE }}>
            <div className="flex items-baseline gap-3 text-[1.1rem]"><span className="font-mono text-[0.78rem] text-white/55">{`0${n + 1}`}</span><span className="flex-1">{KINDS[k.kind].label}</span><span className="font-mono text-white/70">{`${k.n}×`}</span></div>
            <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-white/12">
              <motion.span className="block h-full origin-left rounded-full" style={{ background: ACC }} initial={{ transform: 'scaleX(0)' }} animate={{ transform: `scaleX(${k.n / top})` }} transition={{ delay: 0.6 + n * 0.15, duration: 0.9, ease: EXHALE }} />
            </span>
          </motion.li>
        ))}
      </ol>
      {r.bestRun >= 2 && <Rise d={1}><Small>{`Your longest run was ${r.bestRun} days in a row.`}</Small></Rise>}
    </div>
  )
}

function Care({ r }: { r: R }) {
  const moons = r.sleepAvg ? Math.round(r.sleepAvg) : 0
  return (
    <div>
      <Kicker>looking after yourself</Kicker>
      {r.nights >= 3 && (
        <Rise>
          <p className="serif text-[4.4rem] leading-none">{r.sleepAvg}<span className="text-[2rem]"> h</span></p>
          <p className="mt-1 text-white/70">{`average sleep across ${r.nights} nights you logged`}</p>
          <div className="mt-4 flex gap-1.5" aria-hidden>
            {Array.from({ length: 9 }, (_, k) => (
              <motion.span key={k} initial={{ opacity: 0, transform: 'translateY(6px)' }} animate={{ opacity: k < moons ? 1 : 0.25, transform: 'translateY(0px)' }} transition={{ delay: 0.3 + k * 0.08 }}>
                <Moon size={18} fill={k < moons ? ACC : 'none'} color={k < moons ? ACC : '#fff'} />
              </motion.span>
            ))}
          </div>
        </Rise>
      )}
      {r.shifts >= 3 && <Rise d={0.35}><Small>{`You made ${r.shifts} small shifts.`}{r.topShift && SHIFT_T[r.topShift] ? <><br />{`Most often, ${SHIFT_T[r.topShift]}.`}</> : null}</Small></Rise>}
      {r.programSteps > 0 && <Rise d={0.55}><Small>{`You took ${r.programSteps} ${r.programSteps === 1 ? 'step' : 'steps'} in a program.`}</Small></Rise>}
    </div>
  )
}

function GardenSlide({ g, grown }: { g: ReturnType<typeof gardenFor>; grown: number }) {
  return (
    <div>
      <Kicker>your garden</Kicker>
      <Rise><p className="serif text-[2.4rem] leading-tight">{grown > 0 ? `It grew ${grown} new ${grown === 1 ? 'plant' : 'plants'}` : 'It kept growing'}</p></Rise>
      <Rise d={0.25}><div className="mt-6 overflow-hidden rounded-[1.4rem] ring-1 ring-white/15"><GardenScene g={g} compact time="dusk" /></div></Rise>
      <Rise d={0.5}><p className="mt-4 text-[0.95rem] text-white/65">{`${g.days} ${g.days === 1 ? 'day' : 'days'} of care so far, and none of it is ever lost.`}</p></Rise>
    </div>
  )
}

function Intention({ y, m, next }: { y: number; m: number; next: string }) {
  const [pick, setPick] = useState<string | null>(() => intentionFor(y, m))
  const choose = (t: string) => { const v = pick === t ? null : t; setPick(v); setIntention(y, m, v); buzz(v ? 'done' : 'tick') }
  return (
    <div>
      <Kicker>{`into ${next}`}</Kicker>
      <Rise><p className="serif text-[2.6rem] leading-tight">Every one of those days <span className="ital" style={{ color: ACC }}>counted.</span></p></Rise>
      <Rise d={0.25}><Small>{`Pick one thing to carry into ${next}. It will wait for you on your mirror.`}</Small></Rise>
      <div className="pointer-events-auto relative z-20 mt-5 flex flex-wrap gap-2">
        {INTENTIONS.map((t, k) => (
          <motion.button key={t} type="button" onClick={() => choose(t)} aria-pressed={pick === t}
            initial={{ opacity: 0, transform: 'translateY(8px)' }} animate={{ opacity: 1, transform: 'translateY(0px)' }} transition={{ delay: 0.4 + k * 0.06 }}
            className={`rounded-full border px-3.5 py-2 text-[0.9rem] transition-colors ${pick === t ? 'border-transparent bg-[#fbf6ee] text-[#1d2320]' : 'border-white/25 text-white/85 hover:border-white/60'}`}>{t}</motion.button>
        ))}
      </div>
      <Rise d={0.9}><p className="mt-5 text-[0.82rem] text-white/55">Sharing shows only your counts, never your moods or anything you wrote.</p></Rise>
    </div>
  )
}

/** The month's shape as a soft line, one point per day that was logged. */
function MoodLine({ r }: { r: R }) {
  const W = 320, H = 130, n = r.days.length || 1
  const pts = r.days.map((d, i) => (d.light === null ? null : [((i + 0.5) / n) * W, H - 12 - (d.light / 10) * (H - 24)] as const)).filter(Boolean) as (readonly [number, number])[]
  if (pts.length < 2) return null
  let d = `M${pts[0][0]} ${pts[0][1]}`
  for (let k = 1; k < pts.length; k++) { const [x0, y0] = pts[k - 1], [x1, y1] = pts[k], mx = (x0 + x1) / 2; d += ` C${mx} ${y0} ${mx} ${y1} ${x1} ${y1}` }
  const area = `${d} L${pts[pts.length - 1][0]} ${H} L${pts[0][0]} ${H} Z`
  return (
    <svg viewBox={`0 0 ${W} ${H + 18}`} className="mt-6 w-full" role="img" aria-label="How light each day felt across the month">
      <defs><linearGradient id="recapfill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={ACC} stopOpacity=".45" /><stop offset="1" stopColor={ACC} stopOpacity="0" /></linearGradient></defs>
      {[0.25, 0.5, 0.75].map((f) => <line key={f} x1="0" x2={W} y1={12 + f * (H - 24)} y2={12 + f * (H - 24)} stroke="#fff" strokeOpacity=".08" />)}
      <text x="0" y="10" fill="rgba(255,255,255,.5)" fontSize="9" fontFamily="var(--font-mono, monospace)">feels lighter</text>
      <text x="0" y={H} fill="rgba(255,255,255,.5)" fontSize="9" fontFamily="var(--font-mono, monospace)">feels heavier</text>
      <motion.path d={area} fill="url(#recapfill)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9, duration: 0.8 }} />
      <motion.path d={d} fill="none" stroke={ACC} strokeWidth="3" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.6, ease: EXHALE }} />
      {pts.map(([x, y], k) => <motion.circle key={k} cx={x} cy={y} r="3" fill="#fff" initial={{ opacity: 0 }} animate={{ opacity: 0.9 }} transition={{ delay: 0.4 + (k / pts.length) * 1.2 }} />)}
      <text x={W} y={H + 16} textAnchor="end" fill="rgba(255,255,255,.5)" fontSize="9" fontFamily="var(--font-mono, monospace)">{`days 1 to ${r.days.length}`}</text>
    </svg>
  )
}

/* ── the picture to share ─────────────────────────────── */
function ShareButton({ r }: { r: R }) {
  const [busy, setBusy] = useState(false)
  const act = async () => {
    setBusy(true); buzz('tick')
    try {
      const blob = await drawCard(r)
      const file = new File([blob], `serene-${r.name.toLowerCase()}-${r.year}.png`, { type: 'image/png' })
      if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], title: `My ${r.name} on Serene` }).catch(() => {})
      else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000) }
    } finally { setBusy(false) }
  }
  const canShare = typeof navigator !== 'undefined' && 'share' in navigator
  return (
    <button type="button" onClick={act} disabled={busy} className="relative z-30 flex h-11 items-center gap-2 rounded-full bg-[#fbf6ee] px-5 font-medium text-[#1d2320] disabled:opacity-60">
      {canShare ? <Share2 size={17} /> : <Download size={17} />}{canShare ? 'Share my month' : 'Save picture'}
    </button>
  )
}

/** 1080 by 1350: the month, a calendar of the days you showed up (presence only), three counts, and Kiran's sun. */
async function drawCard(r: R): Promise<Blob> {
  await document.fonts?.ready
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1350
  const x = c.getContext('2d')!
  const g = x.createLinearGradient(0, 0, 1080, 1350); g.addColorStop(0, '#1d2b45'); g.addColorStop(0.6, '#24433f'); g.addColorStop(1, '#2f5d50')
  x.fillStyle = g; x.fillRect(0, 0, 1080, 1350)
  const glow = x.createRadialGradient(880, 210, 20, 880, 210, 560); glow.addColorStop(0, 'rgba(247,170,80,.42)'); glow.addColorStop(1, 'rgba(247,170,80,0)')
  x.fillStyle = glow; x.fillRect(0, 0, 1080, 1350)
  // Kiran's sun
  x.save(); x.translate(880, 210)
  for (let k = 0; k < 16; k++) { x.rotate(Math.PI / 8); x.fillStyle = '#f8a92c'; x.beginPath(); x.moveTo(-7, -92); x.lineTo(0, k % 2 ? -122 : -140); x.lineTo(7, -92); x.closePath(); x.fill() }
  const sun = x.createRadialGradient(-20, -20, 10, 0, 0, 78); sun.addColorStop(0, '#fff2c0'); sun.addColorStop(0.6, '#f9b52e'); sun.addColorStop(1, '#ec952c')
  x.fillStyle = sun; x.beginPath(); x.arc(0, 0, 78, 0, Math.PI * 2); x.fill(); x.restore()
  const serif = '"Fraunces", Georgia, serif', mono = '"JetBrains Mono", monospace', sans = '"Plus Jakarta Sans", system-ui, sans-serif'
  x.fillStyle = 'rgba(255,255,255,.62)'; x.font = `500 28px ${mono}`; x.fillText(`MY ${r.name.toUpperCase()} ${r.year}`, 90, 150)
  x.fillStyle = '#fbf6ee'; x.font = `400 118px ${serif}`; x.fillText('Small steps,', 90, 310)
  x.fillStyle = ACC; x.font = `italic 400 118px ${serif}`; x.fillText('kept.', 90, 430)
  // the calendar: a filled dot for each day you showed up, an outline for the rest
  const first = new Date(r.year, r.month, 1), lead = (first.getDay() + 6) % 7, total = new Date(r.year, r.month + 1, 0).getDate()
  const cx0 = 112, cy0 = 560, step = 62
  x.fillStyle = 'rgba(255,255,255,.45)'; x.font = `500 22px ${mono}`
  ;['M', 'T', 'W', 'T', 'F', 'S', 'S'].forEach((d, k) => x.fillText(d, cx0 + k * step - 7, cy0 - 40))
  for (let k = 0; k < total; k++) {
    const pos = lead + k, col = pos % 7, row = Math.floor(pos / 7), d = r.days[k]
    const on = !!d && (d.kinds.length > 0 || d.light !== null || d.habits.length > 0)
    x.beginPath(); x.arc(cx0 + col * step, cy0 + row * step, 22, 0, Math.PI * 2)
    if (on) { x.fillStyle = ACC; x.fill() } else { x.strokeStyle = 'rgba(255,255,255,.25)'; x.lineWidth = 2; x.stroke() }
  }
  const stats: [string, string][] = [[String(r.showedUp), r.showedUp === 1 ? 'day I showed up' : 'days I showed up'], [r.points.toLocaleString('en'), 'points from small practices'], [String(r.bestRun), 'days in a row, my longest run']]
  stats.forEach(([n, t], k) => {
    const y = 610 + k * 170, X = 610
    x.fillStyle = '#fbf6ee'; x.font = `400 96px ${serif}`; x.fillText(n, X, y)
    x.fillStyle = 'rgba(255,255,255,.75)'; x.font = `500 28px ${sans}`; x.fillText(t, X, y + 44)
  })
  if (r.topKinds[0]) { x.fillStyle = 'rgba(255,255,255,.8)'; x.font = `500 34px ${sans}`; x.fillText(`Favourite practice · ${KINDS[r.topKinds[0].kind].label}`, 90, 1150) }
  x.fillStyle = 'rgba(255,255,255,.5)'; x.font = `500 26px ${mono}`; x.fillText('SERENE · A QUIETER PLACE TO LAND', 90, 1262)
  return await new Promise((ok) => c.toBlob((b) => ok(b!), 'image/png'))
}
