import { useEffect, useState } from 'react'
import { AnimatePresence } from 'motion/react'
import { motion } from '../utils/loop'
import { Link } from 'react-router-dom'
import { RoomHero } from '../components/RoomHero'
import { SourceTag } from '../components/SourceTag'
import { NextRoom } from '../components/NextRoom'
import { Reveal, EXHALE, useLive } from '../utils/motion'
import { InTheBody, ExampleWeek, LinkQuiz, Feeders } from '../sections/LoopExtras'
import { SleepCourse } from '../sections/care/SleepCourse'

type NodeId = 'stress' | 'anxiety' | 'sleep'
const NODES: Record<NodeId, { x: number; y: number; t: string; c: string; feels: string[]; does: string; src: string[] }> = {
  stress: { x: 500, y: 110, t: 'Life stress', c: '#b04a2e', feels: ['Exams and deadlines', 'Family expectations', 'Money worries', 'Conflict or loss'], does: 'Pressure keeps your body’s alarm switched on, so there is never a moment to fully settle.', src: ['nidirectAnx'] },
  anxiety: { x: 830, y: 560, t: 'Anxiety', c: '#d49a4a', feels: ['Racing “what ifs”', 'Tight chest, fast heart', 'Can’t switch off'], does: 'A busy, alert brain does not power down when the lights go off. It keeps scanning for problems.', src: ['nhsGad', 'cbti'] },
  sleep: { x: 170, y: 560, t: 'Poor sleep', c: '#4e7565', feels: ['Lying awake for hours', 'Waking at 3 AM', 'Exhausted all day'], does: 'A tired brain copes less well. Small problems feel bigger, patience runs out, and things start to slip.', src: ['sleepEmotion'] },
}
type EdgeId = 'sa' | 'ai' | 'is'
const EDGES: { id: EdgeId; from: NodeId; to: NodeId; d: string; label: string; fix: string; how: string; src: string[] }[] = [
  { id: 'sa', from: 'stress', to: 'anxiety', d: 'M560 150 Q 760 250 800 490', label: 'pressure turns into worry', fix: 'Shrink the problem', how: 'Write the problem down, then one small next step you could take tomorrow. A named problem is easier to work on than a vague one.', src: ['pmPlus'] },
  { id: 'ai', from: 'anxiety', to: 'sleep', d: 'M760 590 Q 500 690 240 590', label: 'worry keeps you awake', fix: 'Give worry a time slot', how: 'Ten minutes of “worry time” in the early evening, and slow breathing in bed instead of arguing with your thoughts.', src: ['worryPost', 'slowBreath'] },
  { id: 'is', from: 'sleep', to: 'stress', d: 'M200 490 Q 240 250 440 150', label: 'tiredness makes stress feel bigger', fix: 'Anchor your mornings', how: 'Get up at the same time every day and get daylight early. Both help your body clock settle.', src: ['cbti', 'light'] },
]

function Flow({ d, broken, color, i }: { d: string; broken: boolean; color: string; i: number }) {
  const dur = broken ? 9 : 2.6
  return (
    <>
      {(document.documentElement.classList.contains('touch') ? [0, 2] : [0, 1, 2, 3]).map((k) => (
        <circle key={`${k}-${broken}`} r={broken ? 4 : 6} fill={color} opacity={broken ? 0.35 : 0.95}>
          <animateMotion dur={`${dur}s`} repeatCount="indefinite" begin={`${-(k * dur) / 4 - i * 0.3}s`} path={d} />
        </circle>
      ))}
    </>
  )
}

/* made once: these sections take nothing from the page, so a tap or a scroll further up need not redraw them */
const REST = <><InTheBody /><ExampleWeek /><LinkQuiz /><Feeders /><SleepCourse /></>

export default function Loop() {
  const [sel, setSel] = useState<NodeId | EdgeId>('stress')
  const [broken, setBroken] = useState<EdgeId[]>([])
  const heat = 1 - broken.length / 3
  const node = sel in NODES ? NODES[sel as NodeId] : null
  const edge = EDGES.find((e) => e.id === sel)
  // the diagram's flowing dots and pulsing circles stop while it is off screen
  const [diagram, live] = useLive<SVGSVGElement>()
  useEffect(() => { const el = diagram.current; if (!el) return; if (live) el.unpauseAnimations(); else el.pauseAnimations() }, [live, diagram])

  return (
    <>
      <RoomHero n="02" label="The Loop" art="loop" bg="#b04a2e" fg="#fff6ec" title="How the cycle turns"
        purpose="Stress, worry and bad nights feed each other in a circle. Watch it turn, then find the small places where you can step out." />

      <section className="mx-auto max-w-[84rem] px-5 py-10">
        <div className="grid gap-8 lg:grid-cols-[1.35fr_1fr] lg:items-center">
          <div className="relative">
            <motion.div className="absolute inset-[10%] rounded-full blur-3xl" animate={{ opacity: 0.15 + heat * 0.35, scale: 0.85 + heat * 0.2 }} transition={{ duration: 1.5 }}
              style={{ background: 'radial-gradient(circle, var(--alert), transparent 70%)' }} />
            <svg ref={diagram} viewBox="0 0 1000 700" className="relative w-full">
              <defs>
                <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10z" fill="var(--ink)" opacity=".5" /></marker>
              </defs>
              {EDGES.map((e, i) => {
                const b = broken.includes(e.id)
                return (
                  <g key={e.id} onClick={() => setSel(e.id)} className="cursor-pointer">
                    <path d={e.d} fill="none" stroke="transparent" strokeWidth="40" />
                    <motion.path d={e.d} fill="none" stroke="var(--ink)" strokeWidth={sel === e.id ? 3 : 2} markerEnd="url(#arrow)"
                      animate={{ opacity: b ? 0.18 : 0.45, strokeDasharray: b ? '4 12' : '0 0' }} transition={{ duration: 0.8 }} />
                    <Flow d={e.d} broken={b} color={NODES[e.from].c} i={i} />
                    <AnimatePresence>{b && (
                      <motion.g initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0, opacity: 0 }} transition={{ duration: 0.6, ease: EXHALE }}
                        style={{ transformOrigin: '50% 50%' }}>
                        <circle cx={[700, 500, 300][i]} cy={[300, 655, 300][i]} r="22" fill="var(--accent)" />
                        <text x={[700, 500, 300][i]} y={[306, 661, 306][i]} textAnchor="middle" fontSize="18" fill="var(--on-accent)">✦</text>
                      </motion.g>)}</AnimatePresence>
                  </g>
                )
              })}
              {(Object.keys(NODES) as NodeId[]).map((k, i) => {
                const n = NODES[k]
                return (
                  <g key={k} onClick={() => setSel(k)} className="cursor-pointer" role="button" tabIndex={0} aria-label={n.t} onKeyDown={(e) => e.key === 'Enter' && setSel(k)}>
                    <motion.circle cx={n.x} cy={n.y} fill={n.c} opacity=".18" animate={live ? { r: [70, 70 + 18 * heat, 70] } : { r: 70 }} transition={live ? { duration: 2.4 - heat, repeat: Infinity, delay: i * 0.4 } : { duration: 0 }} />
                    <motion.circle cx={n.x} cy={n.y} r="62" fill={n.c} animate={{ scale: sel === k ? 1.08 : 1 }} style={{ transformOrigin: '50% 50%' }} transition={{ duration: 0.6, ease: EXHALE }} />
                    <text x={n.x} y={n.y + 7} textAnchor="middle" fontSize="23" fontFamily="Fraunces Variable, serif" fill="#fff8ee">{n.t}</text>
                  </g>
                )
              })}
              <text x="500" y="400" textAnchor="middle" fontSize="16" fontFamily="JetBrains Mono Variable, monospace" letterSpacing="3" fill="var(--muted)">LOOP STRENGTH</text>
              <motion.text x="500" y="452" textAnchor="middle" fontSize="54" fontFamily="Fraunces Variable, serif" fill="var(--ink)" key={heat}
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>{Math.round(heat * 100)}%</motion.text>
            </svg>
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
                  <p className="label">→ {NODES[edge.from].t} to {NODES[edge.to].t.toLowerCase()}</p>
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
