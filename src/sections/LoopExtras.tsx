import { useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useAnimationFrame, useReducedMotion } from 'motion/react'
import { Link } from 'react-router-dom'
import { Reveal, SplitText, EXHALE } from '../utils/motion'
import { SourceTag } from '../components/SourceTag'

/* ── 1. What happens in the body ─────────────────────────── */
export function InTheBody() {
  const items = [
    { src: ['nidirectAnx'], t: 'The alarm stays on', d: 'Under constant pressure, stress hormones like adrenaline and cortisol keep your body ready for danger. Useful for a sprint, draining for weeks.', c: '#b04a2e', art: 'pulse' },
    { src: ['cbti'], t: 'The brain won’t power down', d: 'An alert brain keeps scanning for problems, so lying in the dark becomes thinking time. The harder you try to sleep, the more awake you feel.', c: '#d49a4a', art: 'waves' },
    { src: ['sleepEmotion'], t: 'Tired makes everything louder', d: 'In one brain-imaging study, a night without sleep made the brain’s emotion centre about 60% more reactive, while the part that calms it connected less.', c: '#4e7565', art: 'volume' },
  ] as const
  return (
    <section className="mx-auto max-w-[84rem] px-5 py-20">
      <p className="label">§ what is going on inside</p>
      <SplitText as="h2" inView className="mt-3 block max-w-[18ch] text-[2.6rem] sm:text-[3.6rem]" words={['Why', 'the', 'loop', 'is', ['so', 'ital text-alert'], ['hard', 'ital text-alert'], ['to', 'ital text-alert'], ['leave.', 'ital text-alert']]} />
      <Reveal stagger={0.12} className="mt-10 grid gap-4 md:grid-cols-3">
        {items.map((it) => (
          <div key={it.t} className="card h-full overflow-hidden p-6">
            <svg viewBox="0 0 200 80" className="h-20 w-full">
              {it.art === 'pulse' && <motion.path d="M0 40 H60 L72 14 L86 66 L98 30 L108 40 H200" fill="none" stroke={it.c} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"
                initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: false }} transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 0.6, ease: 'easeInOut' }} />}
              {it.art === 'waves' && [0, 1, 2].map((k) => <motion.path key={k} d="M0 40 Q25 10 50 40 T100 40 T150 40 T200 40" fill="none" stroke={it.c} strokeWidth="2.5" opacity={1 - k * 0.3}
                animate={{ x: [0, -50] }} transition={{ duration: 2 + k, repeat: Infinity, ease: 'linear' }} style={{ translateY: k * 8 - 8 }} />)}
              {it.art === 'volume' && [0, 1, 2, 3, 4, 5, 6].map((k) => <motion.rect key={k} x={20 + k * 24} width="12" rx="6" fill={it.c}
                animate={{ height: [10, 20 + k * 7, 14], y: [35, 40 - (20 + k * 7) / 2, 33] }} transition={{ duration: 1.4, repeat: Infinity, delay: k * 0.1, ease: 'easeInOut' }} />)}
            </svg>
            <h3 className="mt-4 text-[1.7rem]" style={{ color: it.c }}>{it.t}</h3>
            <p className="mt-2 text-[0.98rem] text-muted">{it.d}</p>
            <SourceTag ids={[...it.src]} className="mt-3" />
          </div>
        ))}
      </Reveal>
    </section>
  )
}

/* ── 2. An example week ──────────────────────────────────── */
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const LOOP = { sleep: [6.5, 5.5, 5, 4.5, 4, 6, 4.5], stress: [5, 6, 7, 8, 8.5, 7, 8] }
const BROKE = { sleep: [6.5, 6, 6.5, 7, 7, 7.5, 7], stress: [5, 5.5, 5, 4.5, 4, 3.5, 4] }

export function ExampleWeek() {
  const [broken, setBroken] = useState(false)
  const d = broken ? BROKE : LOOP
  const W = 700, H = 280, bw = 52, gap = (W - bw * 7) / 7
  const line = d.stress.map((v, i) => `${i ? 'L' : 'M'} ${gap / 2 + i * (bw + gap) + bw / 2} ${H - 20 - v * 24}`).join(' ')
  return (
    <section className="zone py-20">
      <div className="mx-auto max-w-[84rem] px-5">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="label">◌ an example week</p>
            <h2 className="mt-3 max-w-[20ch] text-[2.4rem] sm:text-[3.2rem]">Watch one week <span className="ital text-accent">tighten, or loosen.</span></h2>
          </div>
          <div className="flex gap-1 rounded-full border border-line bg-surface p-1">
            {[false, true].map((b) => (
              <button key={String(b)} onClick={() => setBroken(b)} className={`relative tap rounded-full px-4 text-[0.92rem] font-semibold ${broken === b ? 'text-on-accent' : 'text-muted'}`}>
                {broken === b && <motion.span layoutId="wk" className={`absolute inset-0 rounded-full ${b ? 'bg-accent' : 'bg-alert'}`} transition={{ duration: 0.6, ease: EXHALE }} />}
                <span className="relative">{b ? 'With break points' : 'Inside the loop'}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="card mt-8 p-4 sm:p-8">
          <svg viewBox={`0 0 ${W} ${H + 30}`} className="w-full">
            {[2, 4, 6, 8].map((v) => <line key={v} x1="0" x2={W} y1={H - 20 - v * 24} y2={H - 20 - v * 24} stroke="var(--line)" strokeDasharray="3 6" />)}
            {d.sleep.map((v, i) => (
              <motion.rect key={i} x={gap / 2 + i * (bw + gap)} width={bw} rx="10" fill="var(--accent)" fillOpacity=".75"
                initial={false} animate={{ height: v * 24, y: H - 20 - v * 24 }} transition={{ duration: 1, delay: i * 0.06, ease: EXHALE }} />
            ))}
            <motion.path d={line} fill="none" stroke="var(--alert)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" initial={false} animate={{ d: line }} transition={{ duration: 1, ease: EXHALE }} />
            {d.stress.map((v, i) => <motion.circle key={i} r="6" fill="var(--alert)" initial={false} animate={{ cx: gap / 2 + i * (bw + gap) + bw / 2, cy: H - 20 - v * 24 }} transition={{ duration: 1, ease: EXHALE }} />)}
            {DAYS.map((dd, i) => <text key={dd} x={gap / 2 + i * (bw + gap) + bw / 2} y={H + 16} textAnchor="middle" fontSize="15" fill="var(--muted)" fontFamily="JetBrains Mono Variable, monospace">{dd}</text>)}
          </svg>
          <div className="mt-4 flex flex-wrap items-center gap-5 text-[0.9rem]">
            <span className="flex items-center gap-2"><span className="h-3 w-5 rounded bg-accent/75" />hours of sleep</span>
            <span className="flex items-center gap-2"><span className="h-1 w-5 rounded bg-alert" />how stressed it felt (0 to 10)</span>
            <span className="ml-auto font-mono text-[0.75rem] text-muted">illustrative example, not real data</span>
          </div>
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

/* ── 3. Which link is strongest for you? ─────────────────── */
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
          <p className="label">✦ a 30-second check</p>
          <h2 className="mt-3 text-[2.4rem] sm:text-[3.2rem]">Which link is <span className="ital text-accent">strongest for you?</span></h2>
          <ol className="mt-8 space-y-4">
            {QS.map((q, i) => (
              <motion.li key={q.q} initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05, duration: 0.6, ease: EXHALE }}>
                <p className="text-[1.02rem]"><span className="mr-2 font-mono text-[0.8rem] text-muted">0{i + 1}</span>{q.q}</p>
                <div className="mt-2 flex gap-1.5">
                  {['Rarely', 'Sometimes', 'Often'].map((l, v) => (
                    <button key={l} onClick={() => setA((x) => ({ ...x, [i]: v }))} aria-pressed={a[i] === v}
                      className={`tap relative rounded-full border px-4 text-[0.88rem] transition-colors duration-400 ${a[i] === v ? 'border-accent text-on-accent' : 'border-line hover:border-ink/40'}`}>
                      {a[i] === v && <motion.span layoutId={`q${i}`} className="absolute inset-0 rounded-full bg-accent" transition={{ duration: 0.5, ease: EXHALE }} />}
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
                className="rounded-[2rem] bg-ink p-8 text-bg">
                <p className="font-mono text-[0.72rem] tracking-[0.16em] uppercase opacity-70">your strongest link</p>
                <p className="serif mt-3 text-[2.2rem] leading-tight">{RESULT[top].t}</p>
                <div className="mt-6 rounded-2xl bg-bg/10 p-5">
                  <p className="font-mono text-[0.72rem] tracking-[0.16em] uppercase opacity-70">try this first</p>
                  <p className="serif ital mt-2 text-[1.6rem] text-glow">{RESULT[top].fix}</p>
                  <p className="mt-2 opacity-85">{RESULT[top].how}</p>
                </div>
                <div className="mt-6 flex flex-wrap gap-2"><Link to="/lifestyle" className="btn bg-bg text-ink no-underline">Daily shifts →</Link><button onClick={() => setA({})} className="btn border border-bg/30">Start again</button></div>
                <p className="mt-4 text-[0.8rem] opacity-60">A reflection tool, not a test or diagnosis.</p>
              </motion.div>
            ) : (
              <motion.div key="wait" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="card grid min-h-[20rem] place-items-center p-8 text-center">
                <div>
                  <svg viewBox="0 0 120 120" className="mx-auto h-28 w-28">
                    <circle cx="60" cy="60" r="50" fill="none" stroke="var(--line)" strokeWidth="6" />
                    <motion.circle cx="60" cy="60" r="50" fill="none" stroke="var(--accent)" strokeWidth="6" strokeLinecap="round" transform="rotate(-90 60 60)"
                      animate={{ pathLength: Object.keys(a).length / QS.length }} transition={{ duration: 0.6, ease: EXHALE }} />
                    <text x="60" y="68" textAnchor="middle" fontSize="24" fill="var(--ink)" fontFamily="Fraunces Variable, serif">{Object.keys(a).length}/{QS.length}</text>
                  </svg>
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
  ['Late caffeine', 'Caffeine can stay in your body for up to 12 hours. Sleep experts suggest stopping at least 8 hours before bed.', ['caffeine']],
  ['Late-night screens', 'Bright light late in the evening pushes your body clock later, so sleep comes later too.', ['light']],
  ['Long naps', 'Naps over about 30 minutes can leave you groggy and make night-time sleep harder. Keep them to 20 to 30 minutes.', ['naps']],
  ['Being alone with it', 'Good relationships are one of the main supports for mental wellbeing. Saying worries out loud shrinks them.', ['nhs5steps']],
  ['No daylight', 'Morning light shifts your body clock earlier, which helps you feel sleepy at a sensible time.', ['light']],
  ['Alcohol', 'It can make you drowsy at first, but it causes lighter, broken sleep later in the night.', ['alcohol']],
]

const placeChip = (i: number, turn: number) => {
  const a = (i / FEEDERS.length) * Math.PI * 2 + turn
  const rx = typeof window !== 'undefined' && innerWidth < 640 ? 24 : 40 // an oval on phones so words stay on screen
  return `translate(-50%, -50%) translate(${Math.cos(a) * rx}cqw, ${Math.sin(a) * 42}cqw)`
}

export function Feeders() {
  const [hover, setHover] = useState<number | null>(null)
  const chips = useRef<(HTMLButtonElement | null)[]>([])
  const turn = useRef(0)
  const reduce = useReducedMotion()
  useAnimationFrame((_, dt) => {
    if (hover !== null || reduce) return
    turn.current += dt * 0.00009
    chips.current.forEach((el, i) => { if (el) el.style.transform = placeChip(i, turn.current) })
  })
  return (
    <section className="overflow-hidden bg-[#121a18] py-24 text-[#eae5d8]">
      <div className="mx-auto grid max-w-[84rem] items-center gap-12 px-5 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <p className="font-mono text-[0.72rem] tracking-[0.16em] uppercase opacity-70">§ small things that add fuel</p>
          <h2 className="mt-3 text-[2.6rem] sm:text-[3.4rem]">What keeps the <span className="ital text-glow">wheel turning.</span></h2>
          <AnimatePresence mode="wait">
            <motion.p key={hover ?? -1} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-6 min-h-[4.5rem] max-w-[44ch] text-[1.1rem] opacity-90">
              {hover === null ? 'Hover or tap a word on the ring. None of these are failures. They are just levers you can pull a little.' : <>{FEEDERS[hover][1]} <SourceTag ids={FEEDERS[hover][2]} tone="inherit" /></>}
            </motion.p>
          </AnimatePresence>
        </div>
        <div className="relative mx-auto aspect-square w-full max-w-[32rem] [container-type:inline-size]">
          <div className="absolute inset-[10%] rounded-full border border-dashed border-[#eae5d8]/15" />
          {FEEDERS.map(([t], i) => (
            <button key={t} ref={(el) => { chips.current[i] = el }} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(i)} onClick={() => setHover(i)}
              className={`absolute top-1/2 left-1/2 rounded-full border px-3 py-1.5 text-[0.78rem] before:absolute before:-inset-y-1.5 before:inset-x-0 before:content-[''] whitespace-nowrap sm:px-4 sm:py-2 sm:text-[0.9rem] transition-colors duration-500 ${hover === i ? 'border-glow bg-glow text-[#1d2320]' : 'border-[#eae5d8]/25 bg-[#1d2a27] text-[#eae5d8]'}`}
              style={{ transform: placeChip(i, 0) }}>{t}</button>
          ))}
          <div className="absolute inset-[30%] grid place-items-center rounded-full border border-[#eae5d8]/20">
            <motion.div className="h-full w-full rounded-full bg-[radial-gradient(circle,rgba(176,74,46,0.6),transparent_70%)]" animate={{ scale: [1, 1.08, 1] }} transition={{ duration: 3, repeat: Infinity }} />
            <span className="serif ital absolute text-[1.4rem]">the loop</span>
          </div>
        </div>
      </div>
    </section>
  )
}
