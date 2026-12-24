import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ChevronLeft, ChevronRight, Copy, Check, Plus, RotateCcw, X } from 'lucide-react'
import { SourceTag } from '../../components/SourceTag'
import { EXHALE } from '../../utils/motion'
import { buzz } from '../../native'
import { local } from '../../services/store'
import { detectCrisis } from '../../utils/safety'
import { CrisisCard } from '../../components/CrisisCard'
import { Done } from './Done'
import type { ToolKey } from '../../data/tools'

/* Problem solving, the first skill in the World Health Organization's Problem Management Plus, tested in Peshawar:
   name one problem, sort what you can change, think of several ideas, choose one, and give it a day and a time.
   The knot at the top loosens with every step. The last plan stays on this device so you can come back and see how it went. */
type Plan = { at: number; problem: string; idea: string; when: string; went?: string }
const K = 'untangle'
const WHEN = ['Today', 'Tomorrow', 'This week', 'At the weekend']
const STEPS = ['Name it', 'Sort it', 'Ideas', 'Choose', 'Plan']
// the same string, five times, less tangled each time (all with the same shape of commands, so it can morph)
const KNOT = [
  'M10 60 C 70 60 60 10 120 20 S 60 110 140 100 S 190 10 130 30 S 200 110 220 60 S 260 60 310 60',
  'M10 60 C 70 60 70 18 118 26 S 92 100 146 94 S 188 20 150 38 S 206 96 226 60 S 266 60 310 60',
  'M10 60 C 70 60 78 30 116 36 S 118 88 152 84 S 184 34 172 48 S 212 80 232 60 S 270 60 310 60',
  'M10 60 C 60 60 84 44 114 48 S 134 74 160 72 S 188 50 196 54 S 220 66 240 60 S 276 60 310 60',
  'M10 60 C 50 60 80 60 110 60 S 140 60 160 60 S 190 60 205 60 S 225 60 245 60 S 280 60 310 60',
]

export function Untangle({ onTool }: { onTool: (t: ToolKey) => void }) {
  const reduce = useReducedMotion()
  const [last, setLast] = useState<Plan | null>(() => local.get<Plan | null>(K, null))
  const [step, setStep] = useState(0)
  const [dir, setDir] = useState(1)
  const [problem, setProblem] = useState('')
  const [can, setCan] = useState<'yes' | 'part' | 'no' | null>(null)
  const [ideas, setIdeas] = useState<string[]>([])
  const [draft, setDraft] = useState('')
  const [pick, setPick] = useState<number | null>(null)
  const [when, setWhen] = useState('')
  const [copied, setCopied] = useState(false)
  const go = (n: number) => { setDir(n > step ? 1 : -1); setStep(n); buzz('tick') }
  const addIdea = () => { const t = draft.trim(); if (!t || ideas.length >= 6) return; setIdeas([...ideas, t.slice(0, 120)]); setDraft(''); buzz('tick') }
  const reset = () => { setProblem(''); setCan(null); setIdeas([]); setDraft(''); setPick(null); setWhen(''); setCopied(false); go(0) }
  const finish = () => { const p = { at: Date.now(), problem: problem.trim(), idea: ideas[pick!], when }; local.set(K, p); setLast(p); go(5) }
  const rate = (went: string) => { if (!last) return; const p = { ...last, went }; local.set(K, p); setLast(p); buzz('done') }
  const ready = [problem.trim().length > 2, can === 'yes' || can === 'part', ideas.length >= 2, pick !== null, !!when][step]
  const field = 'w-full rounded-[1.4rem] border border-line bg-surface p-4 focus:border-accent focus:outline-none'

  return (
    <div className="mx-auto max-w-3xl">
      <h3 className="text-[2rem]">Untangle a problem</h3>
      <p className="mt-2 text-[1.08rem]">When everything is knotted together, take one strand. This is the problem-solving skill from a World Health Organization programme that eased depression and anxiety in a trial in Peshawar. <SourceTag ids={['pmPlus']} /></p>

      <svg viewBox="0 0 320 120" className="mt-4 w-full max-w-[26rem]" aria-hidden="true">
        <motion.path d={KNOT[0]} initial={false} animate={{ d: KNOT[Math.min(step, 4)] }} transition={{ duration: reduce ? 0 : 1.4, ease: EXHALE }} fill="none" stroke="var(--glow)" strokeWidth="6" strokeLinecap="round" />
        <circle cx="10" cy="60" r="6" fill="var(--accent)" /><motion.circle cx="310" cy="60" r="6" initial={false} animate={{ fill: step >= 4 ? 'var(--accent)' : 'var(--line)', scale: step >= 4 ? [1, 1.7, 1] : 1 }} style={{ originX: '50%', originY: '50%', transformBox: 'fill-box' }} />
      </svg>

      {step === 0 && last && !last.went && Date.now() - last.at > 12 * 3600e3 && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="card mb-5 p-4">
          <p className="label">last time you planned to</p>
          <p className="serif mt-1 text-[1.3rem]" data-no-tr>{last.idea}</p>
          <p className="mt-2 text-muted">How did it go?</p>
          <div className="mt-2 flex flex-wrap gap-2">{['It helped', 'A little', 'I didn’t get to it'].map((x) => <button key={x} type="button" onClick={() => rate(x)} className="btn btn-ghost">{x}</button>)}</div>
        </motion.div>
      )}
      {step === 0 && last?.went && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-4 text-accent">{last.went === 'I didn’t get to it' ? 'That’s okay. A smaller first step often works better. Want to try again?' : 'Good. You did that. Ready for another strand?'}</motion.p>}

      {step < 5 && <p className="label">step {step + 1} of 5 · {STEPS[step]}</p>}
      <AnimatePresence mode="wait" custom={dir}>
        <motion.div key={step} initial={{ opacity: 0, x: reduce ? 0 : dir * 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: reduce ? 0 : dir * -30 }} transition={{ duration: 0.45, ease: EXHALE }} className="mt-3 min-h-[13rem]">
          {step === 0 && <>
            <label className="serif text-[1.5rem]" htmlFor="un-p">What is one problem on your mind?</label>
            <textarea id="un-p" rows={3} maxLength={300} value={problem} onChange={(e) => setProblem(e.target.value)} placeholder="Just one, as clearly as you can. “I am three chapters behind in physics.”" className={`${field} mt-3 resize-none`} />
            <p className="mt-2 text-[0.92rem] text-muted">If what is on your mind is not feeling safe, <a href="tel:1122" className="font-semibold text-alert">call 1122</a> or 1123 first. This can wait.</p>
          </>}
          {step === 1 && <>
            <p className="serif text-[1.5rem]">Is there any part of it you can change?</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              {([['yes', 'Yes, most of it'], ['part', 'Only a part'], ['no', 'No, it’s out of my hands']] as const).map(([k, t]) => (
                <button key={k} type="button" aria-pressed={can === k} onClick={() => { setCan(k); buzz('tick') }} className={`tap rounded-2xl border px-4 py-4 text-start transition-colors duration-300 ${can === k ? 'border-accent bg-accent/10' : 'border-line bg-surface hover:border-ink/30'}`}>{t}</button>
              ))}
            </div>
            <AnimatePresence mode="wait">
              {can && <motion.div key={can} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-4">
                {can === 'yes' && <p className="text-muted">Good. Let’s find a way in.</p>}
                {can === 'part' && <p className="text-muted">That is most problems. Keep only the part you can change in mind for the next steps.</p>}
                {can === 'no' && <>
                  <p>Then solving it isn’t the job today. Looking after yourself while it lasts is. These may fit better.</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" onClick={() => onTool('worry')} className="btn btn-accent">Park it in the worry jar</button>
                    <button type="button" onClick={() => onTool('kind')} className="btn btn-ghost">Kinder words</button>
                    <button type="button" onClick={() => onTool('breathe')} className="btn btn-ghost">Breathe</button>
                  </div>
                </>}
              </motion.div>}
            </AnimatePresence>
          </>}
          {step === 2 && <>
            <label className="serif text-[1.5rem]" htmlFor="un-i">What could you try? List a few, even silly ones.</label>
            <div className="mt-3 flex gap-2">
              <input id="un-i" value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addIdea() } }} placeholder="Ask, tell, move, drop, delay, break it up…" className={`${field} !rounded-full !py-3`} />
              <button type="button" onClick={addIdea} disabled={!draft.trim() || ideas.length >= 6} className="btn btn-accent shrink-0 disabled:opacity-40"><Plus size={17} />Add</button>
            </div>
            <ul className="mt-4 flex flex-wrap gap-2">
              <AnimatePresence>{ideas.map((x, i) => (
                <motion.li key={x + i} layout initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.7 }} transition={{ type: 'spring', stiffness: 260, damping: 22 }} className="flex items-center gap-1 rounded-full border border-line bg-surface ps-4">
                  <span data-no-tr>{x}</span><button type="button" aria-label="Remove" onClick={() => setIdeas(ideas.filter((_, k) => k !== i))} className="tap grid place-items-center text-muted hover:text-ink"><X size={14} /></button>
                </motion.li>
              ))}</AnimatePresence>
            </ul>
            <p className="mt-3 text-[0.92rem] text-muted">{ideas.length < 2 ? 'Add at least two. Who could help? What has worked before?' : 'Nice. Add more, or go on.'}</p>
          </>}
          {step === 3 && <>
            <p className="serif text-[1.5rem]">Which one is small enough to actually do?</p>
            <div className="mt-3 grid gap-2">
              {ideas.map((x, i) => (
                <motion.button key={x + i} type="button" aria-pressed={pick === i} onClick={() => { setPick(i); buzz('tick') }} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06, ease: EXHALE, duration: 0.5 }}
                  className={`tap flex items-center gap-3 rounded-2xl border px-4 py-3 text-start transition-colors duration-300 ${pick === i ? 'border-accent bg-accent/10' : 'border-line bg-surface hover:border-ink/30'}`}>
                  <span className={`grid size-7 shrink-0 place-items-center rounded-full border ${pick === i ? 'border-accent bg-accent text-on-accent' : 'border-line'}`}>{pick === i && <Check size={15} className="pop-in" />}</span><span data-no-tr>{x}</span>
                </motion.button>
              ))}
            </div>
          </>}
          {step === 4 && <>
            <p className="serif text-[1.5rem]">When will you do it?</p>
            <div className="mt-3 flex flex-wrap gap-2">{WHEN.map((w) => <button key={w} type="button" aria-pressed={when === w} onClick={() => { setWhen(w); buzz('tick') }} className={`tap rounded-full border px-5 transition-colors duration-300 ${when === w ? 'border-accent bg-accent text-on-accent' : 'border-line bg-surface'}`}>{w}</button>)}</div>
            <div className="card mt-5 p-5"><p className="label">your next step</p><p className="serif mt-1 text-[1.5rem]" data-no-tr>{ideas[pick!]}</p>{when && <motion.p key={when} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} className="mt-1 text-accent">{when}</motion.p>}</div>
          </>}
          {step === 5 && (
            <Done title="One strand, untangled." line="You don’t have to solve all of it. Come back after you’ve tried, and see how it went.">
              <button type="button" onClick={async () => { try { await navigator.clipboard.writeText(`${ideas[pick!]} · ${when}`); setCopied(true) } catch { /* blocked */ } }} className="btn btn-ghost">{copied ? <><Check size={16} />Copied</> : <><Copy size={16} />Copy my plan</>}</button>
              <button type="button" onClick={reset} className="btn btn-ghost"><RotateCcw size={16} />Another one</button>
            </Done>
          )}
        </motion.div>
      </AnimatePresence>
      {step < 5 && (
        <div className="mt-6 flex justify-between">
          <button type="button" onClick={() => go(step - 1)} disabled={step === 0} className="btn btn-ghost disabled:opacity-30"><ChevronLeft size={16} className="rtl:rotate-180" />Back</button>
          <button type="button" onClick={() => (step === 4 ? finish() : go(step + 1))} disabled={!ready} className="btn btn-accent disabled:opacity-40">{step === 4 ? 'That’s my plan' : 'Next'}<ChevronRight size={16} className="rtl:rotate-180" /></button>
        </div>
      )}
      {step < 5 && detectCrisis(`${problem} ${ideas.join(' ')} ${draft}`) && <div className="mt-6"><CrisisCard /></div>}
      <p className="mt-5 text-[0.88rem] text-muted">Only your last plan is kept, and only on this device.</p>
    </div>
  )
}
