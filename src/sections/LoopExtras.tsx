import { LandFoot } from '../components/LandFoot'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence } from 'motion/react'
import { motion } from '../utils/loop'
import { Link } from 'react-router-dom'
import { Reveal, SplitText, EXHALE, useLive, useTurns, LIQUID } from '../utils/motion'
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
const RESULT = {
  sa: { t: 'Stress turning into worry', fix: 'Shrink the problem', how: 'Each evening, write down what is pressing on you and one small step for tomorrow. A named problem with a next step is easier to put down.' },
  ai: { t: 'Worry keeping you awake', fix: 'Give worry a time slot', how: 'Ten minutes of worry time in the early evening, phone out of the bedroom, and slow breathing in bed instead of arguing with your thoughts.' },
  is: { t: 'Tiredness making stress bigger', fix: 'Anchor your mornings', how: 'Same wake-up time every day, daylight within an hour of waking, and no long naps. Your sleep pressure rebuilds and nights get easier.' },
}

/* The loop itself, filling in as you answer: each link is drawn from its own two questions, thicker the more often it happens to you. */
const RING = {
  sa: { d: 'M150 58 C190 66 214 96 218 132', c: '#b04a2e' }, ai: { d: 'M190 186 C160 206 100 206 70 186', c: '#d49a4a' }, is: { d: 'M42 132 C46 96 70 66 110 58', c: '#4e7565' },
} as const
const SPOTS: [number, number, string, string, string][] = [
  [130, 46, '#b04a2e', 'Life stress', 'M3 -13 L-8 3 H-1 L-4 13 L8 -4 H1 Z'], [216, 168, '#d49a4a', 'Anxiety', 'M-11 7 a6 6 0 0 1 1 -12 a8 8 0 0 1 15 -2 a6.5 6.5 0 0 1 5 14 Z'], [44, 168, '#4e7565', 'Poor sleep', 'M4 -12 A12 12 0 1 0 12 5 A9.5 9.5 0 0 1 4 -12 Z'],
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
const WEAR = { sa: ['#a5472d', '#fff3e6'], ai: ['#dba65a', '#24170a'], is: ['#2f5d50', '#f3ecdf'] } as const

export function LinkQuiz() {
  const [a, setA] = useState<Record<number, number>>({})
  const done = Object.keys(a).length === QS.length
  const top = useMemo(() => {
    const s = { sa: 0, ai: 0, is: 0 }
    QS.forEach((q, i) => { s[q.e] += a[i] ?? 0 })
    return (Object.keys(s) as (keyof typeof s)[]).sort((x, y) => s[y] - s[x])[0]
  }, [a])
  return (
    <section className="mx-auto max-w-[84rem] px-5 py-20">
      <div className="grid gap-10 lg:grid-cols-[1fr_0.9fr]">
        <div>
          <p className="label">a 30-second check</p>
          <h2 id="links" className="mt-3 text-[2.4rem] sm:text-[3.2rem]">Which link is <span className="ital text-accent">strongest for you?</span></h2>
          <ol className="mt-8 space-y-4">
            {QS.map((q, i) => (
              <motion.li key={q.q} initial={{ opacity: 0, transform: 'translateX(-10px)' }} whileInView={{ opacity: 1, transform: 'none' }} viewport={{ once: true }} transition={{ delay: i * 0.05, duration: 0.6, ease: EXHALE }}>
                <p className="text-[1.02rem]"><span className="mr-2 font-mono text-[0.8rem] text-muted">0{i + 1}</span>{q.q}</p>
                <div className="mt-2 flex gap-1.5">
                  {['Rarely', 'Sometimes', 'Often'].map((l, v) => (
                    <button key={l} onClick={() => setA((x) => ({ ...x, [i]: v }))} aria-pressed={a[i] === v}
                      className={`tap relative rounded-full border px-4 text-[0.88rem] transition-colors duration-400 ${a[i] === v ? 'border-accent text-on-accent' : 'border-line hover:border-ink/40'}`}>
                      {a[i] === v && <motion.span layoutId={`q${i}`} className="absolute inset-0 rounded-full bg-accent" transition={LIQUID} />}
                      <span className="relative">{l}</span>
                    </button>
                  ))}
                </div>
              </motion.li>
            ))}
          </ol>
        </div>
        <div className="lg:sticky lg:top-28 lg:self-start">
          <AnimatePresence mode="wait">
            {done ? (
              <motion.div key={top} initial={{ opacity: 0, scale: 0.96, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.8, ease: EXHALE }}
                className="relative overflow-hidden rounded-[2rem] p-6 sm:p-8" style={{ background: WEAR[top][0], color: WEAR[top][1] }}>
                <Ring a={a} best={top} className="ms-auto mb-2 block w-36 sm:float-right sm:mb-0 sm:w-44 rtl:sm:float-left" />
                <p className="font-mono text-[0.72rem] tracking-[0.16em] uppercase opacity-80">your strongest link</p>
                <p className="serif mt-3 text-[2.2rem] leading-tight">{RESULT[top].t}</p>
                <div className="clear-both mt-6 rounded-2xl bg-[color-mix(in_oklab,currentColor_11%,transparent)] p-5">
                  <p className="font-mono text-[0.72rem] tracking-[0.16em] uppercase opacity-70">try this first</p>
                  <p className="serif ital mt-2 text-[1.6rem]">{RESULT[top].fix}</p>
                  <p className="mt-2 opacity-85">{RESULT[top].how}</p>
                </div>
                <div className="mt-6 flex flex-wrap gap-2"><Link to="/lifestyle" className="btn no-underline" style={{ background: WEAR[top][1], color: WEAR[top][0] === '#dba65a' ? '#f7e3c3' : WEAR[top][0] }}>Daily shifts →</Link><button onClick={() => setA({})} className="btn border border-current">Start again</button></div>
                <p className="mt-4 text-[0.85rem] opacity-80">A reflection tool, not a test or diagnosis.</p>
              </motion.div>
            ) : (
              <motion.div key="wait" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="card grid min-h-[20rem] place-items-center p-8 text-center">
                <div>
                  <Ring a={a} className="mx-auto block w-full max-w-[19rem]" />
                  <p className="mt-4 text-muted">Answer all six and your result appears here.</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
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
const PHONE_SLOT: Record<number, [number, number]> = { 3: [0, -39], 1: [0, 39], 5: [25, -21], 0: [25, 21], 2: [-25, 21], 4: [-25, -21] }
// asked for every chip on every frame, and reading the window's width makes the browser finish its layout first, so it is remembered
let narrow = typeof window !== 'undefined' && innerWidth < 640
if (typeof window !== 'undefined') addEventListener('resize', () => { narrow = innerWidth < 640 }, { passive: true })
const isPhone = () => narrow
const placeChip = (i: number, turn: number) => {
  if (isPhone()) {
    const [x, y] = PHONE_SLOT[i], k = turn * 40 + i * 1.7
    return `translate(-50%, -50%) translate(${(x + Math.sin(k) * 1.2).toFixed(2)}cqw, ${(y + Math.cos(k * 0.8) * 1.4).toFixed(2)}cqw)`
  }
  const a = (i / FEEDERS.length) * Math.PI * 2 + turn
  return `translate(-50%, -50%) translate(${Math.cos(a) * 40}cqw, ${Math.sin(a) * 42}cqw)`
}

function LiveArt({ children }: { children: (live: boolean, turn: number) => ReactNode }) {
  const [ref, live, turn] = useTurns<HTMLDivElement>()
  return <div ref={ref}>{children(live, turn)}</div>
}

export function Feeders() {
  const [hover, setHover] = useState<number | null>(null)
  const chips = useRef<(HTMLButtonElement | null)[]>([])
  const turn = useRef(0)
  const [ring, live] = useLive<HTMLDivElement>(), wheel = useRef<SVGSVGElement>(null)
  const turning = hover === null && live
  useEffect(() => {
    if (!turning) return
    let raf = 0, last = performance.now()
    const step = (now: number) => {
      turn.current += Math.min(40, Math.max(0, now - last)) * 0.00009; last = now // a long pause does not make it jump
      if (wheel.current) wheel.current.style.transform = `rotate(${turn.current.toFixed(4)}rad)`
      chips.current.forEach((el, i) => { if (el) el.style.transform = placeChip(i, turn.current) })
      raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [turning])
  return (
    <section className="relative overflow-hidden bg-[#1c3a33] pt-20 pb-28 text-[#f3ecdf]">
      {/* the river the wheel stands in, at dusk */}
      <svg viewBox="0 0 1440 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true" className="absolute inset-x-0 bottom-0 h-64 w-full">
        <circle cx="1250" cy="70" r="70" fill="#f2b47e" opacity=".1" /><circle cx="1250" cy="70" r="42" fill="#f2b47e" opacity=".55" />
        <path d="M0 120 C220 60 420 90 640 118 S1120 60 1440 104 V260 H0Z" fill="#244a41" /><path d="M0 176 C260 140 520 170 760 166 S1220 142 1440 160 V260 H0Z" fill="#2f5d50" /><path d="M0 204 C240 194 480 212 720 204 S1200 194 1440 206 V260 H0Z" fill="#5f8a78" />
        <g fill="#f3ecdf" opacity=".4">{[[180, 224, 90], [420, 240, 60], [760, 226, 110], [1010, 242, 70], [1240, 228, 90]].map(([x, y, w]) => <rect key={x} className="st-glint" x={x} y={y} width={w} height="3" rx="1.5" />)}</g>
      </svg>
      <div className="relative mx-auto grid max-w-[84rem] items-center gap-12 px-5 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <p className="font-mono text-[0.72rem] tracking-[0.16em] uppercase opacity-70">small things that add fuel</p>
          <h2 id="wheel" className="mt-3 text-[2.6rem] sm:text-[3.4rem]">What keeps the <span className="ital text-glow">wheel turning.</span></h2>
          <AnimatePresence mode="wait">
            <motion.p key={hover ?? -1} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-6 min-h-[4.5rem] max-w-[44ch] text-[1.1rem] opacity-90">
              {hover === null ? 'Hover or tap a word on the ring. None of these are failures. They are just levers you can pull a little.' : <>{FEEDERS[hover][1]} <SourceTag ids={FEEDERS[hover][2]} tone="inherit" /></>}
            </motion.p>
          </AnimatePresence>
        </div>
        <div ref={ring} className="relative mx-auto aspect-square w-full max-w-[32rem] [container-type:inline-size]">
          {/* a water wheel, the kind that lifted wells across Punjab: each clay pot is one of the things that keeps it going */}
          <svg ref={wheel} viewBox="0 0 200 200" aria-hidden="true" className="absolute inset-[14%] h-[72%] w-[72%] overflow-visible sm:inset-[13%] sm:h-[74%] sm:w-[74%]">
            <g fill="none" stroke="#8a5a2b"><circle cx="100" cy="100" r="86" strokeWidth="7" /><circle cx="100" cy="100" r="70" strokeWidth="3.5" stroke="#a8723c" />{[0, 30, 60, 90, 120, 150].map((r) => <path key={r} d="M100 12 V188" strokeWidth={r % 60 ? 3 : 5.5} transform={`rotate(${r} 100 100)`} />)}</g>
            {FEEDERS.map(([t], i) => (
              <g key={t} transform={`rotate(${i * 60 + 90} 100 100)`}><g className="transition-transform duration-500" style={{ transform: hover === i ? 'scale(1.22)' : 'none', transformBox: 'fill-box', transformOrigin: '50% 50%' }}>
                <path d="M90 6 h20 l-3 5 c8 5 8 19 -2 23 h-10 c-10 -4 -10 -18 -2 -23z" fill={hover === i ? '#f2b47e' : '#c4603f'} className="transition-[fill] duration-500" /><path d="M89 4 h22 v4 h-22z" fill="#8f3f27" />
              </g></g>
            ))}
          </svg>
          {FEEDERS.map(([t], i) => (
            <button key={t} ref={(el) => { chips.current[i] = el }} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(i)} onClick={() => setHover(i)}
              className={`absolute top-1/2 left-1/2 rounded-full border px-3 py-1.5 text-[0.8rem] before:absolute before:-inset-y-1.5 before:inset-x-0 before:content-[''] whitespace-nowrap sm:px-4 sm:py-2 sm:text-[0.9rem] transition-colors duration-500 ${hover === i ? 'border-glow bg-glow text-[#1d2320]' : 'border-[#f3ecdf]/25 bg-[#17302a] text-[#f3ecdf]'}`}
              style={{ transform: placeChip(i, 0), willChange: turning ? 'transform' : undefined }}>{t}</button>
          ))}
          <div className="absolute inset-[35%] grid place-items-center sm:inset-[33%]">
            <motion.div className="h-full w-full rounded-full bg-[#b04a2e] shadow-[0_0_0_7px_#8a5a2b]" animate={live ? { scale: [1, 1.08, 1] } : {}} transition={{ duration: 3, repeat: Infinity }} />
            <span className="serif ital absolute text-[1.15rem] sm:text-[1.4rem]">the loop</span>
          </div>
        </div>
      </div>
    </section>
  )
}
