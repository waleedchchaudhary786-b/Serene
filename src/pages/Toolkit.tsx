import { ChaiBand } from '../sections/care/ChaiBand'
import { Ico } from '../components/Ico'
import { BuddyFace } from '../components/chat/Face'
import type { Expression } from '../services/buddyMood'
import { useLang } from '../i18n/lang'
import { useEffect, useMemo, useRef, useState } from 'react'
import { buzz, buzzBreath, holdAwake, stopBuzz } from '../native'
import { markShowedUp } from '../services/care'
import { ThoughtCheck } from '../sections/care/ThoughtCheck'
import { FeelingsWheel } from '../sections/care/FeelingsWheel'
import { TOOLS, resolve, tabOf, type ToolKey } from '../data/tools'
import { ToolTiles, Ways } from '../sections/care/ToolTiles'
import { WorryTime } from '../sections/care/WorryTime'
import { Untangle } from '../sections/care/Untangle'
import { UnclenchBody } from '../sections/care/UnclenchBody'
import { KindWords } from '../sections/care/KindWords'
import { Guide, ROUTES, Starts, type RouteKey } from '../sections/care/Routes'
import { useSwipe } from '../utils/swipe'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Play, Pause, RotateCcw } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'
import { RoomHero } from '../components/RoomHero'
import { EXHALE, LIQUID } from '../utils/motion'
import { Soundscape } from '../sections/Soundscape'
import { SourceTag } from '../components/SourceTag'
import { NextRoom } from '../components/NextRoom'

/* ── Breathe ─────────────────────────────────────────────── */
type Phase = { k: 'in' | 'hold' | 'out' | 'rest'; s: number; label: string }
const PATTERNS: Record<string, { name: string; note: string; src: string[]; phases: Phase[] }> = {
  sigh: { name: 'Cyclic sigh', note: 'Two breaths in through the nose, then a long, slow breath out. In a Stanford study, five minutes a day reduced anxiety and lifted mood.', src: ['cyclicSigh'], phases: [{ k: 'in', s: 3, label: 'Breathe in' }, { k: 'in', s: 1, label: 'One more sip in' }, { k: 'out', s: 6, label: 'Long breath out' }] },
  '478': { name: '4-7-8', note: 'A popular pattern with a long out-breath. It has little research of its own, but slow breathing in general reduces anxiety.', src: ['slowBreath'], phases: [{ k: 'in', s: 4, label: 'Breathe in' }, { k: 'hold', s: 7, label: 'Hold' }, { k: 'out', s: 8, label: 'Breathe out slowly' }] },
  box: { name: 'Box', note: 'Four equal sides, steady and easy to follow. It slows your breathing, which studies link to lower anxiety.', src: ['slowBreath'], phases: [{ k: 'in', s: 4, label: 'Breathe in' }, { k: 'hold', s: 4, label: 'Hold' }, { k: 'out', s: 4, label: 'Breathe out' }, { k: 'rest', s: 4, label: 'Rest' }] },
  long: { name: 'Long exhale', note: 'In for 4, out for 6. Deep, slow breathing like this reduced anxiety after a single session in one study.', src: ['slowBreath'], phases: [{ k: 'in', s: 4, label: 'Breathe in' }, { k: 'out', s: 6, label: 'Breathe out' }] },
}

function Breathe() {
  let [pat, setPat] = useState('sigh'),
    [run, setRun] = useState(false),
    [i, setI] = useState(0),
    [t, setT] = useState(0),
    [rounds, setRounds] = useState(0),
    reduce = useReducedMotion(),
    P = PATTERNS[pat].phases,
    ph = P[i]
  ;useEffect(() => {
    setRun(false), setI(0), setT(0), setRounds(0)
  }, [pat]),
    useEffect(() => {
      if (run) return buzzBreath(P[i].k, P[i].s), stopBuzz
    }, [run, i, P]),
    useEffect(
      () => (
        holdAwake(run),
        () => {
          holdAwake(false)
        }
      ),
      [run]
    ),
    useEffect(() => {
      if (!run) return
      let id = setInterval(() => {
        setT((x) => {
          if (x + 1 < P[i].s) return x + 1
          let n = (i + 1) % P.length
          return n === 0 && setRounds((r) => (r + 1 === 3 && (markShowedUp('breathe'), buzz('done')), r + 1)), setI(n), 0
        })
      }, 1e3)
      return () => clearInterval(id)
    }, [run, i, P])
  let big = run && (ph.k === 'in' || ph.k === 'hold'),
    progress = (t + 1) / ph.s
  return (
    <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.1fr]">
      <div>
        <div
          role="group"
          aria-label="Breathe"
          className="relative flex flex-wrap rounded-[1.75rem] border border-line bg-surface/82 shadow-[0_10px_40px_-18px_rgba(20,25,22,0.35)] backdrop-blur-md"
          style={{ isolation: 'isolate', width: 'fit-content', maxWidth: '100%', padding: 4, gap: 2 }}
        >
          {Object.entries(PATTERNS).map(([k, v]) => (
            <button
              key={k}
              type="button"
              aria-pressed={pat === k}
              onClick={() => setPat(k)}
              style={{ animation: 'none', flex: '1 1 auto', paddingInline: 'clamp(.45rem,2.4vw,1.15rem)', fontSize: 'clamp(.8rem,3.9vw,.95rem)' }}
              className={`tap relative rounded-full whitespace-nowrap transition-colors duration-500 ${pat === k ? 'text-on-accent' : 'text-ink/[0.88] hover:text-ink'}`}
            >
              {pat === k && (
                <motion.span layoutId="breath-pill" aria-hidden="true" className="pointer-events-none absolute inset-0" transition={reduce ? { duration: 0 } : LIQUID}>
                  <span className="drop block h-full w-full rounded-full bg-accent" />
                </motion.span>
              )}
              <span className="relative" style={{ zIndex: 1 }}>
                {v.name}
              </span>
            </button>
          ))}
        </div>
        <div className="mt-5 text-[1.1rem]" style={{ display: 'grid' }}>
          {Object.entries(PATTERNS).map(([t, n]) => (
            <p
              key={t}
              style={{
                gridArea: '1 / 1',
                opacity: +(pat === t),
                visibility: pat === t ? 'visible' : 'hidden',
                transition: pat === t && !reduce ? 'opacity .5s var(--ease-exhale) .08s' : 'none',
              }}
            >
              {n.note} <SourceTag ids={n.src} />
            </p>
          ))}
        </div>
        <div className="mt-6 flex gap-2">
          <button onClick={() => setRun((r) => !r)} className="btn btn-accent h-14 px-7">
            {run ? (
              <>
                <Pause size={18} />
                Pause
              </>
            ) : (
              <>
                <Play size={18} />
                Begin
              </>
            )}
          </button>
          <button
            onClick={() => {
              setRun(false), setI(0), setT(0), setRounds(0)
            }}
            className="btn btn-ghost h-14"
            aria-label="Reset"
          >
            <RotateCcw size={18} />
          </button>
        </div>
        <p className="label mt-6">
          {'rounds completed · '}
          {rounds}
        </p>
        <p className="mt-2 text-[0.92rem] text-muted">If you feel light-headed, stop and breathe normally.</p>
        <p className="touch-only mt-2 text-[0.92rem] text-muted">
          On most Android phones you can close your eyes and follow the vibration: it grows as you breathe in and fades as you breathe out.
        </p>
      </div>
      <div className="relative mx-auto grid aspect-square w-full max-w-[28rem] place-items-center" aria-live="polite">
        <svg viewBox="0 0 200 200" className="absolute inset-0 -rotate-90">
          <circle cx="100" cy="100" r="96" fill="none" stroke="var(--line)" strokeWidth="1.5" />
          <motion.circle
            cx="100"
            cy="100"
            r="96"
            fill="none"
            stroke="var(--glow)"
            strokeWidth="2.5"
            strokeLinecap="round"
            animate={{ pathLength: run ? progress : 0 }}
            transition={{ duration: 1, ease: 'linear' }}
          />
        </svg>
        <div className="relative flex flex-col items-center text-center">
          <motion.div animate={reduce ? {} : { y: big ? -6 : 4 }} transition={{ duration: ph.k === 'hold' || ph.k === 'rest' ? 0.6 : ph.s, ease: [0.37, 0, 0.63, 1] }}>
            <BuddyFace
              size={230}
              still
              force={run ? (ph.k === 'in' ? 'inhale' : ph.k === 'out' ? 'exhale' : 'calm') : rounds >= 3 ? 'joy' : 'calm'}
              breath={run && !reduce ? { phase: ph.k, s: ph.s } : void 0}
            />
          </motion.div>
          <AnimatePresence mode="wait">
            <motion.p
              key={run ? `${i}-${ph.label}` : 'idle'}
              initial={{ opacity: 0, filter: 'blur(8px)' }}
              animate={{ opacity: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6 }}
              className="serif mt-2 text-[1.9rem]"
            >
              {run ? ph.label : 'Press begin'}
            </motion.p>
          </AnimatePresence>
          {run && <p className="font-mono text-lg">{ph.s - t}</p>}
        </div>
      </div>
    </div>
  )
}

/* ── Ground: 5-4-3-2-1 ───────────────────────────────────── */
const SENSES = [
  { n: 5, verb: 'see', hint: 'A colour, a shadow, the corner of the room…', c: '#2f5d50' },
  { n: 4, verb: 'feel', hint: 'Your feet on the floor, fabric on your skin…', c: '#4e7565' },
  { n: 3, verb: 'hear', hint: 'A fan, traffic, your own breath…', c: '#d49a4a' },
  { n: 2, verb: 'smell', hint: 'Soap, tea, the air near a window…', c: '#c98b6b' },
  { n: 1, verb: 'taste', hint: 'Toothpaste, water, or just notice your mouth…', c: '#b04a2e' },
]

// what the companion's face does for each sense: wide eyes to see, a tilt to listen, a deep breath in to smell
const SENSE_FACE: Record<string, Expression> = { see: 'curious', feel: 'calm', hear: 'listening', smell: 'inhale', taste: 'happy' }
const URDU_VERB: Record<string, string> = { see: 'دیکھ', feel: 'چھو کر محسوس کر', hear: 'سن', smell: 'سونگھ', taste: 'چکھ' }

function Ground() {
  const { lang } = useLang()
  const [step, setStep] = useState(0)
  const [count, setCount] = useState(0)
  const done = step >= SENSES.length
  useEffect(() => { if (done) { markShowedUp('ground'); buzz('done') } }, [done])
  const s = SENSES[Math.min(step, 4)]
  const [wink, setWink] = useState(false)
  const tap = () => {
    setWink(true); setTimeout(() => setWink(false), 650); buzz('tick')
    if (count + 1 >= s.n) { setStep((x) => x + 1); setCount(0) } else setCount((c) => c + 1)
  }
  return (
    <div className="grid items-center gap-10 lg:grid-cols-2">
      <div className="relative mx-auto aspect-square w-full max-w-[26rem]">
        <svg viewBox="0 0 200 200" className="absolute inset-0">
          {SENSES.map((x, si) => Array.from({ length: x.n }).map((_, k) => {
            const ang = (si * 72 + k * (60 / x.n) - 90) * (Math.PI / 180), rad = 40 + si * 12
            const lit = si < step || (si === step && k < count)
            return <motion.circle key={`${si}-${k}`} cx={100 + rad * Math.cos(ang)} cy={100 + rad * Math.sin(ang)} r={lit ? 5 : 3} fill={lit ? x.c : 'var(--line)'}
              animate={{ scale: lit ? [1, 1.6, 1] : 1 }} transition={{ duration: 0.6 }} />
          }))}
        </svg>
        {/* no counter in the middle: the companion notices with you, winking each time you find one, and lights up at the end */}
        <div className="absolute inset-0 grid place-items-center">
          <div className="w-[40%] [&>svg]:h-auto [&>svg]:w-full">
            <BuddyFace size={170} still force={done ? 'joy' : wink ? 'wink' : SENSE_FACE[s.verb]} />
          </div>
        </div>
      </div>
      <div>
        {done ? (
          <div>
            <h3 className="text-[2.4rem]">You’re back in the room.</h3>
            <p className="mt-3 text-[1.05rem]">Noticing your senses pulls attention out of the spiral and into the present moment. The NHS recommends this 5-4-3-2-1 method when anxiety feels overwhelming, and paying attention to the present is one of its five steps to wellbeing. <SourceTag ids={['grounding', 'nhs5steps']} /></p>
            <button onClick={() => { setStep(0); setCount(0) }} className="btn btn-ghost mt-6">Go again</button>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.5, ease: EXHALE }}>
              <p className="label">step {step + 1} of 5</p>
              {lang === 'ur'
                ? <h3 className="mt-3 text-[2.6rem]" data-no-tr>{s.n} {s.n > 1 ? 'چیزیں' : 'چیز'} بتائیں جو آپ <span className="ital" style={{ color: s.c }}>{URDU_VERB[s.verb]} سکتے ہیں۔</span></h3>
                : <h3 className="mt-3 text-[2.6rem]">Name {s.n} thing{s.n > 1 ? 's' : ''} you can <span className="ital" style={{ color: s.c }}>{s.verb}.</span></h3>}
              <p className="mt-3 text-muted">{s.hint}</p>
              <p className="mt-5 flex items-baseline gap-2"><AnimatePresence mode="popLayout"><motion.span key={count} initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -10, opacity: 0 }} className="serif text-[2.6rem] leading-none" style={{ color: s.c }}>{s.n - count}</motion.span></AnimatePresence><span className="label">left to {s.verb}</span></p>
              <motion.button whileTap={{ scale: 0.95 }} onClick={tap} className="btn mt-4 h-14 px-8 text-base text-white" style={{ background: s.c }}>I noticed one</motion.button>
              {step === 0 && <p className="mt-5 text-[0.88rem] text-muted">The NHS suggests this 5-4-3-2-1 method when anxiety feels overwhelming. <SourceTag ids={['grounding']} /></p>}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  )
}

/* ── Release: brain dump that dissolves ──────────────────── */
function Release() {
  const [text, setText] = useState('')
  const [floating, setFloating] = useState<string | null>(null)
  const reduce = useReducedMotion()
  // letter by letter on a computer; word by word on a phone or for a long note, so it always floats smoothly
  const chars = useMemo(() => { const f = floating ?? ''; return (matchMedia('(pointer: coarse)').matches || f.length > 220 ? f.split(/(?<=\s)/) : f.split('')).slice(0, 260) }, [floating])
  const go = () => { if (!text.trim()) return; setFloating(text); setText(''); setTimeout(() => setFloating(null), reduce ? 300 : 3800) }
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_0.8fr]">
      <div className="relative">
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={10} placeholder="Type whatever is spinning around in your head. Spelling doesn’t matter. Nobody will read this."
          className="min-h-[18rem] w-full resize-none rounded-[1.75rem] border border-line bg-surface p-6 text-[1.1rem] leading-relaxed placeholder:text-muted/70 focus:border-accent focus:outline-none" />
        <AnimatePresence>
          {floating && (
            <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[1.75rem] p-6 text-[1.1rem] leading-relaxed">
              {chars.map((ch, k) => (
                <motion.span key={k} className="inline-block whitespace-pre"
                  initial={{ opacity: 1, transform: 'translate(0px, 0px) rotate(0deg) scale(1)' }}
                  animate={{ opacity: 0, transform: `translate(${((Math.random() - 0.5) * 80).toFixed(0)}px, ${(-80 - Math.random() * 140).toFixed(0)}px) rotate(${((Math.random() - 0.5) * 50).toFixed(0)}deg) scale(0.7)` }}
                  transition={{ duration: 1.8 + Math.random(), delay: (k / chars.length) * 1.4, ease: EXHALE }}>{ch}</motion.span>
              ))}
            </div>
          )}
        </AnimatePresence>
      </div>
      <div className="flex flex-col justify-center">
        <h3 className="text-[2.4rem]">Put it down <span className="ital text-accent">for a moment.</span></h3>
        <p className="mt-3 text-[1.05rem]">Getting worries out of your head and setting them aside is the idea behind worry postponement, which reduced daily worry in trials. Write them, then release them. <SourceTag ids={['worryPost']} /></p>
        <p className="mt-3 text-[0.92rem] text-muted">Nothing you type here is saved or sent anywhere. It only exists until you press release.</p>
        <button onClick={go} disabled={!text.trim()} className="btn btn-accent mt-6 h-14 self-start px-8 text-base disabled:opacity-40">Release</button>
        <AnimatePresence>{floating && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="serif ital mt-5 text-[1.4rem] text-accent">Let it go up and out.</motion.p>}</AnimatePresence>
      </div>
    </div>
  )
}

/* ── Unclench: progressive muscle relaxation ─────────────── */
const AREAS = [
  { id: 'hands', t: 'Hands', tense: 'Make tight fists', x: [42, 158] },
  { id: 'arms', t: 'Arms', tense: 'Bend your elbows and tighten your upper arms', x: [52, 148] },
  { id: 'shoulders', t: 'Shoulders', tense: 'Lift your shoulders up towards your ears', x: [70, 130] },
  { id: 'face', t: 'Face', tense: 'Scrunch your eyes and clench your jaw gently', x: [100] },
  { id: 'stomach', t: 'Stomach', tense: 'Pull your stomach in tight', x: [100] },
  { id: 'legs', t: 'Legs', tense: 'Press your knees together and tighten your thighs', x: [82, 118] },
  { id: 'feet', t: 'Feet', tense: 'Curl your toes down', x: [82, 118] },
]
const TENSE = 5, RELAX = 10

function Unclench() {
  const [i, setI] = useState(-1)
  const [phase, setPhase] = useState<'tense' | 'relax'>('tense')
  const [t, setT] = useState(0)
  const timer = useRef<number | null>(null)
  useEffect(() => {
    if (i < 0 || i >= AREAS.length) return
    timer.current = window.setInterval(() => {
      setT((x) => {
        const lim = phase === 'tense' ? TENSE : RELAX
        if (x + 1 < lim) return x + 1
        if (phase === 'tense') setPhase('relax')
        else { setPhase('tense'); setI((n) => n + 1) }
        return 0
      })
    }, 1000)
    return () => { if (timer.current) clearInterval(timer.current) }
  }, [i, phase])
  const a = AREAS[i]
  const done = i >= AREAS.length
  useEffect(() => { if (done) { markShowedUp('relax'); buzz('done') } }, [done])
  return (
    <div className="grid items-center gap-10 lg:grid-cols-[0.8fr_1fr]">
      <UnclenchBody areas={AREAS} step={i} phase={phase} done={done} tense={TENSE} relax={RELAX} />
      <div aria-live="polite">
        {i < 0 && (<>
          <h3 className="text-[2.4rem]">Tense, then <span className="ital text-accent">let go.</span></h3>
          <p className="mt-3 text-[1.05rem]">Anxiety hides in your muscles. This takes you through seven areas: tense each one for {TENSE} seconds, then release for {RELAX}. Feeling the difference teaches your body what relaxed feels like. Take about two minutes. <SourceTag ids={['pmr', 'pmrStudy']} /></p>
          <p className="mt-2 text-[0.92rem] text-muted">Tense gently. Skip any area that hurts.</p>
          <button onClick={() => { setI(0); setPhase('tense'); setT(0) }} className="btn btn-accent mt-6 h-14 px-8 text-base"><Play size={18} />Start</button>
        </>)}
        {a && (
          <AnimatePresence mode="wait">
            <motion.div key={`${i}${phase}`} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.5, ease: EXHALE }}>
              <p className="label">{i + 1} of {AREAS.length} · {a.t}</p>
              <h3 className="mt-3 text-[2.6rem]" style={{ color: phase === 'tense' ? 'var(--alert)' : 'var(--accent)' }}>{phase === 'tense' ? a.tense : 'Now let it all go.'}</h3>
              <p className="mt-3 text-muted">{phase === 'tense' ? 'Hold it…' : 'Notice the warmth and heaviness as the muscle softens.'}</p>
              <p className="serif mt-4 text-[3rem]">{(phase === 'tense' ? TENSE : RELAX) - t}</p>
            </motion.div>
          </AnimatePresence>
        )}
        {done && (<>
          <h3 className="text-[2.4rem]">That’s all of you, <span className="ital text-accent">unclenched.</span></h3>
          <p className="mt-3">Stay still for a few breaths and enjoy it before you move.</p>
          <button onClick={() => setI(-1)} className="btn btn-ghost mt-6">Do it again</button>
        </>)}
      </div>
    </div>
  )
}

/** The two tools that hold more than one way of doing the same job. The second way is there when it is needed, not before. */
const WAYS: Partial<Record<ToolKey, [ToolKey, string][]>> = {
  worry: [['worry', 'Save it for later'], ['untangle', 'Solve one problem'], ['release', 'Write it and let go']],
  thought: [['thought', 'Check the thought'], ['kind', 'Answer it kindly']],
}
const ORDER: ToolKey[] = TOOLS.map((t) => t.key)

export default function Toolkit() {
  const loc = useLocation() as { key: string; state?: { tool?: string; route?: RouteKey; choose?: boolean } }
  const [route, setRoute] = useState<RouteKey | null>(loc.state?.route ?? null)
  const [step, setStep] = useState(0)
  const [tool, setTool] = useState<ToolKey>(resolve(loc.state?.tool ?? (loc.state?.route ? ROUTES[loc.state.route].tools[0] : 'breathe')))
  const [choose, setChoose] = useState(loc.state?.tool === 'feel' || !!loc.state?.choose)
  const top = useRef<HTMLDivElement>(null)
  // tools slide in from the side they sit on, so the row of tiles and the page move together
  const [dir, setDir] = useState(1)
  const reduce = useReducedMotion()
  const tab = tabOf(tool), at = ORDER.indexOf(tab)
  const pick = (t: ToolKey) => { setDir((ORDER.indexOf(tabOf(t)) >= at ? 1 : -1) * (document.documentElement.dir === 'rtl' ? -1 : 1)); setTool(t); buzz('tick') }
  const show = (t: ToolKey) => { pick(resolve(t)); requestAnimationFrame(() => top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })) }
  const startRoute = (r: RouteKey | null) => { setRoute(r); setStep(0); if (r) { setChoose(false); show(ROUTES[r].tools[0]) } }
  const goStep = (n: number) => { if (!route) return; const list = ROUTES[route].tools; if (n >= list.length) { setRoute(null); markShowedUp('route'); buzz('done'); return } setStep(n); show(list[n]) }
  // arriving with a tool picked, from a program step, a guide or search: go straight to it
  useEffect(() => { if (!loc.state?.tool && !loc.state?.route) return; if (loc.state.tool) setTool(resolve(loc.state.tool)); if (loc.state.tool === 'feel') setChoose(true); const t = setTimeout(() => top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 650); return () => clearTimeout(t) }, [loc.state?.tool, loc.key])
  const came = useRef(loc.key) // a route picked from search while already here
  useEffect(() => { if (came.current === loc.key) return; came.current = loc.key; if (loc.state?.route) startRoute(loc.state.route) }, [loc.key]) // eslint-disable-line react-hooks/exhaustive-deps
  const swipe = useSwipe(() => pick(ORDER[Math.min(ORDER.length - 1, at + 1)]), () => pick(ORDER[Math.max(0, at - 1)]))
  const ways = WAYS[tab]
  return (
    <>
      <RoomHero n="03" label="Calm Toolkit" art="toolkit" bg="#e9b48c" fg="#1d2320" title="Settle your nervous system"
        purpose="Six tools that work in minutes. No login, and anything you write stays on this device. Not sure? Start with the first one." />
      <div ref={top} className="mx-auto max-w-[84rem] scroll-mt-24 px-5">
        <ToolTiles value={tab} onPick={pick} />
        <button type="button" onClick={() => { setChoose((c) => !c); buzz('tick') }} aria-expanded={choose} aria-controls="choose" className="tap mt-3 inline-flex items-center gap-2 rounded-full px-2 text-[0.98rem] text-accent">
          <Ico n="question" /><span className="underline decoration-accent/40 underline-offset-4">Not sure? Start from the feeling</span>
          <motion.span aria-hidden="true" animate={{ rotate: choose ? 180 : 0 }} transition={{ duration: 0.4, ease: EXHALE }}><ChevronDown size={17} /></motion.span>
        </button>
        <AnimatePresence initial={false}>
          {choose && (
            <motion.div id="choose" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.55, ease: EXHALE }} className="overflow-hidden">
              <div className="mt-3 rounded-[1.75rem] border border-line bg-surface/60 p-4 sm:p-7">
                <Starts active={route} onStart={startRoute} />
                <div className="mt-8"><FeelingsWheel onTool={(t) => { setChoose(false); show(t) }} /></div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <Guide active={route} step={step} onStart={startRoute} onStep={goStep} />
      </div>
      <section className="mx-auto max-w-[84rem] px-5 pt-9 pb-12 sm:pt-12 sm:pb-16" {...swipe}>
        {ways && <Ways id={tab} ways={ways} value={tool} onPick={(t) => { setTool(t); buzz('tick') }} />}
        <AnimatePresence mode="wait" custom={dir}>
          <motion.div key={tool} custom={dir} variants={{ from: (d: number) => ({ opacity: 0, transform: reduce ? 'none' : `translateX(${d * 44}px)` }), here: { opacity: 1, transform: 'translateX(0px)', transition: { duration: 0.6, ease: EXHALE } }, to: (d: number) => ({ opacity: 0, transform: reduce ? 'none' : `translateX(${d * -28}px)`, transition: { duration: 0.22, ease: 'easeIn' } }) }} initial="from" animate="here" exit="to">
            {tool === 'ground' ? <Ground /> : tool === 'unclench' ? <Unclench /> : tool === 'worry' ? <WorryTime onPlan={() => setTool('untangle')} /> : tool === 'untangle' ? <Untangle onTool={show} />
              : tool === 'release' ? <Release /> : tool === 'thought' ? <ThoughtCheck /> : tool === 'kind' ? <KindWords /> : tool === 'sound' ? <Soundscape /> : <Breathe />}
          </motion.div>
        </AnimatePresence>
      </section>
      <ChaiBand className="mx-auto max-w-[84rem] px-5 pb-14 sm:pb-20" />
      <NextRoom from="/toolkit" />
    </>
  )
}
