import { ChaiBand } from '../sections/care/ChaiBand'
import { Ico } from '../components/Ico'
import { useRest } from '../utils/loop'
import { BuddyFace } from '../components/chat/Face'
import type { Expression } from '../services/buddyMood'
import { useLang } from '../i18n/lang'
import { useEffect, useMemo, useRef, useState } from 'react'
import { buzz } from '../native'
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
import { BreathTool } from '../sections/care/BreathTool'
import { SENSES, SensesDial, snCss } from '../sections/care/SensesDial'
import { useSwipe } from '../utils/swipe'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Play } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { ArrowDown } from 'lucide-react'
import { RoomHero } from '../components/RoomHero'
import { EXHALE } from '../utils/motion'
import { Soundscape } from '../sections/Soundscape'
import { SourceTag } from '../components/SourceTag'
import { NextRoom } from '../components/NextRoom'

/* ── Breathe ─────────────────────────────────────────────── */
/* ── Ground: 5-4-3-2-1 ───────────────────────────────────── */
const SENSE_FACE: Record<string, Expression> = { see: 'curious', feel: 'calm', hear: 'listening', smell: 'inhale', taste: 'happy' }
const URDU_VERB: Record<string, string> = { see: 'دیکھ', feel: 'چھو کر محسوس کر', hear: 'سن', smell: 'سونگھ', taste: 'چکھ' }

function Ground() {
  const { lang } = useLang()
  const [step, setStep] = useState(0)
  const [count, setCount] = useState(0)
  const done = step >= SENSES.length
  const rm = useReducedMotion()
  useEffect(() => { if (done) { markShowedUp('ground'); buzz('done') } }, [done])
  const s = SENSES[Math.min(step, 4)]
  const [wink, setWink] = useState(false)
  const tap = () => {
    setWink(true); setTimeout(() => setWink(false), 650); buzz('tick')
    if (count + 1 >= s.n) { setStep((x) => x + 1); setCount(0) } else setCount((c) => c + 1)
  }
  return (
    <div className="senses grid items-center gap-10 lg:grid-cols-2">
      <div className="relative mx-auto aspect-square w-full max-w-[26rem] rounded-full border border-line bg-surface/60">
        <style data-no-tr>{snCss}</style>
        <SensesDial step={Math.min(step, 4)} count={count} done={done} still={rm} />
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
                ? <h3 className="mt-3 text-[2.6rem]" data-no-tr>{s.n} {s.n > 1 ? 'چیزیں' : 'چیز'} بتائیں جو آپ <span className="ital" style={{ color: `var(--sn-${s.verb})` }}>{URDU_VERB[s.verb]} سکتے ہیں۔</span></h3>
                : <h3 className="mt-3 text-[2.6rem]">Name {s.n} thing{s.n > 1 ? 's' : ''} you can <span className="ital" style={{ color: `var(--sn-${s.verb})` }}>{s.verb}.</span></h3>}
              <p className="mt-3 text-muted">{s.hint}</p>
              <p className="mt-5 flex items-baseline gap-2"><AnimatePresence mode="popLayout"><motion.span key={count} initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -10, opacity: 0 }} className="serif text-[2.6rem] leading-none" style={{ color: `var(--sn-${s.verb})` }}>{s.n - count}</motion.span></AnimatePresence><span className="label">left to {s.verb}</span></p>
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
  const top = useRef<HTMLDivElement>(null), feel = useRef<HTMLElement>(null)
  useRest(feel) // the small faces rest while the section is off screen
  const toFeel = () => feel.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  // tools slide in from the side they sit on, so the row of tiles and the page move together
  const [dir, setDir] = useState(1)
  const reduce = useReducedMotion()
  const tab = tabOf(tool), at = ORDER.indexOf(tab)
  const pick = (t: ToolKey) => { setDir((ORDER.indexOf(tabOf(t)) >= at ? 1 : -1) * (document.documentElement.dir === 'rtl' ? -1 : 1)); setTool(t); buzz('tick') }
  const show = (t: ToolKey) => { pick(resolve(t)); requestAnimationFrame(() => top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })) }
  const startRoute = (r: RouteKey | null) => { setRoute(r); setStep(0); if (r) show(ROUTES[r].tools[0]) }
  const goStep = (n: number) => { if (!route) return; const list = ROUTES[route].tools; if (n >= list.length) { setRoute(null); markShowedUp('route'); buzz('done'); return } setStep(n); show(list[n]) }
  // arriving with a tool picked, from a program step, a guide or search: go straight to it
  useEffect(() => { if (!loc.state?.tool && !loc.state?.route) return; if (loc.state.tool) setTool(resolve(loc.state.tool)); const t = setTimeout(() => (loc.state?.tool === 'feel' ? toFeel() : top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })), 650); return () => clearTimeout(t) }, [loc.state?.tool, loc.key])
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
        <button type="button" onClick={() => { toFeel(); buzz('tick') }} className="tap mt-3 inline-flex items-center gap-2 rounded-full px-2 text-[0.98rem] text-accent">
          <Ico n="question" /><span className="underline decoration-accent/40 underline-offset-4">Not sure? Start from the feeling</span><ArrowDown size={16} aria-hidden="true" />
        </button>
        <Guide active={route} step={step} onStart={startRoute} onStep={goStep} />
      </div>
      <section className="mx-auto max-w-[84rem] px-5 pt-9 pb-12 sm:pt-12 sm:pb-16" {...swipe}>
        {ways && <Ways id={tab} ways={ways} value={tool} onPick={(t) => { setTool(t); buzz('tick') }} />}
        <AnimatePresence mode="wait" custom={dir}>
          <motion.div key={tool} custom={dir} variants={{ from: (d: number) => ({ opacity: 0, transform: reduce ? 'none' : `translateX(${d * 44}px)` }), here: { opacity: 1, transform: 'translateX(0px)', transition: { duration: 0.6, ease: EXHALE } }, to: (d: number) => ({ opacity: 0, transform: reduce ? 'none' : `translateX(${d * -28}px)`, transition: { duration: 0.22, ease: 'easeIn' } }) }} initial="from" animate="here" exit="to">
            {tool === 'ground' ? <Ground /> : tool === 'unclench' ? <Unclench /> : tool === 'worry' ? <WorryTime onPlan={() => setTool('untangle')} /> : tool === 'untangle' ? <Untangle onTool={show} />
              : tool === 'release' ? <Release /> : tool === 'thought' ? <ThoughtCheck /> : tool === 'kind' ? <KindWords /> : tool === 'sound' ? <Soundscape /> : <BreathTool />}
          </motion.div>
        </AnimatePresence>
      </section>
      <section ref={feel} aria-labelledby="feel-h" className="sf zone scroll-mt-20">
        <div className="mx-auto max-w-[84rem] px-5 py-16 sm:py-24">
          <h2 id="feel-h" className="max-w-[16ch] text-[2.5rem] leading-[1.05] sm:text-[3.6rem]">Not sure what you need? <span className="ital text-accent">Start from the feeling.</span></h2>
          <p className="mt-4 max-w-[46ch] text-[1.08rem] text-balance text-muted">Tap what is happening right now, and the right tools line up for you, one after another.</p>
          <Starts active={route} onStart={startRoute} still={!!reduce} />
          <div className="mt-14 sm:mt-20"><FeelingsWheel onTool={show} /></div>
        </div>
      </section>
      <ChaiBand className="mx-auto max-w-[84rem] px-5 pt-14 pb-14 sm:pt-20 sm:pb-20" />
      <NextRoom from="/toolkit" />
    </>
  )
}
