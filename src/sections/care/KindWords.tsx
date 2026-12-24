import { Ico } from '../../components/Ico'
import { useState } from 'react'
import { AnimatePresence, useReducedMotion } from 'motion/react'
import { motion } from '../../utils/loop'
import { RotateCcw, Shuffle } from 'lucide-react'
import { SourceTag } from '../../components/SourceTag'
import { EXHALE } from '../../utils/motion'
import { buzz } from '../../native'
import { local } from '../../services/store'
import { detectCrisis } from '../../utils/safety'
import { CrisisCard } from '../../components/CrisisCard'
import { Done } from './Done'

/* Self-compassion in three small moves: notice it is hard, remember others feel it too, and answer the harsh voice
   the way you would answer a friend. The kinder line can go into the hope box. */
const LINES: { k: string; harsh: string; kind: string[] }[] = [
  { k: 'fail', harsh: 'I’m a failure.', kind: ['I had a setback. One result is not the whole of me.', 'I’m learning, and learning includes getting things wrong.'] },
  { k: 'behind', harsh: 'Everyone else is ahead of me.', kind: ['I’m seeing their best days next to my hardest one.', 'My pace is allowed to be my own.'] },
  { k: 'cope', harsh: 'I should be coping better.', kind: ['This is hard, and I’m still here. That is coping.', 'Anyone carrying this would be tired.'] },
  { k: 'burden', harsh: 'I’m a burden.', kind: ['The people who love me would want to know.', 'If a friend felt this way, I would want them to tell me.'] },
  { k: 'lazy', harsh: 'I’m just lazy.', kind: ['I’m worn out, and rest is part of getting better.', 'Small steps count on days like this.'] },
  { k: 'mistake', harsh: 'I ruin everything.', kind: ['I made a mistake. I can say sorry, and I can try again.', 'One wrong thing does not cancel the good I do.'] },
]
const MOVES = ['Notice', 'Not alone', 'Answer kindly']

export function KindWords() {
  const reduce = useReducedMotion()
  const [at, setAt] = useState(0)
  const [sel, setSel] = useState<number | null>(null)
  const [i, setI] = useState(0)
  const [own, setOwn] = useState('')
  const [saved, setSaved] = useState(false)
  const L = sel === null ? null : LINES[sel]
  const reply = own.trim() || (L ? L.kind[i % L.kind.length] : '')
  const go = (n: number) => { setAt(n); buzz('tick') }
  const reset = () => { setSel(null); setI(0); setOwn(''); setSaved(false); go(0) }
  const keep = () => {
    const box = local.get<{ id: string; kind: string; text: string }[]>('hope-box', [])
    local.set('hope-box', [{ id: crypto.randomUUID?.() ?? String(Date.now()), kind: 'words', text: reply.slice(0, 200) }, ...box]); setSaved(true); buzz('done')
  }
  const warm = at / 3
  return (
    <div className="grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
      <div className="min-h-[24rem]">
        <h3 className="text-[2.2rem]">Talk to yourself <span className="ital text-accent">like a friend.</span></h3>
        <p className="mt-2 text-[1.05rem]">People who are kinder to themselves tend to have less anxiety and low mood, and practising it helped in 22 trials. <SourceTag ids={['selfCompassion', 'selfCompassionRx']} /></p>
        {at < 3 && <ol className="mt-5 flex gap-2" aria-label="Steps">{MOVES.map((m, k) => <li key={m} className="flex-1"><span className="block h-1.5 overflow-hidden rounded-full bg-line"><motion.span className="block h-full origin-left rounded-full bg-accent rtl:origin-right" initial={false} animate={{ scaleX: k <= at ? 1 : 0 }} transition={{ duration: 0.7, ease: EXHALE }} /></span><span className={`mt-2 block text-[0.88rem] ${k === at ? 'font-semibold' : 'text-muted'}`}>{m}</span></li>)}</ol>}
        <AnimatePresence mode="wait">
          <motion.div key={at} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.45, ease: EXHALE }} className="mt-6">
            {at === 0 && <>
              <p className="serif text-[1.5rem]">What has the harsh voice been saying?</p>
              <div className="mt-3 flex flex-wrap gap-2">{LINES.map((x, k) => (
                <button key={x.k} type="button" aria-pressed={sel === k} onClick={() => { setSel(k); setI(0); setOwn(''); buzz('tick') }} className={`tap rounded-full border px-4 py-2 transition-colors duration-300 ${sel === k ? 'border-accent bg-accent text-on-accent' : 'border-line bg-surface hover:border-ink/30'}`}>{x.harsh}</button>
              ))}</div>
              <AnimatePresence>{L && <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-5"><p>Say to yourself, slowly: <strong>“This is a hard moment.”</strong></p><button type="button" onClick={() => go(1)} className="btn btn-accent mt-4">I said it</button></motion.div>}</AnimatePresence>
              {L?.k === 'burden' && <p className="mt-4 text-[0.95rem]">If you have been thinking people would be better off without you, please <a href="tel:1123" className="font-semibold text-alert">call 1123</a>, day or night, or 1122 if you are in danger.</p>}
            </>}
            {at === 1 && <>
              <p className="serif text-[1.5rem]">You are not the only one.</p>
              <p className="mt-2">Right now, someone else is lying awake with the same sentence in their head. Feeling this way is part of being human, not proof that something is wrong with you.</p>
              <button type="button" onClick={() => go(2)} className="btn btn-accent mt-5">Go on</button>
            </>}
            {at === 2 && L && <>
              <p className="text-muted line-through decoration-alert/50">{L.harsh}</p>
              <p className="serif mt-3 text-[1.5rem]">If a friend said that, what would you tell them?</p>
              <AnimatePresence mode="wait">{!own && <motion.p key={i} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.4, ease: EXHALE }} className="card mt-3 p-5 text-[1.2rem]">{L.kind[i % L.kind.length]}</motion.p>}</AnimatePresence>
              <input value={own} onChange={(e) => setOwn(e.target.value)} maxLength={200} placeholder="Or write it your way" aria-label="Your own kinder line" className="mt-3 w-full rounded-full border border-line bg-surface px-5 py-3 focus:border-accent focus:outline-none" />
              {detectCrisis(own) && <div className="mt-4"><CrisisCard /></div>}
              <div className="mt-4 flex flex-wrap gap-2">{!own && <button type="button" onClick={() => { setI(i + 1); buzz('tick') }} className="btn btn-ghost"><Shuffle size={16} />Another way to say it</button>}<button type="button" onClick={() => go(3)} className="btn btn-accent">Say it to myself</button></div>
            </>}
            {at === 3 && (
              <Done title="That was kind of you." line="It can feel strange at first. It gets easier with practice.">
                <p className="serif w-full text-[1.3rem] text-accent">{reply}</p>
                <button type="button" onClick={keep} disabled={saved} className="btn btn-accent disabled:opacity-60"><Ico n="hope" size={17} />{saved ? 'In your hope box' : 'Keep it in my hope box'}</button>
                <button type="button" onClick={reset} className="btn btn-ghost"><RotateCcw size={16} />Another line</button>
              </Done>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
      {/* a heart that warms from grey to gold as you go */}
      <div className="relative mx-auto grid aspect-square w-full max-w-[20rem] place-items-center" aria-hidden="true">
        <motion.div className="absolute inset-[8%] rounded-full bg-[radial-gradient(circle,#f2b47e,transparent_68%)]" initial={false} animate={{ opacity: 0.1 + warm * 0.65, scale: 0.75 + warm * 0.3 }} transition={{ duration: 1.6, ease: EXHALE }} />
        <motion.svg viewBox="0 0 100 100" className="relative w-3/5" animate={reduce ? {} : { scale: [1, 1.045, 1, 1.025, 1] }} transition={{ duration: 3.4 - warm, repeat: Infinity, ease: 'easeInOut' }}>
          <defs><clipPath id="kw-h"><path d="M50 88 C 6 58 8 20 32 18 C 42 17 48 24 50 31 C 52 24 58 17 68 18 C 92 20 94 58 50 88 Z" /></clipPath></defs>
          <g clipPath="url(#kw-h)"><rect width="100" height="100" fill="var(--mist)" /><motion.rect width="100" height="100" fill="#e8955a" initial={false} animate={{ y: 100 - warm * 88 }} transition={{ duration: 1.8, ease: EXHALE }} /></g>
          <path d="M50 88 C 6 58 8 20 32 18 C 42 17 48 24 50 31 C 52 24 58 17 68 18 C 92 20 94 58 50 88 Z" fill="none" stroke="var(--accent)" strokeWidth="2.5" />
        </motion.svg>
      </div>
    </div>
  )
}
