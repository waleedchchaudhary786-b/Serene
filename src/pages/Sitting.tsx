import { Ico } from '../components/Ico'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, useReducedMotion } from 'motion/react'
import { ArrowRight, Check, ChevronLeft, Copy } from 'lucide-react'
import { motion } from '../utils/loop'
import { EXHALE } from '../utils/motion'
import { buzz } from '../native'
import { local } from '../services/store'
import { markShowedUp } from '../services/care'
import { detectCrisis } from '../utils/safety'
import { SourceTag } from '../components/SourceTag'
import { CrisisCard } from '../components/CrisisCard'
import { SitScene } from '../sections/SitScene'
import { NextRoom } from '../components/NextRoom'
import { BuddyFace } from '../components/chat/Face'
import type { Expression } from '../services/buddyMood'
import { Done } from '../sections/care/Done'
import { useTheme } from '../theme/ThemeProvider'
import { useHelp } from '../components/HelpContext'
import { BLOCKS, MATTERS, WHENS } from '../data/sitting'

/* One sitting. Fifteen minutes, on your own, finished in one go. A lamp at the top grows brighter with every step. */
type Saved = { at: number; act: string; when: string; done?: boolean }
const STEPS = 6
const face = (v: number): Expression => (v >= 8 ? 'sad' : v >= 6 ? 'caring' : v >= 4 ? 'thinking' : v >= 2 ? 'calm' : 'happy')

/** A small clay lamp. Its flame and the light on the wall behind it grow as the session goes on. */
function Lamp({ u }: { u: number }) {
  const reduce = useReducedMotion()
  return (
    <div className="relative mx-auto h-36 w-52" aria-hidden="true">
      <motion.span className="absolute -bottom-14 left-1/2 -ml-32 size-64 rounded-full bg-[radial-gradient(circle,rgba(232,149,90,0.5),transparent_66%)]" initial={false} animate={{ scale: 0.35 + u * 0.75, opacity: 0.35 + u * 0.65 }} transition={{ duration: 1.4, ease: EXHALE }} />
      <motion.svg viewBox="-20 -34 40 40" className="absolute bottom-[2.55rem] left-1/2 -ml-8 w-16 origin-bottom overflow-visible" initial={false} animate={{ scale: 0.45 + u * 0.75 }} transition={{ duration: 1.2, ease: EXHALE }}>
        <motion.g style={{ transformOrigin: '0px 0px' }} animate={reduce ? {} : { rotate: [-3, 4, -2, 3, -3], scaleY: [1, 1.08, 0.96, 1.05, 1] }} transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}>
          <path d="M0 -30 C10 -16 10 -4 0 0 C-10 -4 -10 -16 0 -30Z" fill="#e8955a" /><path d="M0 -20 C6 -11 5 -3 0 -1 C-5 -3 -6 -11 0 -20Z" fill="#ffe2ae" />
        </motion.g>
      </motion.svg>
      <svg viewBox="0 0 120 44" className="absolute bottom-0 left-1/2 -ml-[4.5rem] w-36">
        <path d="M14 14 C22 40 98 40 106 14 C96 20 24 20 14 14Z" fill="#b04a2e" /><path d="M14 14 C30 6 90 6 106 14 C96 21 24 21 14 14Z" fill="#8d3a23" /><path d="M42 36h36l5 6H37Z" fill="#8d3a23" /><path d="M58 15h4v-8h-4z" fill="#4a2f1c" />
      </svg>
    </div>
  )
}

/** Doing less, feeling lower, doing less again: drawn as a loop that turns the other way once you tap it. */
function Turn() {
  const [up, setUp] = useState(false)
  const reduce = useReducedMotion()
  const words = up ? ['Do one small thing', 'Feel a little lighter', 'Have a bit more to give'] : ['Feel low', 'Do less', 'See fewer people']
  return (
    <div className="mt-6 rounded-[1.75rem] border border-line bg-surface p-5 text-center sm:p-7">
      <div className="relative mx-auto size-64 sm:size-72">
        <motion.svg viewBox="-100 -100 200 200" className="absolute inset-0" aria-hidden="true" initial={false} animate={reduce ? {} : { rotate: up ? [0, 360] : [0, -360] }} transition={{ duration: 26, repeat: Infinity, ease: 'linear' }}>
          {[0, 120, 240].map((a) => <g key={a} transform={`rotate(${a}) scale(${up ? 1 : -1} 1)`}><path d="M12 -71 A72 72 0 0 1 58 -42" fill="none" stroke={up ? 'var(--accent)' : 'var(--alert)'} strokeWidth="4" strokeLinecap="round" /><path d="M59 -53 L60 -39 L46 -41" fill="none" stroke={up ? 'var(--accent)' : 'var(--alert)'} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></g>)}
        </motion.svg>
        {words.map((w, i) => { const a = (i * 120 - 90) * (Math.PI / 180); return (
          <span key={i} className="absolute w-28 -translate-x-1/2 -translate-y-1/2" style={{ left: `${50 + Math.cos(a) * 38}%`, top: `${50 + Math.sin(a) * 38}%` }}>
            <AnimatePresence mode="wait"><motion.span key={w} className={`inline-block rounded-2xl px-3 py-1.5 text-[0.92rem] leading-tight ${up ? 'bg-accent text-on-accent' : 'bg-bg'}`} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} transition={{ duration: 0.35, delay: i * 0.12 }}>{w}</motion.span></AnimatePresence>
          </span>) })}
      </div>
      <button type="button" onClick={() => { setUp((x) => !x); buzz('latch') }} className="btn btn-ghost mt-3">{up ? 'Show me the first loop' : 'Turn it the other way'}</button>
    </div>
  )
}

const Chip = ({ on, set, children }: { on: boolean; set: () => void; children: ReactNode }) => (
  <button type="button" aria-pressed={on} onClick={() => { set(); buzz('tick') }} className={`tap rounded-[1.3rem] border px-4 py-2 text-start leading-snug transition-colors duration-300 ${on ? 'border-accent bg-accent text-on-accent' : 'border-line bg-surface hover:border-accent'}`}>{children}</button>
)
const H = ({ children }: { children: ReactNode }) => <h2 className="text-[1.9rem] leading-tight sm:text-[2.4rem]">{children}</h2>
const P = ({ children }: { children: ReactNode }) => <p className="mt-3 text-[1.08rem]">{children}</p>

export default function Sitting() {
  const { open } = useHelp()
  const reduce = useReducedMotion(), night = useTheme().theme === 'night'
  const last = useRef(local.get<Saved | null>('sitting', null))
  const [prev, setPrev] = useState(last.current)
  const [step, setStep] = useState(0) // 0 is the welcome, 7 is the end
  const [dir, setDir] = useState(1)
  const [before, setBefore] = useState(5), [after, setAfter] = useState(5)
  const [cares, setCares] = useState<string[]>([])
  const [act, setAct] = useState(''), [own, setOwn] = useState(''), [when, setWhen] = useState(''), [block, setBlock] = useState(-1)
  const [note, setNote] = useState(''), [kept, setKept] = useState(false), [copied, setCopied] = useState(false)
  const top = useRef<HTMLDivElement>(null)
  const thing = own.trim() || act
  const plan = `${when}: ${thing}`
  const go = (n: number) => {
    setDir(n > step ? 1 : -1); setStep(n); buzz(n > step ? 'latch' : 'tick')
    if (n === STEPS + 1) { local.set('sitting', { at: Date.now(), act: thing, when } satisfies Saved); setAfter(before); markShowedUp('program') }
  }
  const first = useRef(true)
  useEffect(() => { if (first.current) { first.current = false; return } top.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }) }, [step, reduce])
  const can = step === 4 ? cares.length > 0 : step === 5 ? !!thing && !!when : true
  const keep = () => {
    const box = local.get<{ id: string; kind: string; text: string }[]>('hope-box', [])
    local.set('hope-box', [{ id: crypto.randomUUID?.() ?? String(Date.now()), kind: 'words', text: note.trim().slice(0, 200) }, ...box]); setKept(true); buzz('done')
  }
  const picked = MATTERS.filter((m) => cares.includes(m.k))

  return (
    <div className="zone min-h-full">
      <div ref={top} className="scroll-mt-4">
      {step === 0 && (
        <section data-tone={night ? 'dark' : 'light'} className="os-card os-open">
          <motion.div className="os-words" initial={{ opacity: 0, y: reduce ? 0 : 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease: EXHALE }}>
            <h1 className="text-[3.4rem] leading-none sm:text-[5rem] lg:text-[6.5rem]">One <span className="ital text-accent">sitting</span></h1>
            <p className="mt-5 max-w-[46ch] text-[1.15rem]">Fifteen quiet minutes. Read a little, choose one small thing, and leave with a plan. Nobody else sees it, and you never have to come back.</p>
            <button type="button" onClick={() => go(1)} className="btn btn-accent mt-7 h-14 px-9 text-base">Begin <ArrowRight size={17} className="rtl:rotate-180" /></button>
          </motion.div>
          <SitScene />
        </section>
      )}
      <div className={`mx-auto max-w-[44rem] px-5 pb-16 ${step ? 'pt-28 sm:pt-36' : 'pt-2'}`}>
        {step > 0 && <Lamp u={Math.min(1, step / (STEPS + 1) + 0.08)} />}
        {step > 0 && step <= STEPS && <p className="label mt-5 text-center">{`step ${step} of ${STEPS}`}</p>}
        <AnimatePresence mode="wait" custom={dir}>
          <motion.div key={step} initial={{ opacity: 0, x: reduce ? 0 : dir * 28 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: reduce ? 0 : dir * -22 }} transition={{ duration: 0.45, ease: EXHALE }} className="mt-7">
            {step === 0 && (<>
              {prev && !prev.done && (
                <div className="mt-6 rounded-[1.5rem] border border-line bg-surface p-5">
                  <p className="text-muted">Last time you planned:</p><p className="serif mt-1 text-[1.35rem] leading-snug">{prev.act}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" onClick={() => { const s = { ...prev, done: true }; local.set('sitting', s); setPrev(s); buzz('done'); markShowedUp('habit') }} className="btn btn-accent"><Check size={16} />I did it</button>
                    <button type="button" onClick={() => { setPrev(null); buzz('tick') }} className="btn btn-ghost">Not yet, and that’s okay</button>
                  </div>
                </div>
              )}
              {prev?.done && <p className="mt-6 rounded-[1.5rem] bg-accent p-5 text-center text-on-accent">You did what you planned. That is how it starts.</p>}
              <div className="mt-6 space-y-3 text-[0.97rem] text-muted">
                <p>Short sessions like this were tested with 2,452 teenagers in the United States. Three months later, their low mood had eased a little more than in the group that did something else. <SourceTag ids={['ssiTrial', 'shamiriOne']} /></p>
                <p>This one was written for Serene, using the same ideas. It has not been tested itself, and it does not replace a doctor or a counsellor.</p>
                <p>If you are thinking about ending your life, please don’t start here. <button type="button" onClick={open} className="font-semibold text-alert underline underline-offset-4">Get help now</button></p>
              </div>
            </>)}

            {step === 1 && (<>
              <H>How heavy does today feel?</H>
              <P>There is no right answer. It only helps you notice, and we’ll ask once more at the end.</P>
              <div className="card mt-6 p-6 text-center">
                <div className="flex justify-center"><BuddyFace size={120} still exact force={face(before)} /></div>
                <p className="serif mt-2 text-[2.6rem] leading-none">{before}<span className="text-[1.2rem] text-muted"> / 10</span></p>
                <input type="range" min={0} max={10} step={1} value={before} onChange={(e) => setBefore(+e.target.value)} aria-label="How heavy does today feel, from 0 to 10" className="mt-4 w-full accent-[var(--accent)]" data-noswipe />
                <p className="mt-1 flex justify-between text-[0.88rem] text-muted"><span>light</span><span>very heavy</span></p>
              </div>
              {before >= 9 && <p className="mt-4 rounded-2xl border border-alert/40 p-4">That is a lot to carry alone. You can go on with this, and you can also talk to a person today. <button type="button" onClick={open} className="font-semibold text-alert underline underline-offset-4">See who to call</button></p>}
            </>)}

            {step === 2 && (<>
              <H>Why everything shrinks</H>
              <P>When mood drops, we stop doing things. We skip the roof, the friends, the prayer, the game. It feels like rest. But with less of what matters in the day, mood drops again.</P>
              <Turn />
              <P>You can’t order yourself to feel better. But you can turn this loop from the doing side. One small act comes first, and the feeling follows later. Across 26 trials, small steps like this were an effective treatment for depression. <SourceTag ids={['activation']} /></P>
            </>)}

            {step === 3 && (<>
              <H>Someone in the same place</H>
              <div className="card mt-6 space-y-4 p-6 text-[1.1rem] leading-relaxed sm:p-8">
                <p>Areeba is 17 and lives in Multan. After her results she stopped going up to the roof, where she used to feed the pigeons with her little brother. She told everyone she was tired.</p>
                <p>For three weeks she waited to feel like herself again. She didn’t.</p>
                <p>Then one evening after Asr she took the bowl of bajra and went up. She didn’t want to. The first five minutes were awkward. Her brother talked about a cartoon. A pigeon stood on her shoe.</p>
                <p>Nothing was solved that day. Her results were the same. But she slept a little better, and the next day the stairs were easier.</p>
              </div>
              <p className="mt-3 text-[0.92rem] text-muted">Areeba is made up. The way it went for her is common.</p>
              <P>Her roof was not a cure. It was a place that mattered to her, and she went back to it before she felt ready.</P>
            </>)}

            {step === 4 && (<>
              <H>What matters to you?</H>
              <P>Not what should matter. What does, even now, even quietly. Choose one or two.</P>
              <div className="mt-6 grid grid-cols-2 gap-2 sm:gap-3">
                {MATTERS.map((m) => { const on = cares.includes(m.k); return (
                  <motion.button key={m.k} type="button" aria-pressed={on} whileTap={{ scale: 0.96 }} onClick={() => { setCares((c) => on ? c.filter((x) => x !== m.k) : [...c.slice(-1), m.k]); buzz('tick') }}
                    className={`flex min-h-[5.2rem] flex-col justify-between rounded-[1.4rem] border p-4 text-start transition-colors duration-300 ${on ? 'border-accent bg-accent text-on-accent' : 'border-line bg-surface hover:border-accent'}`}>
                    <Ico n={m.g} size={22} className="shrink-0" /><span className="font-semibold leading-tight">{m.t}</span>
                  </motion.button>) })}
              </div>
            </>)}

            {step === 5 && (<>
              <H>One small thing</H>
              <P>So small that you could do it on a bad day. Pick one, or write your own.</P>
              <div className="mt-5 flex flex-col items-start gap-2">{picked.flatMap((m) => m.acts).map((a) => <Chip key={a} on={!own.trim() && act === a} set={() => { setAct(a); setOwn('') }}>{a}</Chip>)}</div>
              <input value={own} onChange={(e) => setOwn(e.target.value)} maxLength={120} placeholder="Or write your own" aria-label="Your own small thing" className="mt-3 h-12 w-full rounded-full border border-line bg-surface px-5 text-[16px] focus:border-accent focus:outline-none" />
              {detectCrisis(own) && <div className="mt-4"><CrisisCard /></div>}
              <h3 className="mt-8 text-[1.4rem]">When will you do it?</h3>
              <div className="mt-3 flex flex-wrap gap-2">{WHENS.map((w) => <Chip key={w} on={when === w} set={() => setWhen(w)}>{w}</Chip>)}</div>
              <h3 className="mt-8 text-[1.4rem]">What might get in the way?</h3>
              <div className="mt-3 flex flex-wrap gap-2">{BLOCKS.map((b, i) => <Chip key={b.t} on={block === i} set={() => setBlock(block === i ? -1 : i)}>{b.t}</Chip>)}</div>
              <AnimatePresence mode="wait">{block >= 0 && <motion.p key={block} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-4 rounded-2xl border border-line bg-surface p-4"><span className="block text-[0.9rem] text-muted">Then:</span>{BLOCKS[block].plan}</motion.p>}</AnimatePresence>
            </>)}

            {step === 6 && (<>
              <H>What would you tell them?</H>
              <P>Somewhere in Pakistan, someone feels the way you did when you opened this page. What would you want them to know? Sometimes the words we give to others are the ones we needed.</P>
              <textarea value={note} onChange={(e) => { setNote(e.target.value); setKept(false) }} rows={5} maxLength={400} placeholder="You don’t have to write it well." aria-label="Your words for someone else" className="mt-5 w-full rounded-[1.5rem] border border-line bg-surface p-5 text-[16px] leading-relaxed focus:border-accent focus:outline-none" />
              {detectCrisis(note) ? <div className="mt-4"><CrisisCard /></div> : note.trim().length > 3 && (
                <div className="mt-3 flex flex-wrap gap-2"><button type="button" onClick={keep} disabled={kept} className="btn btn-ghost disabled:opacity-70"><Ico n="hope" size={17} />{kept ? 'In your hope box' : 'Keep it for my own hard days'}</button></div>
              )}
              <p className="mt-3 text-[0.92rem] text-muted">You can skip this. Whatever you write stays on this device.</p>
            </>)}

            {step > STEPS && (
              <Done title="You have a plan." line="Do it before you feel ready. If it doesn’t happen, make it smaller and try again.">
                <div className="w-full space-y-5 text-start">
                  <div className="rounded-[1.5rem] bg-accent p-6 text-on-accent"><p className="opacity-80">{when}</p><p className="serif mt-1 text-[1.7rem] leading-snug">{thing}</p>{block >= 0 && <p className="mt-3 text-[0.97rem] opacity-90">{BLOCKS[block].plan}</p>}</div>
                  <div>
                    <p>And how heavy does it feel now?</p>
                    <div className="mt-2 flex items-center gap-4"><BuddyFace size={58} still exact force={face(after)} /><input type="range" min={0} max={10} value={after} onChange={(e) => setAfter(+e.target.value)} aria-label="How heavy does it feel now, from 0 to 10" className="w-full accent-[var(--accent)]" data-noswipe /><span className="font-mono">{after}</span></div>
                    <p className="mt-2 text-[0.95rem] text-muted">{after < before ? 'A little lighter. Even one point counts.' : after >= 8 ? 'Still heavy, and that is not your fault. Please talk to someone today as well.' : 'It may not shift today. The change usually comes after the doing.'}</p>
                  </div>
                </div>
                <button type="button" onClick={() => { navigator.clipboard?.writeText(plan).then(() => { setCopied(true); buzz('done') }).catch(() => {}) }} className="btn btn-accent"><Copy size={16} />{copied ? 'Copied' : 'Copy my plan'}</button>
                {after >= 8 ? <button type="button" onClick={open} className="btn btn-alert">Talk to someone</button> : <Link to="/community" className="btn btn-ghost no-underline">Leave a lantern for someone</Link>}
              </Done>
            )}
          </motion.div>
        </AnimatePresence>
        {step > 0 && step <= STEPS && (
          <div className="mt-8 flex items-center justify-between">
            <button type="button" onClick={() => go(step - 1)} className="btn btn-ghost"><ChevronLeft size={16} className="rtl:rotate-180" />Back</button>
            <button type="button" onClick={() => go(step + 1)} disabled={!can} className="btn btn-accent h-12 px-7 disabled:opacity-40">{step === STEPS ? 'See my plan' : 'Go on'}<ArrowRight size={16} className="rtl:rotate-180" /></button>
          </div>
        )}
      </div>
      </div>
      <NextRoom from="/sitting" />
    </div>
  )
}
