import { useHashSpot } from '../utils/hash'
import { Jump } from '../components/Jump'
import { Ico } from '../components/Ico'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence } from 'motion/react'
import { motion } from '../utils/loop'
import { Link } from 'react-router-dom'
import { RoomHero } from '../components/RoomHero'
import { SourceTag } from '../components/SourceTag'
import { NextRoom } from '../components/NextRoom'
import { Reveal, EXHALE, useLive, useMedia } from '../utils/motion'
import { Count } from '../sections/ExampleWeek'
import { InTheBody, ExampleWeek, LinkQuiz, Feeders } from '../sections/LoopExtras'
import { SleepCourse } from '../sections/care/SleepCourse'


const INK: Record<string, string> = { stress: '#c4603f', anxiety: '#dba65a', sleep: '#87a08a' }

const TAIL: number[][] = [
    [26, 0.2, 5],
    [18, 0.28, 6],
    [10, 0.4, 7],
    [3, 0.85, 8],
  ]

const ORIGIN: any = { transformBox: 'fill-box', transformOrigin: 'center' }

const NODE_ART: Record<string, () => React.ReactNode> = {
    stress: () => (
      <>
        <path d="M-34 -44l-9 -5M-36 -28h-10M34 -44l9 -5M36 -28h10" fill="none" stroke="#fff6ec" strokeOpacity=".6" strokeWidth="3" strokeLinecap="round" />
        <path data-lp="stress" style={ORIGIN} d="M6 -62L-18 -26H-3L-9 -2L18 -38H3L10 -62Z" fill="#ffc56e" stroke="#ffc56e" strokeWidth="3" strokeLinejoin="round" />
      </>
    ),
    anxiety: () => (
      <g data-lp="anxiety" style={ORIGIN}>
        <path d="M-26 -8a14 14 0 0 1 0 -28a20 20 0 0 1 38 -8a17 17 0 0 1 14 36Z" fill="#fff6ec" />
        <path data-lp="spin" style={ORIGIN} d="M0 -27a3.5 3.5 0 0 1 7 0a7 7 0 0 1 -14 0a10.5 10.5 0 0 1 21 0" fill="none" stroke="#8a5a2b" strokeWidth="3" strokeLinecap="round" />
      </g>
    ),
    sleep: () => (
      <>
        <g fill="#f3ecdf" opacity=".75">
          <circle cx="20" cy="-46" r="2.6" />
          <circle cx="-34" cy="-44" r="2" />
          <circle cx="-42" cy="-22" r="1.6" />
          <circle cx="42" cy="-30" r="2" />
        </g>
        <path data-lp="sleep" style={ORIGIN} d="M4 -60a26 26 0 1 0 22 36a22 22 0 0 1 -22 -36Z" fill="#f3e2c4" />
      </>
    ),
  }




const NODES: Record<string, any> = {
    stress: {
      x: 500,
      y: 110,
      t: 'Life stress',
      c: '#b04a2e',
      b: '#ee8a68',
      feels: ['Exams and deadlines', 'Family expectations', 'Money worries', 'Conflict or loss'],
      does: 'Pressure keeps your body’s alarm switched on, so there is never a moment to fully settle.',
      src: ['nidirectAnx'],
    },
    anxiety: {
      x: 830,
      y: 560,
      t: 'Anxiety',
      c: '#d49a4a',
      b: '#f0c078',
      feels: ['Racing “what ifs”', 'Tight chest, fast heart', 'Can’t switch off'],
      does: 'A busy, alert brain does not power down when the lights go off. It keeps scanning for problems.',
      src: ['nhsGad', 'cbti'],
    },
    sleep: {
      x: 170,
      y: 560,
      t: 'Poor sleep',
      c: '#4e7565',
      b: '#a9cfbd',
      feels: ['Lying awake for hours', 'Waking at 3 AM', 'Exhausted all day'],
      does: 'A tired brain copes less well. Small problems feel bigger, patience runs out, and things start to slip.',
      src: ['sleepEmotion'],
    },
  }
const EDGES = [
    {
      id: 'sa',
      from: 'stress',
      to: 'anxiety',
      d: 'M500 110A440 440 0 0 1 830 560',
      label: 'pressure turns into worry',
      fix: 'Shrink the problem',
      how: 'Write the problem down, then one small next step you could take tomorrow. A named problem is easier to work on than a vague one.',
      src: ['pmPlus'],
    },
    {
      id: 'ai',
      from: 'anxiety',
      to: 'sleep',
      d: 'M830 560A621 621 0 0 1 170 560',
      label: 'worry keeps you awake',
      fix: 'Give worry a time slot',
      how: 'Ten minutes of “worry time” in the early evening, and slow breathing in bed instead of arguing with your thoughts.',
      src: ['worryPost', 'slowBreath'],
    },
    {
      id: 'is',
      from: 'sleep',
      to: 'stress',
      d: 'M170 560A440 440 0 0 1 500 110',
      label: 'tiredness makes stress feel bigger',
      fix: 'Anchor your mornings',
      how: 'Get up at the same time every day and get daylight early. Both help your body clock settle.',
      src: ['cbti', 'light'],
    },
  ]

/* The dots and the pulsing rings lie between two still drawings, each on its own small layer that the graphics chip moves.
   Inside the drawing they made the browser repaint all of it, soft glow included, on every frame. */
const LAP = 7200

function PathFlow({ broken: e, strength: t, wide: n, live: r }: any) {
  let i = useRef<any>(null),
    a = useRef<any>([]),
    o = useRef(1200),
    s = e.join()
  return (
    useLayoutEffect(() => {
      let n = i.current.parentElement,
        r: Animation[] = [],
        s = (e: any, t: any, n: any) => r.push(e.animate(t, { duration: LAP, iterations: Infinity, delay: n })),
        c = 'cubic-bezier(.37,0,.63,1)'
      return (
        n.querySelectorAll('[data-lit]').forEach((t: any, n: any) => {
          let r = Math.floor(n / TAIL.length),
            [i, a] = TAIL[n % TAIL.length],
            o = (e: any, t: any, n: any) => ({ strokeDashoffset: 2 * i + 300 - e, offset: t, opacity: n })
          s(t, e[r] ? [o(0, 0, a), o(37, 0.123, a), o(37, 0.26, 0), o(37, 1, 0)] : [o(0, 0, a), o(126, 0.42, a), o(126, 1, a)], (r * LAP) / 3 - LAP)
        }),
        n
          .querySelectorAll('[data-lp="band"]')
          .forEach((e: any, n: any) =>
            s(
              e,
              [{ opacity: 0.28, easing: c }, { opacity: 0.38 + 0.4 * t, offset: 0.08, easing: c }, { opacity: 0.28, offset: 0.36 }, { opacity: 0.28 }],
              (n * LAP) / 3 - LAP - 300
            )
          ),
        Object.entries({
          stress: [{ transform: 'scale(1)', easing: c }, { transform: 'scale(1.14)', offset: 0.07, easing: c }, { transform: 'scale(1)', offset: 0.3 }, { transform: 'scale(1)' }],
          anxiety: [{ transform: 'translateX(-4px)', easing: c }, { transform: 'translateX(4px)', offset: 0.5, easing: c }, { transform: 'translateX(-4px)' }],
          spin: [{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }],
          sleep: [{ transform: 'rotate(-8deg)', easing: c }, { transform: 'rotate(8deg)', offset: 0.5, easing: c }, { transform: 'rotate(-8deg)' }],
        }).forEach(([e, t]) => {
          let r = n.querySelector(`[data-lp="${e}"]`)
          r && s(r, t, -LAP)
        }),
        r.forEach((e) => {
          ;(e.playbackRate = 0.4 + 0.6 * t), (e.currentTime = o.current as number)
        }),
        (a.current = r),
        () => {
          ;(o.current = (r[0]?.currentTime as number) ?? 1200), r.forEach((e) => e.cancel())
        }
      )
    }, [s]),
    useEffect(() => {
      a.current.forEach((e: any) => (r ? e.play() : e.pause()))
    }, [r, s]),
    (
      <svg ref={i} viewBox="0 0 1000 700" aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
        {EDGES.map((e) => (
          <g key={e.id} fill="none" stroke="#fff6ec" strokeLinecap="round">
            {TAIL.map(([t, , i]) => (
              <path key={t} data-lit d={e.d} pathLength={100} strokeWidth={i * (n ? 1.55 : 1)} style={{ strokeDasharray: `${t} 300`, opacity: 0 }} />
            ))}
          </g>
        ))}
      </svg>
    )
  )
}



/* made once: these sections take nothing from the page, so a tap or a scroll further up need not redraw them */
const REST = <><InTheBody /><ExampleWeek /><LinkQuiz /><Feeders /><SleepCourse /></>

export default function Loop() {
  useHashSpot()
  let [sel, setSel] = useState('stress'),
    [broken, setBroken] = useState<any>([]),
    heat = 1 - broken.length / 3,
    phone = useMedia('(max-width: 639px)'),
    path = (e: any) => e.d,
    R = phone ? 108 : 78,
    spot = phone ? 34 : 24,
    bx = [746, 500, 254],
    by = [276, 655, 276],
    node = sel in NODES ? NODES[sel] : null,
    edge = EDGES.find((e) => e.id === sel),
    [diagram, live] = useLive<HTMLDivElement>()
  return (
    <>
      <RoomHero
        n="02"
        label="The Loop"
        art="loop"
        bg="#b04a2e"
        fg="#fff6ec"
        title="How the cycle turns"
        purpose="Stress, worry and bad nights feed each other in a circle. Watch it turn, then find the small places where you can step out."
      />
      <Jump
        className="pt-8"
        items={[
          ['inside', 'Why it is hard to leave'],
          ['week', 'An example week'],
          ['links', 'Find your strongest link'],
          ['wheel', 'What feeds it'],
          ['course-h', 'Six-week sleep course'],
        ]}
      />
      <section className="mx-auto max-w-[84rem] px-5 py-10">
        <div className="grid gap-8 lg:grid-cols-[1.35fr_1fr] lg:items-center">
          <div className="relative">
            <div className="relative overflow-hidden rounded-[2rem]" style={{ background: '#1c3a33', padding: '4% 3% 5%' }}>
              <svg viewBox="0 0 1000 748" preserveAspectRatio="xMidYMax slice" aria-hidden="true" className="absolute inset-0 h-full w-full">
                <g fill="#f3ecdf" opacity=".45">
                  {[
                    [84, 96, 2.6],
                    [176, 196, 1.8],
                    [286, 82, 2.2],
                    [118, 322, 1.8],
                    [702, 74, 2.2],
                    [846, 132, 2.8],
                    [930, 248, 1.8],
                    [900, 60, 1.8],
                  ].map(([e, t, n]) => (
                    <circle key={e} cx={e} cy={t} r={n} />
                  ))}
                </g>
                <motion.circle
                  cx="500"
                  cy="430"
                  r={phone ? 205 : 182}
                  fill="#f2b47e"
                  initial={false}
                  animate={{ opacity: 0.07 + (1 - heat) * 0.09, scale: 0.94 + (1 - heat) * 0.16 }}
                  transition={{ duration: 1.5, ease: EXHALE }}
                  style={{ transformOrigin: '50% 50%' }}
                />
                <motion.circle
                  cx="500"
                  cy="430"
                  r={phone ? 172 : 150}
                  fill="#f2b47e"
                  initial={false}
                  animate={{ opacity: 0.12 + (1 - heat) * 0.14, scale: 0.96 + (1 - heat) * 0.1 }}
                  transition={{ duration: 1.5, ease: EXHALE }}
                  style={{ transformOrigin: '50% 50%' }}
                />
                <circle cx="500" cy="430" r={phone ? 142 : 119} fill="#f2b47e" />
                <path d="M0 520 C150 450 330 486 500 524 S850 452 1000 500 V748 H0Z" fill="#244a41" />
                <path d="M0 602 C180 546 360 590 540 598 S860 560 1000 584 V748 H0Z" fill="#2f5d50" />
                <path d="M0 692 C240 670 480 708 720 690 S920 674 1000 686 V748 H0Z" fill="#4e7565" />
              </svg>
              <div ref={diagram} className="relative">
                <svg viewBox="0 0 1000 700" className="relative w-full">
                  <defs>
                    <clipPath id="lp-disc">
                      <circle r="78" />
                    </clipPath>
                    {EDGES.map((e) => (
                      <linearGradient key={e.id} id={`lp-g-${e.id}`} gradientUnits="userSpaceOnUse" x1={NODES[e.from].x} y1={NODES[e.from].y} x2={NODES[e.to].x} y2={NODES[e.to].y}>
                        <stop offset=".2" stopColor={INK[e.from]} />
                        <stop offset=".8" stopColor={INK[e.to]} />
                      </linearGradient>
                    ))}
                  </defs>
                  {EDGES.map((e) => {
                    let b = broken.includes(e.id)
                    return (
                      <g key={e.id} onClick={() => setSel(e.id)} className="cursor-pointer">
                        <path d={path(e)} fill="none" stroke="transparent" strokeWidth={phone ? 90 : 40} />
                        <path d={path(e)} fill="none" stroke="#17302a" strokeOpacity=".6" strokeWidth={phone ? 42 : 30} />
                        <path
                          d={path(e)}
                          pathLength={100}
                          fill="none"
                          stroke={`url(#lp-g-${e.id})`}
                          strokeLinecap="round"
                          style={{
                            strokeWidth: (phone ? 24 : 16) + (sel === e.id ? (phone ? 8 : 5) : 0),
                            strokeDasharray: b ? '39 22 39 0' : '50 0 50 0',
                            transition: 'stroke-width .5s cubic-bezier(.2,.8,.2,1), stroke-dasharray .8s cubic-bezier(.2,.8,.2,1)',
                          }}
                        />
                      </g>
                    )
                  })}
                </svg>
                <PathFlow broken={EDGES.map((e) => broken.includes(e.id))} strength={heat} wide={phone} live={live} />
                <svg viewBox="0 0 1000 700" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
                  {EDGES.map((e, i) => {
                    let b = broken.includes(e.id)
                    return (
                      <g key={e.id} onClick={() => setSel(e.id)} className="pointer-events-auto cursor-pointer">
                        <AnimatePresence>
                          {b && (
                            <motion.g
                              initial={{ scale: 0, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              exit={{ scale: 0, opacity: 0 }}
                              transition={{ duration: 0.6, ease: EXHALE }}
                              style={{ transformOrigin: '50% 50%' }}
                            >
                              <circle cx={bx[i]} cy={by[i]} r={spot} fill="#f2b47e" />
                              <svg x={bx[i] - spot * 0.62} y={by[i] - spot * 0.62} width={spot * 1.24} height={spot * 1.24} viewBox="0 0 24 24" color="#24170a">
                                <Ico n="breakpoint" size={24} stroke={2} />
                              </svg>
                            </motion.g>
                          )}
                        </AnimatePresence>
                      </g>
                    )
                  })}
                  {Object.keys(NODES).map((k) => {
                    let n = NODES[k]
                    return (
                      <g
                        key={k}
                        onClick={() => setSel(k)}
                        className="pointer-events-auto cursor-pointer"
                        role="button"
                        tabIndex={0}
                        aria-label={n.t}
                        onKeyDown={(e) => e.key === 'Enter' && setSel(k)}
                      >
                        <g transform={`translate(${n.x} ${n.y}) scale(${(R / 78).toFixed(3)})`}>
                          <motion.g initial={false} animate={{ scale: sel === k ? 1.06 : 1 }} style={{ transformOrigin: '50% 50%' }} transition={{ duration: 0.6, ease: EXHALE }}>
                            <circle r="89" fill="#17302a" />
                            <circle data-lp="band" r="89" fill={n.b} opacity=".28" />
                            <g clipPath="url(#lp-disc)">
                              <circle r="78" fill={n.c} />
                              <path d="M-88 12C-60 -6 -34 18 0 6S56 -6 88 8V88H-88Z" fill="#000" fillOpacity=".08" />
                              <path d="M-88 46C-52 34 -22 54 16 44S64 38 88 46V88H-88Z" fill="#000" fillOpacity=".15" />
                              {NODE_ART[k]()}
                            </g>
                            <circle r="83.5" fill="none" stroke="#f2b47e" strokeWidth="4" style={{ opacity: +(sel === k), transition: 'opacity .5s' }} />
                            <text y="29" textAnchor="middle" fontSize={phone ? 27 : 23} fontFamily="Fraunces Variable, serif" fill={k === 'anxiety' ? '#24170a' : '#fff8ee'}>
                              {n.t}
                            </text>
                          </motion.g>
                        </g>
                      </g>
                    )
                  })}
                  <text
                    x="500"
                    y={phone ? 372 : 400}
                    textAnchor="middle"
                    fontSize={phone ? 31 : 16}
                    fontFamily="JetBrains Mono Variable, monospace"
                    letterSpacing={phone ? 1 : 3}
                    fill="#4a2a12"
                  >
                    LOOP STRENGTH
                  </text>
                  <motion.text
                    x="500"
                    y={phone ? 462 : 452}
                    textAnchor="middle"
                    fontSize={phone ? 88 : 54}
                    fontFamily="Fraunces Variable, serif"
                    fill="#24170a"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <Count v={Math.round(heat * 100)} dp={0} inside />%
                  </motion.text>
                </svg>
              </div>
            </div>
            <p className="label mt-4 text-center">tap a circle or a path</p>
          </div>
          <div className="lg:min-h-[28rem]">
            <AnimatePresence mode="wait">
              <motion.div
                key={sel}
                initial={{ opacity: 0, y: 16, filter: 'blur(6px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.6, ease: EXHALE }}
              >
                {node && (
                  <>
                    <p className="label" style={{ color: `color-mix(in oklab, ${node.c} 72%, var(--ink))` }}>
                      part of the loop
                    </p>
                    <h2 className="mt-3 text-[3rem]">{node.t}</h2>
                    <p className="mt-4 text-[1.1rem]">
                      {node.does} <SourceTag ids={node.src} />
                    </p>
                    <ul className="mt-5 flex flex-wrap gap-2">
                      {node.feels.map((f: any) => (
                        <li key={f} className="rounded-full border border-line bg-surface px-4 py-2 text-[0.95rem]">
                          {f}
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                {edge && (
                  <>
                    <p className="label">{`→ ${NODES[edge.from].t} to ${NODES[edge.to].t.toLowerCase()}`}</p>
                    <h2 className="mt-3 text-[2.6rem] leading-tight">{edge.label[0].toUpperCase() + edge.label.slice(1)}</h2>
                    <div className="card mt-5 p-5">
                      <p className="label mb-2">a way to step out</p>
                      <p className="serif text-[1.5rem]">{edge.fix}</p>
                      <p className="mt-2">
                        {edge.how} <SourceTag ids={edge.src} />
                      </p>
                      <button
                        onClick={() => setBroken((b: any) => (b.includes(edge.id) ? b.filter((x: any) => x !== edge.id) : [...b, edge.id]))}
                        className={`btn mt-4 ${broken.includes(edge.id) ? 'btn-ghost' : 'btn-accent'}`}
                      >
                        {broken.includes(edge.id) ? 'Undo' : 'Try this break point'}
                      </button>
                    </div>
                  </>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
        <Reveal className="mt-14 grid gap-3 sm:grid-cols-3">
          {EDGES.map((e) => {
            let b = broken.includes(e.id)
            return (
              <button
                key={e.id}
                onClick={() => {
                  setSel(e.id), setBroken((x: any) => (b ? x.filter((y: any) => y !== e.id) : [...x, e.id]))
                }}
                className={`tilt card group relative overflow-hidden p-5 text-start transition-colors duration-500 ${b ? 'border-accent' : ''}`}
              >
                <motion.span className="absolute inset-0 origin-left bg-accent/10" animate={{ scaleX: +!!b }} transition={{ duration: 0.8, ease: EXHALE }} />
                <span className="relative label">{b ? 'switched on' : 'break point'}</span>
                <span className="relative serif mt-2 block text-[1.5rem]">{e.fix}</span>
                <span className="relative mt-1 block text-[0.95rem] text-muted">{e.label}</span>
              </button>
            )
          })}
        </Reveal>
        <AnimatePresence>
          {broken.length === 3 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8, ease: EXHALE }}
              className="mt-8 rounded-[2rem] bg-accent p-8 text-on-accent"
            >
              <p className="serif text-[2rem] leading-tight">
                {'The loop is still there, '}
                <span className="ital">but it turns slowly enough to step out of.</span>
              </p>
              <p className="mt-3 max-w-[60ch] opacity-90">You don’t need all three at once. Pick the one that feels easiest this week. Small breaks add up.</p>
              <div className="mt-5 flex flex-wrap gap-2">
                <Link to="/lifestyle" className="btn bg-on-accent text-accent no-underline">
                  Find a small daily shift →
                </Link>
                <Link to="/toolkit" className="btn border border-on-accent/40 no-underline">
                  Calm toolkit
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>
      {REST}
      <NextRoom from="/loop" />
    </>
  )
}
