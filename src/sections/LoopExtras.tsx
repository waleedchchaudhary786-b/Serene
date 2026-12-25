import { buzz } from '../native'
import { LandFoot } from '../components/LandFoot'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, useReducedMotion } from 'motion/react'
import { motion } from '../utils/loop'
import { Link } from 'react-router-dom'
import { Reveal, SplitText, EXHALE, useLive, useTurns } from '../utils/motion'
import { SourceTag } from '../components/SourceTag'

/* ── 1. What happens in the body ─────────────────────────── */
export function InTheBody() {
  const items = [
    { src: ['nidirectAnx'], t: 'The alarm stays on', d: 'Under constant pressure, stress hormones like adrenaline and cortisol keep your body ready for danger. Useful for a sprint, draining for weeks.', c: '#b04a2e', art: 'pulse' },
    { src: ['cbti'], t: 'The brain won’t power down', d: 'An alert brain keeps scanning for problems, so lying in the dark becomes thinking time. The harder you try to sleep, the more awake you feel.', c: '#d49a4a', art: 'waves' },
    { src: ['sleepEmotion'], t: 'Tired makes everything louder', d: 'In one brain-imaging study, a night without sleep made the brain’s emotion centre about 60% more reactive, while the part that calms it connected less.', c: '#4e7565', art: 'volume' },
  ] as const
  return (
    <section id="inside" className="mx-auto max-w-[84rem] px-5 py-20">
      <p className="label">what is going on inside</p>
      <SplitText as="h2" inView className="mt-3 block max-w-[18ch] text-[2.6rem] sm:text-[3.6rem]" words={['Why', 'the', 'loop', 'is', ['so', 'ital text-alert'], ['hard', 'ital text-alert'], ['to', 'ital text-alert'], ['leave.', 'ital text-alert']]} />
      <Reveal stagger={0.12} className="mt-10 grid gap-4 md:grid-cols-3">
        {items.map((it) => (
          <div key={it.t} className="card h-full overflow-hidden p-6">
            <div className="relative -mx-6 -mt-6 mb-5 overflow-hidden px-8 pt-7 pb-12" style={{ background: it.c }}>
            <LandFoot far="rgb(0 0 0 / .1)" near="rgb(0 0 0 / .17)" className="h-20" />
            <LiveArt>{(live, turn) => <svg key={turn} viewBox="0 0 200 80" className="relative h-20 w-full">
              {it.art === 'pulse' && <motion.path d="M0 40 H60 L72 14 L86 66 L98 30 L108 40 H200" fill="none" stroke="#fff4e4" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"
                initial={{ pathLength: 0 }} animate={live ? { pathLength: 1 } : { pathLength: 1 }} transition={live ? { duration: 1.6, repeat: Infinity, repeatDelay: 0.6, ease: 'easeInOut' } : { duration: 0 }} />}
              {/* waves of alertness: they settle for a moment, a thought pops up, and they rise again */}
              {it.art === 'waves' && <>
                <defs>
                  <linearGradient id="lp-wave-fade"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".2" stopColor="#fff" /><stop offset=".8" stopColor="#fff" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
                  <mask id="lp-wave-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="200" height="80"><rect width="200" height="80" fill="url(#lp-wave-fade)" /></mask>
                </defs>
                <g mask="url(#lp-wave-mask)">{[0, 1, 2].map((k) => {
                  const y = 36 + k * 7
                  return <motion.path key={k} d={`M0 ${y} Q25 ${y - 38} 50 ${y} T100 ${y} T150 ${y} T200 ${y} T250 ${y} T300 ${y}`} fill="none" stroke="#fff4e4" strokeWidth="2.5" strokeLinecap="round" vectorEffect="non-scaling-stroke" opacity={1 - k * 0.3}
                    initial={{ x: 0, scaleY: 1 }} animate={live ? { x: [0, -100], scaleY: [1, 0.18, 0.18, 1.2, 1] } : { x: 0, scaleY: 1 }}
                    transition={live ? { x: { duration: 5 + k * 2, repeat: Infinity, ease: 'linear' }, scaleY: { duration: 7, times: [0, 0.5, 0.6, 0.72, 1], repeat: Infinity, delay: k * 0.12, ease: 'easeInOut' } } : { duration: 0 }} />
                })}</g>
                {[[58, 14], [102, 8], [144, 15]].map(([x, y], k) => <motion.circle key={`th${k}`} cx={x} cy={y} r="3" fill="#fff4e4" initial={{ opacity: 0, y: 8 }}
                  animate={live ? { opacity: [0, 0, 0.9, 0, 0], y: [8, 8, 0, -5, -5] } : { opacity: 0, y: 8 }}
                  transition={live ? { duration: 7, times: [0, 0.62, 0.72, 0.88, 1], repeat: Infinity, delay: k * 0.18, ease: 'easeInOut' } : { duration: 0 }} />)}
              </>}
              {it.art === 'volume' && [0, 1, 2, 3, 4, 5, 6].map((k) => <motion.rect key={k} x={20 + k * 24} width="12" rx="6" fill="#fff4e4"
                initial={{ height: 20 + k * 7, y: 30 - k * 3.5 }}
                animate={live ? { height: [20 + k * 7, 10 + k * 2, 20 + k * 7], y: [30 - k * 3.5, 35 - k, 30 - k * 3.5] } : { height: 20 + k * 7, y: 30 - k * 3.5 }} transition={live ? { duration: 3.2, repeat: Infinity, delay: k * 0.16, ease: [0.37, 0, 0.63, 1] } : { duration: 0.8, ease: [0.37, 0, 0.63, 1] }} />)}
            </svg>}</LiveArt>
            </div>
            <h3 className="text-[1.7rem]">{it.t}</h3>
            <p className="mt-2 text-[0.98rem] text-muted">{it.d}</p>
            <SourceTag ids={[...it.src]} className="mt-3" />
          </div>
        ))}
      </Reveal>
    </section>
  )
}

/* ── 2. An example week ──────────────────────────────────── */
export { ExampleWeek } from './ExampleWeek'

const QS: { q: string; e: 'sa' | 'ai' | 'is' }[] = [
  { q: 'Pressure from school, work or home is on my mind most of the day', e: 'sa' },
  { q: 'When something goes wrong, I keep imagining the worst outcome', e: 'sa' },
  { q: 'My mind gets busiest when I lie down at night', e: 'ai' },
  { q: 'I check my phone in bed to distract myself from worries', e: 'ai' },
  { q: 'When I am tired, small problems feel huge', e: 'is' },
  { q: 'My wake-up time changes a lot from day to day', e: 'is' },
]
const RESULT: Record<string, { t: string; fix: string; how: string }> = {
  sa: { t: 'Stress turning into worry', fix: 'Shrink the problem', how: 'Each evening, write down what is pressing on you and one small step for tomorrow. A named problem with a next step is easier to put down.' },
  ai: { t: 'Worry keeping you awake', fix: 'Give worry a time slot', how: 'Ten minutes of worry time in the early evening, phone out of the bedroom, and slow breathing in bed instead of arguing with your thoughts.' },
  is: { t: 'Tiredness making stress bigger', fix: 'Anchor your mornings', how: 'Same wake-up time every day, daylight within an hour of waking, and no long naps. Your sleep pressure rebuilds and nights get easier.' },
}

/* The loop itself, filling in as you answer: each link is drawn from its own two questions, thicker the more often it happens to you. */
const RING = {
    sa: { d: 'M150 58 C190 66 214 96 218 132', c: '#c4603f' },
    ai: { d: 'M190 186 C160 206 100 206 70 186', c: '#d49a4a' },
    is: { d: 'M42 132 C46 96 70 66 110 58', c: '#87a08a' },
  }
const SPOTS: any[] = [
    [130, 46, '#c4603f', 'Life stress', 'M3 -13 L-8 3 H-1 L-4 13 L8 -4 H1 Z'],
    [216, 168, '#d49a4a', 'Anxiety', 'M-11 7 a6 6 0 0 1 1 -12 a8 8 0 0 1 15 -2 a6.5 6.5 0 0 1 5 14 Z'],
    [44, 168, '#5f8a78', 'Poor sleep', 'M4 -12 A12 12 0 1 0 12 5 A9.5 9.5 0 0 1 4 -12 Z'],
  ]
function Ring({ a, best, className = '' }: { a: Record<number, number>; best?: keyof typeof RING; className?: string }) {
  return (
    <svg viewBox="0 0 260 240" className={className} role="img" aria-label={`${Object.keys(a).length}/${QS.length}`}>
      {(Object.keys(RING) as (keyof typeof RING)[]).map((k) => {
        const mine = QS.map((q, i) => (q.e === k ? a[i] : undefined)).filter((v) => v !== undefined), sum = mine.reduce((x, y) => x + y, 0)
        return (
          <g key={k} fill="none" strokeLinecap="round" opacity={best && best !== k ? 0.45 : 1}>
            <path d={RING[k].d} stroke="currentColor" strokeOpacity=".16" strokeWidth="6" />
            <motion.path d={RING[k].d} stroke={best ? 'currentColor' : RING[k].c} initial={false} animate={{ pathLength: mine.length / 2, strokeWidth: 6 + sum * 2.2, opacity: mine.length ? 1 : 0 }} transition={{ duration: 0.8, ease: EXHALE }} />
          </g>
        )
      })}
      {SPOTS.map(([x, y, c, t, d]) => (
        <g key={t} transform={`translate(${x} ${y})`}>
          <circle r="27" fill={best ? 'currentColor' : c} fillOpacity={best ? 0.16 : 1} /><path d={d} fill={best ? 'currentColor' : '#fff6ec'} />
          {!best && <text y="46" textAnchor="middle" fontSize="13.5" fill="currentColor">{t}</text>}
        </g>
      ))}
      {!best && <text x="130" y="140" textAnchor="middle" fontSize="30" fill="currentColor" className="serif">{Object.keys(a).length}/{QS.length}</text>}
    </svg>
  )
}
/** The result wears the colour of the part of the loop its link starts from. */
const WEAR = { sa: ['#a5472d', '#fff3e6'], ai: ['#dba65a', '#24170a'], is: ['#2f5d50', '#f3ecdf'] } as Record<string, readonly string[]>

/** Rarely, sometimes, often: the same window with the water coming higher. */
const Tide = ({ v }: { v: number }) => (
  <svg viewBox="0 0 80 92" aria-hidden="true" className="lq-win">
    <path d="M0 92V40a40 40 0 0 1 80 0V92Z" fill={['#f2b47e', '#d98a5a', '#5d7686'][v]} /><circle cx="54" cy={[34, 38, 34][v]} r="12" fill="#fbe3b0" opacity={[1, 0.95, 0.75][v]} />
    <g className="lq-sea"><path d={`M-20 ${[78, 64, 50][v]}q10 -7 20 0t20 0 20 0 20 0 20 0 20 0V92H-20Z`} fill={['#4e7565', '#3f6676', '#2d4a63'][v]} /></g>
    <path d={`M-10 ${[86, 77, 66][v]}q12 -6 24 0t24 0 24 0 24 0V92H-10Z`} fill={['#2f5d50', '#2d4a63', '#1d3247'][v]} />
  </svg>
)

export function LinkQuiz() {
  let [a, setA] = useState<any>({}),
    [at, setAt] = useState(0),
    done = Object.keys(a).length === QS.length,
    top = useMemo(() => {
      let s: Record<string, number> = { sa: 0, ai: 0, is: 0 }
      return (
        QS.forEach((q, i) => {
          s[q.e] += a[i] ?? 0
        }),
        Object.keys(s).sort((x, y) => s[y] - s[x])[0]
      )
    }, [a]),
    box = useRef<any>(null),
    calm = useReducedMotion(),
    // an answer moves on to the next question that is still open
    answer = (v: number) => {
      const n = { ...a, [at]: v }
      setA(n)
      buzz(Object.keys(n).length === QS.length ? 'done' : 'latch')
      const open = [...QS.keys()].map((k) => (at + 1 + k) % QS.length).find((k) => n[k] === undefined)
      if (open !== undefined) setTimeout(() => setAt(open), calm ? 0 : 320)
    },
    again = () => {
      setA({})
      setAt(0)
      let e = document.getElementById('links')
      e && e.getBoundingClientRect().top < 0 && e.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' })
    }
  ;useEffect(() => {
    let e = box.current
    done && e && e.getBoundingClientRect().top > innerHeight * 0.55 && e.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' })
  }, [done])
  return (
    <section className="mx-auto max-w-[84rem] px-5 py-20">
      <div>
        <p className="label">a 30-second check</p>
        <h2 id="links" style={{ scrollMarginTop: '7rem' }} className="mt-3 text-[2.4rem] sm:text-[3.2rem]">
          {'Which link is '}
          <span className="ital text-accent">strongest for you?</span>
        </h2>
        <div className="card mt-8 grid overflow-hidden lg:grid-cols-[1fr_0.9fr]">
          <div className="lq">
            <ol className="lq-dots" aria-label="Questions">
              {QS.map((q, i) => <li key={q.q}><button type="button" onClick={() => { setAt(i); buzz('tick') }} aria-label={`Question ${i + 1}`} aria-current={at === i ? 'step' : undefined} data-done={a[i] !== undefined || undefined}><i /></button></li>)}
            </ol>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={at} initial={{ opacity: 0, x: calm ? 0 : 26 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: calm ? 0 : -20, transition: { duration: 0.18 } }} transition={{ duration: 0.45, ease: EXHALE }} className="lq-q">
                <p className="serif" id={`link-q${at}`}>{QS[at].q}</p>
                <div role="group" aria-labelledby={`link-q${at}`} className="lq-a">
                  {['Rarely', 'Sometimes', 'Often'].map((l, v) => (
                    <button key={l} type="button" aria-pressed={a[at] === v} onClick={() => answer(v)}><Tide v={v} />{l}</button>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
            <button type="button" className="lq-back" disabled={at === 0} onClick={() => { setAt(at - 1); buzz('tick') }}>Back a question</button>
          </div>
          <div
            ref={box}
            className="relative grid overflow-hidden"
            style={{
              minWidth: 0,
              minHeight: '26rem',
              scrollMarginTop: '6.5rem',
              background: done ? WEAR[top][0] : '#1c3a33',
              color: done ? WEAR[top][1] : '#f3ecdf',
              transition: 'background-color .6s, color .6s',
            }}
          >
            <AnimatePresence mode="wait">
              {done ? (
                <motion.div
                  key={top}
                  initial={{ opacity: 0, scale: 0.96, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.8, ease: EXHALE }}
                  className="relative p-6 sm:p-8"
                  style={{ isolation: 'isolate', alignContent: 'center', paddingBottom: '5.5rem' }}
                >
                  <span aria-hidden="true" style={{ position: 'absolute', inset: 0, zIndex: -1 }}>
                    <LandFoot far="rgb(0 0 0 / .08)" near="rgb(0 0 0 / .14)" className="h-28" />
                  </span>
                  <Ring a={a} best={top as any} className="ms-auto mb-2 block w-36 sm:float-right sm:mb-0 sm:w-44 rtl:sm:float-left" />
                  <p className="font-mono text-[0.72rem] tracking-[0.16em] uppercase opacity-80">your strongest link</p>
                  <p className="serif mt-3 text-[2.2rem] leading-tight">{RESULT[top].t}</p>
                  <div className="clear-both mt-6 rounded-2xl bg-[color-mix(in_oklab,currentColor_11%,transparent)] p-5">
                    <p className="font-mono text-[0.72rem] tracking-[0.16em] uppercase opacity-70">try this first</p>
                    <p className="serif ital mt-2 text-[1.6rem]">{RESULT[top].fix}</p>
                    <p className="mt-2 opacity-85">{RESULT[top].how}</p>
                  </div>
                  <div className="mt-6 flex flex-wrap gap-2">
                    <Link to="/lifestyle" className="btn no-underline" style={{ background: WEAR[top][1], color: WEAR[top][0] === '#dba65a' ? '#f7e3c3' : WEAR[top][0] }}>
                      Daily shifts →
                    </Link>
                    <button type="button" onClick={again} className="btn border border-current">
                      Start again
                    </button>
                  </div>
                  <p className="mt-4 text-[0.85rem] opacity-80">A reflection tool, not a test or diagnosis.</p>
                </motion.div>
              ) : (
                <motion.div
                  key={'wait'}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="relative grid place-items-center p-6 text-center sm:p-8"
                  style={{ isolation: 'isolate', paddingBottom: '6.5rem' }}
                >
                  <div className="w-full">
                    <span aria-hidden="true" style={{ position: 'absolute', inset: 0, zIndex: -1 }}>
                      <LandFoot far="#244a41" mid="#2f5d50" near="#4e7565" className="h-28" />
                    </span>
                    <Ring a={a} className="mx-auto block w-full max-w-[19rem]" />
                    <p className="mt-4 opacity-90">Answer all six and your result appears here.</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ── 4. Things that feed the loop ────────────────────────── */
const FEEDERS: [string, string, string[]][] = [
  ['Late caffeine', 'A review of 24 studies found caffeine cut sleep by about 45 minutes. Its advice is to have your last coffee about 9 hours before bed.', ['caffeine']],
  ['Late-night screens', 'Bright light late in the evening pushes your body clock later, so sleep comes later too.', ['light']],
  ['Long naps', 'Long daytime naps can make it harder to sleep at night. If nights are hard, keep a nap to 20 minutes or less.', ['healthGovSleep']],
  ['Being alone with it', 'Good relationships are one of the main supports for mental wellbeing. Saying worries out loud shrinks them.', ['nhs5steps']],
  ['No daylight', 'Morning light shifts your body clock earlier, which helps you feel sleepy at a sensible time.', ['light']],
  ['Alcohol', 'It can make you drowsy at first, but it causes lighter, broken sleep later in the night.', ['alcohol']],
]

/* On phones the words get set places around a smaller centre, longer words on top and bottom, shorter ones at the sides,
   so nothing covers the centre or runs off the screen. They sway a little instead of orbiting. */
const PHONE_SLOT = [
    [66, -112],
    [124, 0],
    [62, 106],
    [-62, 106],
    [-124, 0],
    [-66, -112],
  ]

function LiveArt({ children }: { children: (live: boolean, turn: number) => ReactNode }) {
  const [ref, live, turn] = useTurns<HTMLDivElement>()
  return <div ref={ref}>{children(live, turn)}</div>
}

const TONE: any[] = [
    ['#b04a2e', '#fff3e6'],
    ['#1d2b45', '#f3ecdf'],
    ['#3f6557', '#f3ecdf'],
    ['#87a08a', '#1d2320'],
    ['#4f5d70', '#f3ecdf'],
    ['#c98b6b', '#24170a'],
  ]

const lift = (i: any, turn: any) => {
    let n = ((i * 60 - 60) * Math.PI) / 180
    return [Math.cos(n) * turn, Math.sin(n) * turn]
  }

const segment = (e: any) => {
    let t = (t: any, n: any) => {
      let r = ((e * 60 - 60) * Math.PI) / 180 + n * (Math.PI / 6 - Math.asin(9 / t))
      return `${(240 + t * Math.cos(r)).toFixed(1)} ${(240 + t * Math.sin(r)).toFixed(1)}`
    }
    return `M${t(178, -1)}A178 178 0 0 1 ${t(178, 1)}L${t(66, 1)}A66 66 0 0 0 ${t(66, -1)}Z`
  }

const STARS: Record<number, number[][]> = {
    0: [
      [36, -20, 2],
      [43, 8, 1.5],
      [-38, -26, 1.6],
    ],
    1: [
      [30, -60, 2],
      [42, -32, 1.5],
      [-37, -22, 1.6],
    ],
    2: [
      [38, -32, 2],
      [48, -10, 1.5],
      [-39, -12, 1.6],
    ],
    5: [
      [-36, -20, 2],
      [-43, 8, 1.5],
      [38, -26, 1.6],
    ],
  }

const landTint: any = (e: any) => (TONE[e][1] === '#f3ecdf' || TONE[e][1] === '#fff3e6' ? ['#000', 0.12, 0.18] : ['#fff', 0.13, 0.17])

const LINE: any = { fill: 'none', stroke: 'currentColor', strokeWidth: '2.6', strokeLinecap: 'round', strokeLinejoin: 'round' }

const FEED_ICON = [
    () => (
      <>
        <path d="M10 21h24v10a10 10 0 0 1-10 10h-4a10 10 0 0 1-10-10z" fill="currentColor" />
        <path {...LINE} d="M34 25h2.5a4.8 4.8 0 0 1 0 9.6H33M8 45h28" />
        <path {...LINE} opacity=".7" d="M17 15c-3-4 3-5 0-9M27 15c-3-4 3-5 0-9" />
      </>
    ),
    () => (
      <>
        <rect x="13" y="4" width="22" height="40" rx="4.5" fill="currentColor" />
        <rect x="16.5" y="9" width="15" height="27" rx="1.5" fill="var(--seg)" />
        <circle cx="24" cy="40" r="1.6" fill="var(--seg)" />
        <path {...LINE} d="M20 16h8M20 22h5M20 28h7" />
        <path {...LINE} opacity=".7" d="M7 15l-3.5-2M7 24H2.5M7 33l-3.5 2M41 15l3.5-2M41 24h4.5M41 33l3.5 2" />
      </>
    ),
    () => (
      <>
        <path d="M4 31h40v7H4z" fill="currentColor" />
        <path {...LINE} d="M4 17v26M44 31v12" />
        <circle cx="13" cy="25" r="5" fill="currentColor" />
        <path d="M20 30c0-6 5-10 11-10h4c5 0 9 4 9 10z" fill="currentColor" opacity=".65" />
        <path {...LINE} d="M29 5h8l-8 8h8M20 11h5l-5 5h5" />
      </>
    ),
    () => (
      <>
        <circle cx="15" cy="16" r="6" fill="currentColor" />
        <path d="M5 39c0-10 3-15 10-15s10 5 10 15z" fill="currentColor" />
        <g opacity=".75" strokeDasharray="2.5 4.5">
          <circle {...LINE} strokeWidth="2" cx="35" cy="17" r="5" />
          <path {...LINE} strokeWidth="2" d="M28 38c0-9 2-13 7-13s8 4 8 13" />
        </g>
        <path {...LINE} d="M3 42h42" />
      </>
    ),
    () => (
      <>
        <rect x="9" y="8" width="30" height="33" fill="currentColor" opacity=".3" />
        <path d="M9 8h14c0 12-2 23-8 33H9zM39 8H25c0 12 2 23 8 33h6z" fill="currentColor" />
        <path {...LINE} d="M4 6h40M12 44h24" />
      </>
    ),
    () => (
      <>
        <path d="M14.4 22h19.2L31.8 41H16.2z" fill="currentColor" />
        <path {...LINE} d="M12 8h24l-3 34H15z" />
        <rect x="19" y="25" width="7" height="7" rx="1.5" transform="rotate(-14 22 28)" fill="var(--seg)" opacity=".6" />
      </>
    ),
  ]

function WheelDrawing({ box: e, on: t, pick: n, set: r }: any) {
  let i = useRef<any>(null),
    a = useRef(0),
    o = useRef(0),
    hubG = useRef<any>(null),
    hubA = useRef(0),
    flow = useRef<any>(null),
    s = useRef<any>(null)
  return (
    (s.current = n),
    useEffect(() => {
      if (!t) return
      let e = 0,
        n = performance.now(),
        r = (t: any) => {
          let c = Math.min(40, Math.max(0, t - n))
          ;(n = t),
            (o.current += ((s.current === null ? 1 : 0.12) - o.current) * Math.min(1, c / 700)),
            (a.current = (a.current + c * 0.0085 * o.current * (1 + 0.45 * Math.sin((a.current * Math.PI) / 15))) % 360),
            (hubA.current = (hubA.current + c * 0.026 * o.current) % 360),
            hubG.current?.setAttribute('transform', `rotate(${hubA.current.toFixed(2)} 240 240)`),
            flow.current && (flow.current.style.opacity = (0.2 + 0.8 * o.current).toFixed(2)),
            i.current?.setAttribute('transform', `rotate(${a.current.toFixed(2)} 240 240)`),
            (e = requestAnimationFrame(r))
        }
      return (e = requestAnimationFrame(r)), () => cancelAnimationFrame(e)
    }, [t]),
    (
      <div ref={e} onMouseLeave={() => r(null)} className="relative mx-auto aspect-square w-full max-w-[32rem] [container-type:inline-size]">
        <svg viewBox="0 0 480 480" aria-hidden="true" className="absolute inset-0 h-full w-full overflow-visible">
          <g fill="none" strokeLinecap="round">
            <path d="M240 240 L138 512 M240 240 L342 512" stroke="#6d4520" strokeWidth="15" />
            <path d="M150 482 H330" stroke="#8a5a2b" strokeWidth="10" />
            <path d="M112 516 H168 M314 516 H372" stroke="#f3ecdf" strokeOpacity=".45" strokeWidth="3" />
          </g>
          <circle cx="240" cy="240" r="190" fill="#17302a" />
          <circle cx="240" cy="240" r="51" fill="#dba65a" stroke="#8a5a2b" strokeWidth="5" />
          <g ref={hubG}>
            {[0, 180].map((e) => (
              <g key={e} transform={`rotate(${e} 240 240)`}>
                <path d="M203.6 219A42 42 0 0 1 265.9 206.9" fill="none" stroke="#7d3420" strokeWidth="3.2" strokeLinecap="round" />
                <path d="M268.6 202.1L273.1 214.1L262 210.8Z" fill="#7d3420" stroke="#7d3420" strokeWidth="1.6" strokeLinejoin="round" />
              </g>
            ))}
          </g>
          <g ref={i}>
            <circle cx="240" cy="240" r="196" fill="none" stroke="#8a5a2b" strokeWidth="11" />
            <circle cx="240" cy="240" r="196" fill="none" stroke="#c99a63" strokeWidth="2.5" strokeDasharray="3 17.53" strokeLinecap="round" />
            {Array.from({ length: 12 }, (_, t) => (
              <g key={t} transform={`rotate(${t * 30} 240 240) translate(240 27) rotate(90)`}>
                <path d="M-7 -12h14l-2 4c10 4 11 17 2 22h-14c-9 -5 -8 -18 2 -22z" fill={t % 2 ? '#c98b6b' : '#c4603f'} />
                <path d="M-11 3q11 5 22 0" fill="none" stroke="#f3ecdf" strokeOpacity=".7" strokeWidth="2" />
                <rect x="-9.5" y="-16" width="19" height="5" rx="2" fill="#8f3f27" />
              </g>
            ))}
          </g>
          {t && (
            <g ref={flow}>
              {[
                ['M466 256C471 320 467 410 470 506', 4, 0.6, 1.1],
                ['M472 268C475 330 473 420 475 506', 2.2, 0.4, 0.85],
              ].map(([e, t, x, y]) => (
                <motion.path
                  key={e}
                  d={e as string}
                  fill="none"
                  stroke="#8fb2c9"
                  strokeOpacity={x}
                  strokeWidth={t}
                  strokeLinecap="round"
                  strokeDasharray="26 14 10 18"
                  initial={{ strokeDashoffset: 0 }}
                  animate={{ strokeDashoffset: -68 }}
                  transition={{ duration: y as number, repeat: Infinity, ease: 'linear' }}
                />
              ))}
              {[0, 1, 2].map((e) => (
                <motion.ellipse
                  key={`r${e}`}
                  cx="471"
                  cy="510"
                  fill="none"
                  stroke="#cfe0ea"
                  strokeWidth="2"
                  initial={{ rx: 3, ry: 1, opacity: 0 }}
                  animate={{ rx: [3, 12, 26], ry: [1, 3.2, 7], opacity: [0, 0.75, 0] }}
                  transition={{ duration: 2.4, repeat: Infinity, delay: e * 0.8, ease: 'easeOut' }}
                />
              ))}
              {[0, 1, 2].map((e) => (
                <motion.circle
                  key={`d${e}`}
                  cx={467 + (e % 2) * 6}
                  cy="262"
                  r={3.4 - e * 0.5}
                  fill="#8fb2c9"
                  initial={{ opacity: 0, y: 0 }}
                  animate={{ opacity: [0, 0.9, 0.9, 0], y: [0, 40, 170, 230] }}
                  transition={{ duration: 2, repeat: Infinity, delay: e * 0.65, ease: 'easeIn' }}
                />
              ))}
            </g>
          )}
          {FEEDERS.map(([i], turn) => {
            let k = n === turn,
              [a, o] = lift(turn, k ? 7 : 0)
            let s = segment(turn),
              [c, l, u] = landTint(turn)
            return (
              <g
                key={i}
                onMouseEnter={() => r(turn)}
                onClick={() => r(turn)}
                strokeLinejoin="round"
                style={{ cursor: 'pointer', transform: `translate(${a.toFixed(1)}px, ${o.toFixed(1)}px)`, transition: 'transform .5s cubic-bezier(.2,.8,.2,1)' }}
              >
                <mask id={`rw-card-${turn}`} maskUnits="userSpaceOnUse" x="0" y="0" width="480" height="480">
                  <path d={s} fill="#fff" stroke="#fff" strokeWidth="10" />
                </mask>
                <path d={s} fill="#f2b47e" stroke="#f2b47e" strokeWidth="18" style={{ opacity: +k, transition: 'opacity .4s' }} />
                <path d={s} fill={TONE[turn][0]} stroke={TONE[turn][0]} strokeWidth="10" />
                <g mask={`url(#rw-card-${turn})`}>
                  <g transform={`translate(${240 + PHONE_SLOT[turn][0]} ${240 + PHONE_SLOT[turn][1]})`}>
                    {(STARS[turn] ?? []).map(([e, n, r]: any) => (
                      <circle key={e} cx={e} cy={n} r={r} fill={TONE[turn][1]} opacity=".6" />
                    ))}
                    <path transform={`translate(${((turn * 23) % 50) - 25} 0)`} d="M-150 16C-112 -4 -78 26 -40 14S28 -6 66 10S122 20 150 8V120H-150Z" fill={c} fillOpacity={l} />
                    <path transform={`translate(${((turn * 31) % 44) - 22} 0)`} d="M-150 44C-108 30 -70 54 -28 44S46 32 84 46S128 42 150 38V120H-150Z" fill={c} fillOpacity={u} />
                  </g>
                </g>
              </g>
            )
          })}
        </svg>
        {FEEDERS.map(([i], t) => {
          let i_2 = n === t,
            [a, o] = lift(t, i_2 ? 7 : 0)
          return (
            <button
              key={i}
              type="button"
              aria-pressed={i_2}
              onMouseEnter={() => r(t)}
              onFocus={() => r(t)}
              onClick={() => r(t)}
              className="serif absolute top-1/2 left-1/2 flex flex-col items-center rounded-2xl text-center font-semibold"
              style={{
                ['--seg' as any]: i_2 ? '#f2b47e' : TONE[t][0],
                color: TONE[t][1],
                width: '22.5cqw',
                gap: '.8cqw',
                fontSize: 'clamp(.76rem, 3.1cqw, 1rem)',
                lineHeight: 1.12,
                transform: `translate(-50%, -50%) translate(${((PHONE_SLOT[t][0] + a) / 4.8).toFixed(2)}cqw, ${((PHONE_SLOT[t][1] + o) / 4.8).toFixed(2)}cqw)`,
                transition: 'transform .5s cubic-bezier(.2,.8,.2,1), color .4s',
              }}
            >
              <span
                aria-hidden="true"
                className="grid shrink-0 place-items-center rounded-full"
                style={{
                  width: '11.4cqw',
                  height: '11.4cqw',
                  color: i_2 ? '#24170a' : TONE[t][1],
                  background: i_2 ? '#f2b47e' : `color-mix(in oklab, ${TONE[t][1]} 16%, transparent)`,
                  transition: 'background .4s, color .4s',
                }}
              >
                <svg viewBox="0 0 48 48" style={{ width: '7.6cqw', height: '7.6cqw' }}>
                  {FEED_ICON[t]()}
                </svg>
              </span>
              <span>{i}</span>
            </button>
          )
        })}
        <span
          className="serif ital pointer-events-none absolute top-1/2 left-1/2 whitespace-nowrap"
          style={{ transform: 'translate(-50%, -50%)', color: '#24170a', fontSize: 'clamp(.95rem, 4.2cqw, 1.3rem)', lineHeight: 1 }}
        >
          the loop
        </span>
      </div>
    )
  )
}









export function Feeders() {
  let [hover, setHover] = useState<any>(null),
    [ring, live] = useLive<HTMLDivElement>()
  return (
    <section className="relative overflow-hidden bg-[#1c3a33] pt-20 pb-28 text-[#f3ecdf]">
      <svg viewBox="0 0 1440 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true" className="absolute inset-x-0 bottom-0 h-64 w-full">
        <circle cx="1250" cy="70" r="70" fill="#f2b47e" opacity=".1" />
        <circle cx="1250" cy="70" r="42" fill="#f2b47e" opacity=".55" />
        <path d="M0 120 C220 60 420 90 640 118 S1120 60 1440 104 V260 H0Z" fill="#244a41" />
        <path d="M0 176 C260 140 520 170 760 166 S1220 142 1440 160 V260 H0Z" fill="#2f5d50" />
        <path d="M0 204 C240 194 480 212 720 204 S1200 194 1440 206 V260 H0Z" fill="#5f8a78" />
        <g fill="#f3ecdf" opacity=".4">
          {[
            [180, 224, 90],
            [420, 240, 60],
            [760, 226, 110],
            [1010, 242, 70],
            [1240, 228, 90],
          ].map(([x, y, w]) => (
            <rect key={x} className="st-glint" x={x} y={y} width={w} height="3" rx="1.5" />
          ))}
        </g>
      </svg>
      <div className="relative mx-auto grid max-w-[84rem] items-center gap-12 px-5 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <p className="font-mono text-[0.72rem] tracking-[0.16em] uppercase opacity-70">small things that add fuel</p>
          <h2 id="wheel" className="mt-3 text-[2.6rem] sm:text-[3.4rem]">
            {'What keeps the '}
            <span className="ital text-glow">wheel turning.</span>
          </h2>
          <AnimatePresence mode="wait">
            <motion.p
              key={hover ?? -1}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-6 min-h-[4.5rem] max-w-[44ch] text-[1.1rem] opacity-90"
            >
              {hover === null ? (
                'Hover or tap a word on the ring. None of these are failures. They are just levers you can pull a little.'
              ) : (
                <>
                  {FEEDERS[hover][1]} <SourceTag ids={FEEDERS[hover][2]} tone="inherit" />
                </>
              )}
            </motion.p>
          </AnimatePresence>
        </div>
        <WheelDrawing box={ring} on={live} pick={hover} set={setHover} />
      </div>
    </section>
  )
}
