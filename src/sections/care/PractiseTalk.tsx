import { LandFoot, Sitter } from '../../components/LandFoot'
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, useReducedMotion } from 'motion/react'
import { motion } from '../../utils/loop'
import { RotateCcw } from 'lucide-react'
import { Link } from 'react-router-dom'
import { SourceTag } from '../../components/SourceTag'
import { EXHALE } from '../../utils/motion'
import { buzz } from '../../native'

/* A practice conversation with a friend who is struggling, following NIMH's five steps: ask, be there, help keep them
   safe, help them connect, follow up. Nothing is scored. A reply that closes the door gets a gentle note and another try. */
type R = { t: string; ok?: boolean; why: string }
const TURNS: { says: string; replies: R[] }[] = [
  { says: 'I’m fine. Just tired of everything.', replies: [
    { t: 'Everyone’s tired yaar, cheer up.', why: 'It is meant kindly, but it can sound like “don’t tell me”. Try something that invites more.' },
    { t: 'Tired of everything? I’m listening, tell me more.', ok: true, why: 'You repeated their words and left room. That is being there.' },
    { t: 'You should sleep earlier.', why: 'Good advice at the wrong moment. Listen first, fix later.' },
  ] },
  { says: 'Sometimes I think everyone would be better off without me.', replies: [
    { t: 'Don’t say things like that!', why: 'It comes from fear, but it can make them stop talking.' },
    { t: 'That’s not true, you have so much going for you.', why: 'You care, but arguing with the feeling can leave them more alone with it. Ask about it instead.' },
    { t: 'That sounds so painful. Are you thinking about suicide?', ok: true, why: 'Asking directly does not put the idea in their head. It tells them they can be honest with you.' },
  ] },
  { says: 'Sometimes, yes. Please don’t tell anyone.', replies: [
    { t: 'I promise I won’t tell anyone.', why: 'This is a promise you may have to break to keep them safe. Be honest about that, gently.' },
    { t: 'Thank you for telling me. I care too much to keep this only between us. Let’s get help together.', ok: true, why: 'You thanked them, stayed honest, and used the word “together”.' },
    { t: 'You’re scaring me. I don’t know what to do.', why: 'Feeling scared is normal. Say you are there first, and get support for yourself too.' },
  ] },
  { says: 'Okay. But I don’t know who to call.', replies: [
    { t: 'Let’s sleep on it and see tomorrow.', why: 'When someone may be at risk, connect them with help now, not tomorrow.' },
    { t: '1123 is free, day or night. I’ll sit with you while we ring.', ok: true, why: 'You made the next step small and did it with them. If they were in danger right now, it would be 1122.' },
    { t: 'Here’s a number. Let me know how it goes.', why: 'A number helps more when someone stays while they call.' },
  ] },
]

export function PractiseTalk() {
  const reduce = useReducedMotion()
  const [n, setN] = useState(0)              // which turn
  const [chosen, setChosen] = useState<R | null>(null)
  const [typing, setTyping] = useState(false)
  const [started, setStarted] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const done = n >= TURNS.length
  useEffect(() => { if (!typing) return; const id = setTimeout(() => setTyping(false), reduce ? 200 : 1100); return () => clearTimeout(id) }, [typing, reduce])
  useEffect(() => { const b = box.current; if (b) b.scrollTo({ top: b.scrollHeight, behavior: reduce ? 'instant' as ScrollBehavior : 'smooth' }) }, [n, typing, chosen, reduce])
  const next = () => { setChosen(null); setN(n + 1); setTyping(n + 1 < TURNS.length); buzz('tick') }
  const start = () => { setStarted(true); setN(0); setChosen(null); setTyping(true); buzz('tick') }
  const pop = { initial: { opacity: 0, y: 12, scale: 0.94 }, animate: { opacity: 1, y: 0, scale: 1 }, transition: { type: 'spring' as const, stiffness: 260, damping: 24 } }
  const them = 'max-w-[85%] self-start rounded-[1.3rem] rounded-ss-md bg-ink/[0.07] px-4 py-2.5', me = 'max-w-[85%] self-end rounded-[1.3rem] rounded-se-md bg-accent px-4 py-2.5 text-on-accent'
  return (
    <section className="card overflow-hidden" aria-labelledby="prac-h">
      <div className="grid lg:grid-cols-[0.8fr_1.2fr]">
        <div className="p-5 sm:p-8">
          <h2 id="prac-h" className="text-[2rem] sm:text-[2.6rem]">Practise it <span className="ital text-accent">before you need it.</span></h2>
          <p className="mt-3 text-muted">A short pretend chat with a friend who is having a hard time. Pick a reply and see where it leads. Nothing is scored or saved. <SourceTag ids={['nimh5', 'askReview']} /></p>
          <div className="mt-6 flex gap-2" aria-hidden="true">{TURNS.map((_, k) => <span key={k} className="h-1.5 flex-1 overflow-hidden rounded-full bg-line"><motion.span className="block h-full origin-left bg-accent rtl:origin-right" initial={false} animate={{ scaleX: started && k < n ? 1 : 0 }} transition={{ duration: 0.8, ease: EXHALE }} /></span>)}</div>
          <p className="mt-5 text-[0.95rem] text-muted">It talks about suicide, without any detail about how. If this is close to home, skip it. <Link to="/safe" className="font-semibold text-alert">Help for you is here.</Link></p>
        </div>
        <div className="flex min-h-[30rem] flex-col bg-ink/[0.03] p-4 sm:p-6">
          {!started ? (
            <div className="m-auto text-center">
              {/* the friend, on the step outside, with the phone lighting their face */}
              <div className="relative mx-auto mb-5 aspect-[5/4] w-[min(18rem,78vw)] overflow-hidden rounded-t-full rounded-b-[1.4rem] bg-[#3f5a78]" aria-hidden="true">
                <LandFoot far="#4f6c8a" mid="#2f5d50" near="#1f3a33" className="h-[70%]"><circle cx="600" cy="150" r="64" fill="#f7cf95" opacity=".16" /><Sitter x={600} y={190} s={1.25} shirt="#e39f68" seat="#26493f" /></LandFoot>
                <span className="absolute top-[24%] left-1/2 flex -translate-x-1/2 gap-2 rounded-full rounded-bl-md bg-[#fff8ea] px-4 py-3">{[0, 1, 2].map((k) => <motion.span key={k} className="size-3 rounded-full bg-accent" animate={reduce ? {} : { y: [0, -9, 0] }} transition={{ duration: 1.3, repeat: Infinity, delay: k * 0.16, ease: 'easeInOut' }} />)}</span>
              </div>
              <p className="serif text-[1.5rem]">Your friend is typing.</p>
              <button type="button" onClick={start} className="btn btn-accent mt-4">Start the practice</button>
            </div>
          ) : (<>
            <div ref={box} className="thin-scrollbar flex max-h-[22rem] flex-1 flex-col gap-3 overflow-y-auto overscroll-contain pb-2" aria-live="polite">
              {TURNS.slice(0, Math.min(n + 1, TURNS.length)).map((t, k) => (k < n || !typing) && (
                <div key={k} className="flex flex-col gap-3">
                  <motion.p {...pop} className={them}>{t.says}</motion.p>
                  {k < n && <p className={me}>{t.replies.find((r) => r.ok)!.t}</p>}
                </div>
              ))}
              {typing && !done && <motion.p {...pop} className={`${them} flex gap-1.5 !py-4`} aria-label="typing">{[0, 1, 2].map((k) => <motion.span key={k} className="size-1.5 rounded-full bg-muted" animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1, repeat: Infinity, delay: k * 0.15 }} />)}</motion.p>}
              <AnimatePresence mode="wait">{chosen && !done && (
                <motion.div key={chosen.t} {...pop} exit={{ opacity: 0 }} className="flex flex-col gap-2">
                  <p className={`${me} ${chosen.ok ? '' : '!bg-ink/80 !text-bg'}`}>{chosen.t}</p>
                  <p className={`self-end text-[0.93rem] ${chosen.ok ? 'text-accent' : 'text-muted'} max-w-[85%]`}>{chosen.why}</p>
                </motion.div>
              )}</AnimatePresence>
              {done && <motion.div {...pop} className="m-auto max-w-[34ch] py-4 text-center"><p className="serif text-[1.7rem]">You stayed with them.</p><p className="mt-2 text-muted">Ask, listen, help them stay safe, connect them. Then send a message tomorrow. Real talks are messier than this, and that is okay.</p></motion.div>}
            </div>
            <div className="mt-3 border-t border-line pt-4">
              {done ? <button type="button" onClick={start} className="btn btn-ghost"><RotateCcw size={16} />Practise again</button>
                : chosen ? <button type="button" onClick={chosen.ok ? next : () => setChosen(null)} className={`btn ${chosen.ok ? 'btn-accent' : 'btn-ghost'}`}>{chosen.ok ? (n === TURNS.length - 1 ? 'Finish' : 'Keep going') : 'Try another reply'}</button>
                  : <div className={`grid gap-2 transition-opacity duration-300 ${typing ? 'pointer-events-none opacity-30' : ''}`}>{TURNS[n].replies.map((r) => (
                    <button key={r.t} type="button" disabled={typing} onClick={() => { setChosen(r); buzz(r.ok ? 'done' : 'tick') }} className="tap rounded-2xl border border-line bg-surface px-4 py-3 text-start transition-colors duration-300 hover:border-accent">{r.t}</button>
                  ))}</div>}
            </div>
          </>)}
        </div>
      </div>
    </section>
  )
}
