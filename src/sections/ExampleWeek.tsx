import { Ico } from '../components/Ico'
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, animate, motion, useInView, useReducedMotion } from 'motion/react'
import { BuddyFace } from '../components/chat/Face'
import { EXHALE, LIQUID, PHONE } from '../utils/motion'

/* One made-up week, told two ways. Inside the loop, each day's stress eats into that night's sleep, and the tired next day feels heavier.
   With break points, the same week happens, but one small step each day lets sleep recover and stress drift down.
   Each day has a face (tinted by how stressed it felt), what happened, the thought it brought, what was done, and what that led to. */
type Day = { d: string; sleep: number; stress: number; ev: string; th: string; did: string; next: string }

const LOOP: Day[] = [
  { d: 'Mon', sleep: 6.5, stress: 5, ev: 'Maths deadline tomorrow', th: '“If I don’t finish tonight, I’m behind for good.”', did: 'Stayed up past 1 to finish it', next: 'Up early, already tired' },
  { d: 'Tue', sleep: 5.5, stress: 6, ev: 'Woke tired, slow in class', th: '“Everyone else is ahead of me.”', did: 'Scrolled late to switch off', next: 'Asleep after 1 again' },
  { d: 'Wed', sleep: 5, stress: 7, ev: 'Skipped lunch to revise', th: '“I can’t afford a break.”', did: 'Revised until 1am, wired', next: 'Mind racing in bed' },
  { d: 'Thu', sleep: 4.5, stress: 8, ev: 'Snapped at my sister', th: '“What’s wrong with me?”', did: 'Lay awake replaying it', next: 'Under five hours of sleep' },
  { d: 'Fri', sleep: 4, stress: 8.5, ev: 'Test. Mind went blank', th: '“I knew this yesterday.”', did: 'Cancelled plans to catch up', next: 'Alone with the worry all evening' },
  { d: 'Sat', sleep: 6, stress: 7, ev: 'Slept in, felt guilty', th: '“I’ve wasted the whole morning.”', did: 'Stayed in bed on my phone', next: 'Body clock pushed later' },
  { d: 'Sun', sleep: 4.5, stress: 8, ev: 'Sunday dread', th: '“Next week will be even worse.”', did: 'Couldn’t fall asleep', next: 'Monday starts on empty, and it goes round again' },
]
const BROKE: Day[] = [
  { d: 'Mon', sleep: 6.5, stress: 5, ev: 'Maths deadline tomorrow', th: '“If I don’t finish tonight, I’m behind for good.”', did: 'Wrote a three step plan and stopped at 11', next: 'Asleep by midnight' },
  { d: 'Tue', sleep: 6, stress: 5.5, ev: 'Woke tired, slow in class', th: '“Everyone else is ahead of me.”', did: 'Got up at 7 anyway and stood in the sunlight', next: 'Sleepy at a normal time' },
  { d: 'Wed', sleep: 6.5, stress: 5, ev: 'Busy day, lots to revise', th: '“I can’t afford a break.”', did: 'Put worries in a fifteen minute slot at 6pm', next: 'Bed felt quieter' },
  { d: 'Thu', sleep: 7, stress: 4.5, ev: 'Snapped at my sister', th: '“What’s wrong with me?”', did: 'Said sorry, then went for a short walk', next: 'Let it go before bed' },
  { d: 'Fri', sleep: 7, stress: 4, ev: 'Test, nervous before it', th: '“My mind will go blank.”', did: 'One minute of slow breathing first', next: 'Got through it, kept evening plans' },
  { d: 'Sat', sleep: 7.5, stress: 3.5, ev: 'A free day', th: '“I should be studying.”', did: 'Saw friends, phone in my bag', next: 'Woke at the usual time' },
  { d: 'Sun', sleep: 7, stress: 4, ev: 'Monday thoughts creeping in', th: '“Next week will be even worse.”', did: 'Picked one small step for Monday', next: 'Monday starts rested' },
]

// chart geometry
const W = PHONE ? 400 : 760, H = 300, PADX = 44, TOP = 34, BOT = 26
const colW = (W - PADX * 2) / 7, plotH = H - TOP - BOT
const barW = Math.min(48, colW - 10), small = PHONE ? 14.5 : 11
const cx = (i: number) => PADX + (i + 0.5) * colW
const sy = (h: number) => H - BOT - (h / 9) * plotH // sleep, 0 to 9 hours
const ty = (v: number) => H - BOT - (v / 10) * plotH // stress, 0 to 10
// a smooth line through the stress points (Catmull-Rom turned into curves)
function smooth(pts: [number, number][]) {
  let d = `M${pts[0][0]} ${pts[0][1]}`
  for (let i = 0; i < pts.length - 1; i++) {
    const [p0, p1, p2, p3] = [pts[i - 1] ?? pts[i], pts[i], pts[i + 1], pts[i + 2] ?? pts[i + 1]]
    d += ` C${p1[0] + (p2[0] - p0[0]) / 6} ${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6} ${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]} ${p2[1]}`
  }
  return d
}

/** A number that counts to its new value. `inside` is for a number that stands in an SVG text. */
export function Count({ v, dp = 1, inside = false }: { v: number; dp?: number; inside?: boolean }) {
  const ref = useRef<HTMLElement & SVGTSpanElement>(null), last = useRef(v)
  useEffect(() => {
    if (ref.current) ref.current.textContent = last.current.toFixed(dp)
    const c = animate(last.current, v, { duration: 1, ease: EXHALE, onUpdate: (x) => { if (ref.current) ref.current.textContent = x.toFixed(dp) } })
    last.current = v; return () => c.stop()
  }, [v, dp])
  return inside ? <tspan ref={ref}>{v.toFixed(dp)}</tspan> : <span ref={ref}>{v.toFixed(dp)}</span>
}

export function ExampleWeek() {
  const [broken, setBroken] = useState(false)
  const [day, setDay] = useState(0)
  const [touched, setTouched] = useState(false)
  const reduce = useReducedMotion()
  const box = useRef<HTMLDivElement>(null)
  const seen = useInView(box, { margin: '-25%' })
  const D = broken ? BROKE : LOOP
  const sel = D[day]

  // until you pick a day yourself, the week plays through on its own while it is on screen
  useEffect(() => {
    if (!seen || touched || reduce) return
    const id = setInterval(() => setDay((x) => (x + 1) % 7), 3600)
    return () => clearInterval(id)
  }, [seen, touched, reduce])
  const pick = (i: number) => { setDay(i); setTouched(true) }

  const pts = D.map((x, i) => [cx(i), ty(x.stress)] as [number, number])
  const line = smooth(pts)
  const avgSleep = D.reduce((a, x) => a + x.sleep, 0) / 7, avgStress = D.reduce((a, x) => a + x.stress, 0) / 7
  const short = D.filter((x) => x.sleep < 6).length

  return (
    <section className="zone py-20">
      <div className="mx-auto max-w-[84rem] px-5">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="label"><Ico n="week" lead />an example week</p>
            <h2 className="mt-3 max-w-[20ch] text-[2.4rem] sm:text-[3.2rem]">Watch one week <span className="ital text-accent">tighten, or loosen.</span></h2>
          </div>
          <div className="flex gap-1 rounded-full border border-line bg-surface p-1" role="radiogroup" aria-label="Which week">
            {[false, true].map((b) => (
              <button key={String(b)} role="radio" aria-checked={broken === b} onClick={() => setBroken(b)} className={`relative tap rounded-full px-4 text-[0.92rem] font-semibold ${broken === b ? 'text-on-accent' : 'text-muted'}`}>
                {broken === b && <motion.span layoutId="wk" className={`absolute inset-0 rounded-full ${b ? 'bg-accent' : 'bg-alert'}`} transition={LIQUID} />}
                <span className="relative">{b ? 'With break points' : 'Inside the loop'}</span>
              </button>
            ))}
          </div>
        </div>

        <div ref={box} className="card mt-8 overflow-hidden">
          {/* the week in three numbers */}
          <div className="grid grid-cols-3 divide-x divide-line border-b border-line">
            {[
              { k: 'sleep a night', v: <><Count v={avgSleep} />h</>, n: broken ? 'enough to recover' : 'most teens need 8 to 10' },
              { k: 'stress on average', v: <><Count v={avgStress} />/10</>, n: broken ? 'drifting down' : 'climbing all week' },
              { k: 'nights under 6 hours', v: <Count v={short} dp={0} />, n: broken ? 'none at all' : 'the loop’s fuel' },
            ].map((s) => (
              <div key={s.k} className="p-4 sm:p-6">
                <p className="label">{s.k}</p>
                <p className={`serif mt-2 text-[1.8rem] leading-none sm:text-[2.4rem] ${broken ? 'text-accent' : 'text-alert'}`}>{s.v}</p>
                <p className="hand mt-2 text-[1.15rem] text-muted">{s.n}</p>
              </div>
            ))}
          </div>

          <div className="p-4 sm:p-8">
            <svg viewBox={`0 0 ${W} ${H + 6}`} className="w-full" role="img" aria-label={`Sleep and stress across the week, ${broken ? 'with break points' : 'inside the loop'}`}>
              <defs>
                <linearGradient id="wk-bar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--accent)" stopOpacity=".85" /><stop offset="1" stopColor="var(--accent)" stopOpacity=".35" /></linearGradient>
                <marker id="wk-head" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M1 1L8 5L1 9" fill="none" stroke="var(--alert)" strokeWidth="1.6" strokeLinecap="round" /></marker>
              </defs>
              {/* the chosen day */}
              <motion.rect y={TOP - 18} height={plotH + 18} width={colW - 8} rx="16" fill="var(--ink)" fillOpacity=".05" initial={false} animate={{ x: cx(day) - colW / 2 + 4 }} transition={{ type: 'spring', stiffness: 220, damping: 26 }} />
              {/* scale lines, sleep hours on the left, stress on the right */}
              {[0, 3, 6, 9].map((h) => (
                <g key={h}>
                  <line x1={PADX - 6} x2={W - PADX + 6} y1={sy(h)} y2={sy(h)} stroke="var(--line)" strokeDasharray={h ? '3 6' : undefined} />
                  <text x={PADX - 12} y={sy(h) + 4} textAnchor="end" fontSize={small} fill="var(--muted)" fontFamily="var(--font-mono)">{h}h</text>
                  <text x={W - PADX + 12} y={sy(h) + 4} fontSize={small} fill="var(--alert)" fillOpacity=".8" fontFamily="var(--font-mono)">{Math.round((h / 9) * 10)}</text>
                </g>
              ))}
              {/* sleep */}
              {D.map((x, i) => (
                <g key={i} onClick={() => pick(i)} className="cursor-pointer">
                  <motion.rect x={cx(i) - barW / 2} width={barW} rx="12" fill="url(#wk-bar)" initial={false}
                    animate={{ height: (x.sleep / 9) * plotH, y: sy(x.sleep), opacity: day === i ? 1 : 0.8 }} transition={{ duration: 1, delay: i * 0.05, ease: EXHALE }} />
                  <motion.text x={cx(i)} textAnchor="middle" fontSize={PHONE ? 14 : 12} fontFamily="var(--font-mono)" fill="var(--on-accent)" initial={false}
                    animate={{ y: sy(x.sleep) + 18 }} transition={{ duration: 1, delay: i * 0.05, ease: EXHALE }}>{x.sleep}</motion.text>
                </g>
              ))}
              {/* inside the loop: each day's stress reaching into the next night's sleep */}
              <AnimatePresence>
                {!broken && D.slice(0, 6).map((x, i) => {
                  // from the day's stress, across and down onto the top of the next night's sleep
                  const [x1, y1] = [cx(i) + 10, ty(x.stress) + 6], [x2, y2] = [cx(i + 1) - 6, sy(D[i + 1].sleep) - 8]
                  return (
                    <motion.path key={`a${i}`} d={y2 > y1 + 16 ? `M${x1} ${y1} C${x1 + colW * 0.45} ${y1 + 4} ${x2} ${y1 + 10} ${x2} ${y2}` : `M${x1} ${y1 - 12} Q${(x1 + x2) / 2} ${Math.min(y1, y2) - 30} ${x2} ${y2}`} fill="none" stroke="var(--alert)" strokeOpacity=".55"
                      strokeWidth="1.4" strokeDasharray="2 4" markerEnd="url(#wk-head)" initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }}
                      exit={{ opacity: 0, transition: { duration: 0.3 } }} transition={{ duration: 0.8, delay: 0.6 + i * 0.12, ease: EXHALE }} />
                  )
                })}
              </AnimatePresence>
              {/* stress */}
              <motion.path d={line} fill="none" stroke="var(--alert)" strokeWidth="3.5" strokeLinecap="round" initial={false} animate={{ d: line }} transition={{ duration: 1, ease: EXHALE }} />
              {D.map((x, i) => (
                <g key={`s${i}`} onClick={() => pick(i)} className="cursor-pointer">
                  <motion.circle r={day === i ? 11 : 0} fill="var(--alert)" fillOpacity=".18" initial={false} animate={{ cx: cx(i), cy: ty(x.stress), r: day === i ? 12 : 0 }} transition={{ type: 'spring', stiffness: 260, damping: 20, r: { duration: 0.45, ease: EXHALE } }} />
                  <motion.circle r="6" fill="var(--surface)" stroke="var(--alert)" strokeWidth="3" initial={false} animate={{ cx: cx(i), cy: ty(x.stress) }} transition={{ duration: 1, ease: EXHALE }} />
                </g>
              ))}
              {/* with break points: a small star over each day where one step was taken */}
              <AnimatePresence>
                {broken && D.map((_, i) => (
                  <motion.g key={`b${i}`} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ delay: 0.5 + i * 0.08, duration: 0.5, ease: EXHALE }}>
                    <circle cx={cx(i)} cy={TOP - 6} r="10" fill="var(--accent)" />
                    <path d={`M${cx(i)} ${TOP - 12} l1.6 4.4 4.4 1.6 -4.4 1.6 -1.6 4.4 -1.6 -4.4 -4.4 -1.6 4.4 -1.6Z`} fill="var(--on-accent)" />
                  </motion.g>
                ))}
              </AnimatePresence>
            </svg>

            {/* one face per day, tinted by how stressed it felt */}
            <div className="mt-2 grid grid-cols-7 gap-1" role="tablist" aria-label="Pick a day">
              {D.map((x, i) => (
                <button key={x.d} role="tab" aria-selected={day === i} onClick={() => pick(i)}
                  className={`tap group relative flex flex-col items-center gap-1.5 rounded-2xl px-1 py-2 text-center transition-colors duration-500 ${day === i ? 'bg-ink/5' : 'hover:bg-ink/[0.03]'}`}>
                  <motion.span animate={{ y: day === i ? -3 : 0, scale: day === i ? 1.08 : 1 }} transition={{ type: 'spring', stiffness: 300, damping: 18 }}>
                    <BuddyFace size={46} level={Math.floor(x.stress)} still />
                  </motion.span>
                  <span className={`font-mono text-[0.72rem] tracking-[0.12em] uppercase ${day === i ? 'text-ink' : 'text-muted'}`}>{x.d}</span>
                  <span className="hand hidden min-h-[2.2em] text-[1.05rem] text-muted sm:block">{x.ev}</span>
                </button>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.88rem]">
              <span className="flex items-center gap-2"><span className="h-3 w-5 rounded bg-accent/75" />hours of sleep</span>
              <span className="flex items-center gap-2"><span className="h-1 w-5 rounded bg-alert" />how stressed it felt (0 to 10)</span>
              {!broken && <span className="flex items-center gap-2"><span className="w-5 border-t border-dashed border-alert" />stress spilling into the next night</span>}
              {broken && <span className="flex items-center gap-2"><span className="grid size-4 place-items-center rounded-full bg-accent text-on-accent"><Ico n="breakpoint" size={11} stroke={2.2} /></span>a break point</span>}
              <span className="ml-auto font-mono text-[0.72rem] text-muted">illustrative example, not real data</span>
            </div>
          </div>

          {/* the chosen day, step by step */}
          <AnimatePresence mode="wait">
            <motion.div key={`${broken}-${day}`} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.45, ease: EXHALE }}
              className="grid gap-6 border-t border-line bg-surface/60 p-5 sm:grid-cols-[auto_1fr] sm:p-8">
              <div className="flex items-center gap-4 sm:flex-col sm:items-start">
                <BuddyFace size={76} level={Math.floor(sel.stress)} still />
                <div>
                  <p className="label"><Ico n="week" lead />{sel.d} · {sel.sleep}h sleep · stress {sel.stress}/10</p>
                  <p className="serif mt-2 max-w-[18ch] text-[1.6rem] leading-tight">{sel.ev}</p>
                </div>
              </div>
              <ol className="grid gap-3 md:grid-cols-3">
                {[
                  { k: 'the thought', v: sel.th, cls: 'serif ital text-[1.15rem]' },
                  { k: broken ? 'the break point' : 'what I did', v: sel.did, cls: '', hi: broken },
                  { k: broken ? 'what it led to' : 'what it cost', v: sel.next, cls: '' },
                ].map((s, k) => (
                  <motion.li key={s.k} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 + k * 0.12, duration: 0.5, ease: EXHALE }}
                    className={`relative rounded-[1.25rem] border p-4 ${s.hi ? 'border-accent bg-accent/10' : 'border-line bg-surface'}`}>
                    <p className={`font-mono text-[0.68rem] tracking-[0.14em] uppercase ${s.hi ? 'text-accent' : 'text-muted'}`}>{s.hi && <Ico n="breakpoint" lead />}{s.k}</p>
                    <p className={`mt-2 ${s.cls}`}>{s.v}</p>
                    {k < 2 && <span className="absolute top-1/2 -right-3 z-[1] hidden size-6 -translate-y-1/2 place-items-center rounded-full border border-line bg-surface text-[0.8rem] text-muted md:grid" aria-hidden="true">→</span>}
                  </motion.li>
                ))}
              </ol>
            </motion.div>
          </AnimatePresence>
        </div>

        <AnimatePresence mode="wait">
          <motion.p key={String(broken)} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-6 max-w-[64ch] text-[1.05rem]">
            {broken ? 'Same exams, same family, same pressure. But a fixed wake time, an evening worry slot and one small next step each day let sleep recover, and stress drifts down instead of up.'
              : 'Monday’s deadline costs a little sleep. Tuesday feels harder because of it, so worry grows, so Wednesday’s sleep is worse. By Friday nothing has changed except that everything feels bigger.'}
          </motion.p>
        </AnimatePresence>
      </div>
    </section>
  )
}
