import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence } from 'motion/react'
import { motion } from '../utils/loop'
import { Link } from 'react-router-dom'
import { RoomHero } from '../components/RoomHero'
import { SourceTag } from '../components/SourceTag'
import { NextRoom } from '../components/NextRoom'
import { Reveal, EXHALE, useLive, useMedia, PHONE } from '../utils/motion'
import { InTheBody, ExampleWeek, LinkQuiz, Feeders } from '../sections/LoopExtras'
import { SleepCourse } from '../sections/care/SleepCourse'

type NodeId = 'stress' | 'anxiety' | 'sleep'
const NODES: Record<NodeId, { x: number; y: number; t: string; c: string; feels: string[]; does: string; src: string[] }> = {
  stress: { x: 500, y: 110, t: 'Life stress', c: '#b04a2e', feels: ['Exams and deadlines', 'Family expectations', 'Money worries', 'Conflict or loss'], does: 'Pressure keeps your body’s alarm switched on, so there is never a moment to fully settle.', src: ['nidirectAnx'] },
  anxiety: { x: 830, y: 560, t: 'Anxiety', c: '#d49a4a', feels: ['Racing “what ifs”', 'Tight chest, fast heart', 'Can’t switch off'], does: 'A busy, alert brain does not power down when the lights go off. It keeps scanning for problems.', src: ['nhsGad', 'cbti'] },
  sleep: { x: 170, y: 560, t: 'Poor sleep', c: '#4e7565', feels: ['Lying awake for hours', 'Waking at 3 AM', 'Exhausted all day'], does: 'A tired brain copes less well. Small problems feel bigger, patience runs out, and things start to slip.', src: ['sleepEmotion'] },
}
type EdgeId = 'sa' | 'ai' | 'is'
/* On a phone the whole diagram is about 320 px wide, so its circles and words are drawn larger there, and the arrows meet the larger circles. */
const PHONE_PATH: Record<EdgeId, string> = { sa: 'M622 168 Q 800 256 826 434', ai: 'M704 604 Q 500 690 296 604', is: 'M174 434 Q 200 256 378 168' }
const EDGES: { id: EdgeId; from: NodeId; to: NodeId; d: string; label: string; fix: string; how: string; src: string[] }[] = [
  { id: 'sa', from: 'stress', to: 'anxiety', d: 'M560 150 Q 760 250 800 490', label: 'pressure turns into worry', fix: 'Shrink the problem', how: 'Write the problem down, then one small next step you could take tomorrow. A named problem is easier to work on than a vague one.', src: ['pmPlus'] },
  { id: 'ai', from: 'anxiety', to: 'sleep', d: 'M760 590 Q 500 690 240 590', label: 'worry keeps you awake', fix: 'Give worry a time slot', how: 'Ten minutes of “worry time” in the early evening, and slow breathing in bed instead of arguing with your thoughts.', src: ['worryPost', 'slowBreath'] },
  { id: 'is', from: 'sleep', to: 'stress', d: 'M200 490 Q 240 250 440 150', label: 'tiredness makes stress feel bigger', fix: 'Anchor your mornings', how: 'Get up at the same time every day and get daylight early. Both help your body clock settle.', src: ['cbti', 'light'] },
]

/* The dots and the pulsing rings lie between two still drawings, each on its own small layer that the graphics chip moves.
   Inside the drawing they made the browser repaint all of it, soft glow included, on every frame. */
const W = 1000, H = 700
const at = (x: number, y: number) => `translate(${((x / W) * 100).toFixed(3)}%, ${((y / H) * 100).toFixed(3)}%)`
/** Steps along a curve ("M x y Q cx cy x y"), evenly spaced, so a dot travels it at a steady pace. */
function steps(d: string, n = 40): Keyframe[] {
  const [x0, y0, cx, cy, x1, y1] = d.match(/-?[\d.]+/g)!.map(Number)
  const pt = (t: number) => [(1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1, (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y1]
  const pts = Array.from({ length: 401 }, (_, i) => pt(i / 400)), run = [0]
  for (let i = 1; i < pts.length; i++) run.push(run[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
  let j = 0
  return Array.from({ length: n + 1 }, (_, i) => { const want = (run[400] * i) / n; while (j < 400 && run[j] < want) j++; return { transform: at(pts[j][0], pts[j][1]) } })
}

function Flow({ d, broken, color, i, live }: { d: string; broken: boolean; color: string; i: number; live: boolean }) {
  const ref = useRef<HTMLDivElement>(null), runs = useRef<Animation[]>([])
  const dur = broken ? 9 : 2.6
  const slots = document.documentElement.classList.contains('touch') ? [0, 2] : [0, 1, 2, 3]
  useLayoutEffect(() => {
    const frames = steps(d)
    runs.current = [...ref.current!.children].map((el, n) => el.animate(frames, { duration: dur * 1000, iterations: Infinity, delay: ((-(slots[n] * dur) / 4 - i * 0.3) * 1000) }))
    return () => runs.current.forEach((r) => r.cancel())
  }, [d, dur]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { runs.current.forEach((r) => (live ? r.play() : r.pause())) }, [live, dur])
  return (
    <div ref={ref}>
      {slots.map((k) => (
        <span key={k} className="absolute inset-0">
          <span className="absolute top-0 left-0 block aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ width: `${(broken ? 0.8 : 1.2) * (PHONE ? 1.8 : 1)}%`, background: color, opacity: broken ? 0.35 : 0.95 }} />
        </span>
      ))}
    </div>
  )
}

/* made once: these sections take nothing from the page, so a tap or a scroll further up need not redraw them */
const REST = <><InTheBody /><ExampleWeek /><LinkQuiz /><Feeders /><SleepCourse /></>

export default function Loop() {
  const [sel, setSel] = useState<NodeId | EdgeId>('stress')
  const [broken, setBroken] = useState<EdgeId[]>([])
  const heat = 1 - broken.length / 3
  const phone = useMedia('(max-width: 639px)')
  const path = (e: (typeof EDGES)[number]) => (phone ? PHONE_PATH[e.id] : e.d)
  const R = phone ? 106 : 62, ring = phone ? 116 : 70, spot = phone ? 34 : 22
  const bx = phone ? [765, 500, 235] : [700, 500, 300], by = phone ? [282, 647, 282] : [300, 655, 300]
  const node = sel in NODES ? NODES[sel as NodeId] : null
  const edge = EDGES.find((e) => e.id === sel)
  // the diagram's flowing dots and pulsing circles stop while it is off screen
  const [diagram, live] = useLive<HTMLDivElement>()

  return (
    <>
      <RoomHero n="02" label="The Loop" art="loop" bg="#b04a2e" fg="#fff6ec" title="How the cycle turns"
        purpose="Stress, worry and bad nights feed each other in a circle. Watch it turn, then find the small places where you can step out." />

      <section className="mx-auto max-w-[84rem] px-5 py-10">
        <div className="grid gap-8 lg:grid-cols-[1.35fr_1fr] lg:items-center">
          <div className="relative">
            <motion.div className="absolute inset-[10%] rounded-full blur-3xl" animate={{ opacity: 0.15 + heat * 0.35, scale: 0.85 + heat * 0.2 }} transition={{ duration: 1.5 }}
              style={{ background: 'radial-gradient(circle, var(--alert), transparent 70%)' }} />
            <div ref={diagram} className="relative">
            <svg viewBox="0 0 1000 700" className="relative w-full">
              <defs>
                <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10z" fill="var(--ink)" opacity=".5" /></marker>
              </defs>
              {EDGES.map((e) => {
                const b = broken.includes(e.id)
                return (
                  <g key={e.id} onClick={() => setSel(e.id)} className="cursor-pointer">
                    <path d={path(e)} fill="none" stroke="transparent" strokeWidth={phone ? 90 : 40} />
                    <motion.path d={path(e)} fill="none" stroke="var(--ink)" strokeWidth={(sel === e.id ? 3 : 2) * (phone ? 1.7 : 1)} markerEnd="url(#arrow)"
                      animate={{ opacity: b ? 0.18 : 0.45, strokeDasharray: b ? '4 12' : '0 0' }} transition={{ duration: 0.8 }} />
                  </g>
                )
              })}
            </svg>
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
              {/* each dot rides a layer as wide as the drawing; clipped here so they never make the page wider than the phone */}
              <div className="absolute inset-0 overflow-hidden">{EDGES.map((e, i) => { const b = broken.includes(e.id); return <Flow key={`${e.id}-${b}-${phone}`} d={path(e)} broken={b} color={NODES[e.from].c} i={i} live={live} /> })}</div>
              {Object.values(NODES).map((n, i) => (
                <span key={n.t} className="absolute aspect-square -translate-x-1/2 -translate-y-1/2" style={{ width: `${ring / 5}%`, left: `${(n.x / W) * 100}%`, top: `${(n.y / H) * 100}%` }}>
                  <motion.span className="absolute inset-0 rounded-full opacity-[0.18]" style={{ background: n.c }} animate={live ? { scale: [1, (ring + 18 * heat) / ring, 1] } : { scale: 1 }} transition={live ? { duration: 2.4 - heat, repeat: Infinity, delay: i * 0.4 } : { duration: 0 }} />
                </span>
              ))}
            </div>
            <svg viewBox="0 0 1000 700" className="pointer-events-none absolute inset-0 h-full w-full">
              {EDGES.map((e, i) => {
                const b = broken.includes(e.id)
                return (
                  <g key={e.id} onClick={() => setSel(e.id)} className="pointer-events-auto cursor-pointer">
                    <AnimatePresence>{b && (
                      <motion.g initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0, opacity: 0 }} transition={{ duration: 0.6, ease: EXHALE }}
                        style={{ transformOrigin: '50% 50%' }}>
                        <circle cx={bx[i]} cy={by[i]} r={spot} fill="var(--accent)" />
                        <text x={bx[i]} y={by[i] + (phone ? 10 : 6)} textAnchor="middle" fontSize={phone ? 30 : 18} fill="var(--on-accent)">✦</text>
                      </motion.g>)}</AnimatePresence>
                  </g>
                )
              })}
              {(Object.keys(NODES) as NodeId[]).map((k) => {
                const n = NODES[k]
                return (
                  <g key={k} onClick={() => setSel(k)} className="pointer-events-auto cursor-pointer" role="button" tabIndex={0} aria-label={n.t} onKeyDown={(e) => e.key === 'Enter' && setSel(k)}>
                    <motion.circle cx={n.x} cy={n.y} r={R} fill={n.c} animate={{ scale: sel === k ? 1.08 : 1 }} style={{ transformOrigin: '50% 50%' }} transition={{ duration: 0.6, ease: EXHALE }} />
                    <text x={n.x} y={n.y + (phone ? 12 : 7)} textAnchor="middle" fontSize={phone ? 38 : 23} fontFamily="Fraunces Variable, serif" fill="#fff8ee">{n.t}</text>
                  </g>
                )
              })}
              <text x="500" y={phone ? 372 : 400} textAnchor="middle" fontSize={phone ? 31 : 16} fontFamily="JetBrains Mono Variable, monospace" letterSpacing={phone ? 1 : 3} fill="var(--muted)">LOOP STRENGTH</text>
              <motion.text x="500" y={phone ? 462 : 452} textAnchor="middle" fontSize={phone ? 88 : 54} fontFamily="Fraunces Variable, serif" fill="var(--ink)" key={heat}
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>{Math.round(heat * 100)}%</motion.text>
            </svg>
            </div>
            <p className="label text-center">tap a circle or an arrow</p>
          </div>

          <div className="lg:min-h-[28rem]">
            <AnimatePresence mode="wait">
              <motion.div key={sel} initial={{ opacity: 0, y: 16, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.6, ease: EXHALE }}>
                {node && (<>
                  <p className="label" style={{ color: `color-mix(in oklab, ${node.c} 72%, var(--ink))` }}>● part of the loop</p>
                  <h2 className="mt-3 text-[3rem]">{node.t}</h2>
                  <p className="mt-4 text-[1.1rem]">{node.does} <SourceTag ids={node.src} /></p>
                  <ul className="mt-5 flex flex-wrap gap-2">{node.feels.map((f) => <li key={f} className="rounded-full border border-line bg-surface px-4 py-2 text-[0.95rem]">{f}</li>)}</ul>
                </>)}
                {edge && (<>
                  <p className="label">{`→ ${NODES[edge.from].t} to ${NODES[edge.to].t.toLowerCase()}`}</p>
                  <h2 className="mt-3 text-[2.6rem] leading-tight">{edge.label[0].toUpperCase() + edge.label.slice(1)}</h2>
                  <div className="card mt-5 p-5">
                    <p className="label mb-2">✦ a way to step out</p>
                    <p className="serif text-[1.5rem]">{edge.fix}</p>
                    <p className="mt-2">{edge.how} <SourceTag ids={edge.src} /></p>
                    <button onClick={() => setBroken((b) => (b.includes(edge.id) ? b.filter((x) => x !== edge.id) : [...b, edge.id]))}
                      className={`btn mt-4 ${broken.includes(edge.id) ? 'btn-ghost' : 'btn-accent'}`}>
                      {broken.includes(edge.id) ? 'Undo' : 'Try this break point'}
                    </button>
                  </div>
                </>)}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <Reveal className="mt-14 grid gap-3 sm:grid-cols-3">
          {EDGES.map((e) => {
            const b = broken.includes(e.id)
            return (
              <button key={e.id} onClick={() => { setSel(e.id); setBroken((x) => (b ? x.filter((y) => y !== e.id) : [...x, e.id])) }}
                className={`tilt card group relative overflow-hidden p-5 text-left transition-colors duration-500 ${b ? 'border-accent' : ''}`}>
                <motion.span className="absolute inset-0 origin-left bg-accent/10" animate={{ scaleX: b ? 1 : 0 }} transition={{ duration: 0.8, ease: EXHALE }} />
                <span className="relative label">{b ? '✦ switched on' : '○ break point'}</span>
                <span className="relative serif mt-2 block text-[1.5rem]">{e.fix}</span>
                <span className="relative mt-1 block text-[0.95rem] text-muted">{e.label}</span>
              </button>
            )
          })}
        </Reveal>

        <AnimatePresence>{broken.length === 3 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.8, ease: EXHALE }}
            className="mt-8 rounded-[2rem] bg-accent p-8 text-on-accent">
            <p className="serif text-[2rem] leading-tight">The loop is still there, <span className="ital">but it turns slowly enough to step out of.</span></p>
            <p className="mt-3 max-w-[60ch] opacity-90">You don’t need all three at once. Pick the one that feels easiest this week. Small breaks add up.</p>
            <div className="mt-5 flex flex-wrap gap-2"><Link to="/lifestyle" className="btn bg-on-accent text-accent no-underline">Find a small daily shift →</Link><Link to="/toolkit" className="btn border border-on-accent/40 no-underline">Calm toolkit</Link></div>
          </motion.div>)}</AnimatePresence>
      </section>
      {REST}
      <NextRoom from="/loop" />
    </>
  )
}
