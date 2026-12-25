import { Jump } from '../components/Jump'
import { useHashSpot } from '../utils/hash'
import { KindForward } from '../sections/care/KindForward'
import { Ico, type IcoName } from '../components/Ico'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Send, Phone, ChevronLeft, ChevronRight, Check, Copy } from 'lucide-react'
import { PageHeader } from '../components/PageHeader'
import { SourceTag } from '../components/SourceTag'
import { NextRoom } from '../components/NextRoom'
import { EMERGENCY } from '../data/helplines'
import { EXHALE, Reveal, LIQUID } from '../utils/motion'
import { BesideArt } from '../sections/BesideArt'
import { PractiseTalk } from '../sections/care/PractiseTalk'
import { useSwipe } from '../utils/swipe'
import { waHref } from '../services/care'
import { buzz } from '../native'
import { useLang } from '../i18n/lang'

/* Worried about someone: the five steps public health bodies teach, each with words to try and words to avoid. */
const STEPS: { t: string; g: IcoName; do: string; say: string[]; avoid: string[] }[] = [
  { t: 'Ask', g: 'ask', do: 'Ask directly and calmly. It will not put the idea in their head, and it shows them it is safe to talk.',
    say: ['Are you thinking about suicide?', 'Sometimes when people feel this low they think about ending their life. Is that happening for you?'],
    avoid: ['You’re not thinking of doing something stupid, are you?', 'Promising to keep it a secret'] },
  { t: 'Be there', g: 'listen', do: 'Listen more than you talk. You don’t need to fix it. Let them say the hard things without arguing.',
    say: ['I’m here. Take your time.', 'That sounds so painful. Thank you for telling me.'],
    avoid: ['Others have it worse.', 'Just think positive.'] },
  { t: 'Help keep them safe', g: 'shield', do: 'Ask if they have thought about how. Help put distance between them and anything they could use to hurt themselves, together, with their agreement.',
    say: ['Can we put these things somewhere else for now, together?', 'Will you stay with me tonight?'],
    avoid: ['Leaving them alone if they are in danger right now'] },
  { t: 'Help them connect', g: 'call', do: 'Help them reach a helpline, a doctor or someone they trust. Offer to sit with them while they call.',
    say: ['Shall we call together? I can stay on with you.', 'Who else would you want to know?'],
    avoid: ['Handing them a number and walking away'] },
  { t: 'Follow up', g: 'weekly', do: 'Check in over the next days and weeks. A short message matters more than you think.',
    say: ['Thinking of you today. How are you holding up?', 'Want to get chai this week?'],
    avoid: ['Waiting for them to reach out first'] },
]
const OPENERS = [
  'I’ve noticed you haven’t seemed yourself lately. I’m here if you want to talk, no pressure.',
  'Just checking in. You’ve been on my mind. How are you, honestly?',
  'You don’t have to explain anything. Want to meet up or call later?',
]

export default function Someone() {
  const { t } = useLang(); useHashSpot()
  const [i, setI] = useState(0)
  const [dir, setDir] = useState(1)
  const [copied, setCopied] = useState(-1)
  const reduce = useReducedMotion()
  const go = (n: number) => { if (n < 0 || n >= STEPS.length) return; setDir(n > i ? 1 : -1); setI(n); buzz('tick') }
  const swipe = useSwipe(() => go(i + 1), () => go(i - 1))
  const s = STEPS[i]
  return (
    <div className="zone min-h-full">
      <PageHeader art="someone" label="For family and friends" title="Worried about someone?"
        purpose="Five steps you can take tonight. You don’t need training. Being the person who asks can make a real difference." />
      <Jump className="pb-8" items={[['prac-h', 'Practise it'], ['open-h', 'A first message'], ['danger-h', 'If they are in danger'], ['fwd-h', 'Forward something kinder']]} />
      <div className="mx-auto max-w-[84rem] space-y-10 px-5 pb-20">
        <div className="card relative overflow-hidden p-5 sm:p-8" {...swipe}>
          {/* the path: five stones, the walked part glowing */}
          <div className="relative mb-8 flex items-center justify-between" role="tablist" aria-label="Five steps">
            <div className="absolute inset-x-5 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-line" aria-hidden="true" />
            <motion.div className="absolute top-1/2 left-5 h-[3px] -translate-y-1/2 rounded-full bg-accent" aria-hidden="true"
              animate={{ width: `calc((100% - 2.5rem) * ${i / (STEPS.length - 1)})` }} transition={{ duration: 0.8, ease: EXHALE }} />
            {STEPS.map((x, k) => (
              <button key={x.t} type="button" role="tab" aria-selected={k === i} aria-label={`Step ${k + 1}: ${x.t}`} onClick={() => go(k)}
                className={`relative z-10 grid size-11 place-items-center rounded-full border-2 font-serif text-lg transition-colors duration-500 ${k <= i ? 'border-accent bg-accent text-on-accent' : 'border-line bg-surface text-muted'}`}>
                {k === i && !reduce && <motion.span layoutId="step-ring" className="absolute -inset-1.5 rounded-full border-2 border-accent/40" transition={LIQUID} />}
                <Ico n={x.g} size={19} />
              </button>
            ))}
          </div>
          <AnimatePresence mode="wait" custom={dir}>
            <motion.div key={i} custom={dir} initial={{ opacity: 0, x: reduce ? 0 : dir * 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: reduce ? 0 : dir * -40 }} transition={{ duration: 0.5, ease: EXHALE }} className="beside">
              <div className="beside-top"><div className="min-w-0"><p className="label">step {i + 1} of 5</p>
              <h2 className="mt-2 text-[2.2rem] leading-[1.05] sm:text-[3rem]">{s.t}</h2></div><BesideArt step={i} /></div>
              <div className="min-w-0">
              <p className="max-w-[60ch] text-[1.08rem]">{s.do} {i === 0 && <SourceTag ids={['nimh5', 'askReview']} />}{i !== 0 && <SourceTag ids={['nimh5']} />}</p>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl bg-accent/10 p-4">
                  <p className="label !text-accent">you could say</p>
                  <ul className="mt-2 space-y-2">{s.say.map((x, k) => <motion.li key={x} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + k * 0.1 }} className="serif text-[1.15rem]">“{x}”</motion.li>)}</ul>
                </div>
                <div className="rounded-2xl bg-ink/5 p-4">
                  <p className="label">try not to</p>
                  <ul className="mt-2 space-y-2 text-muted">{s.avoid.map((x, k) => <motion.li key={x} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 + k * 0.1 }} className="line-through decoration-alert/50">{x}</motion.li>)}</ul>
                </div>
              </div>
              </div>
            </motion.div>
          </AnimatePresence>
          <div className="mt-6 flex items-center justify-between">
            <button type="button" onClick={() => go(i - 1)} disabled={i === 0} className="btn btn-ghost disabled:opacity-30"><ChevronLeft size={16} />Back</button>
            {i < STEPS.length - 1 && <span className="font-mono text-[0.75rem] text-muted sm:hidden">swipe ↔</span>}
            {i < STEPS.length - 1
              ? <button type="button" onClick={() => go(i + 1)} className="btn btn-accent">Next<ChevronRight size={16} /></button>
              : <Link to="/helplines" className="btn btn-accent no-underline">Find them help<ChevronRight size={16} /></Link>}
          </div>
        </div>

        <Reveal><PractiseTalk /></Reveal>

        <div className="grid gap-4 lg:grid-cols-2">
          <section className="card p-5 sm:p-7" aria-labelledby="open-h">
            <h2 id="open-h" className="text-[1.6rem]">Not sure how to start?</h2>
            <p className="mt-1 text-muted">A gentle first message is often easier than a conversation.</p>
            <ul className="mt-4 space-y-2">
              {OPENERS.map((o, k) => (
                <motion.li key={o} initial={{ opacity: 0, transform: 'translateY(10px)' }} whileInView={{ opacity: 1, transform: 'none' }} viewport={{ once: true }} transition={{ delay: k * 0.08, duration: 0.6, ease: EXHALE }}
                  className="flex items-start gap-2 rounded-2xl border border-line bg-surface p-3">
                  <span className="flex-1">{o}</span>
                  <a href={waHref(t(o))} target="_blank" rel="noopener noreferrer" aria-label="Send on WhatsApp" className="tap grid size-10 shrink-0 place-items-center rounded-full bg-accent text-on-accent"><Send size={16} /></a>
                  <button type="button" aria-label="Copy" onClick={async () => { try { await navigator.clipboard.writeText(t(o)); setCopied(k); setTimeout(() => setCopied(-1), 1500) } catch { /* blocked */ } }} className="tap grid size-10 shrink-0 place-items-center rounded-full border border-line">
                    {copied === k ? <Check size={16} /> : <Copy size={16} />}
                  </button>
                </motion.li>
              ))}
            </ul>
          </section>
          <section className="card flex flex-col p-5 sm:p-7" aria-labelledby="danger-h">
            <h2 id="danger-h" className="text-[1.6rem]">If they are in danger now</h2>
            <p className="mt-1 text-muted">Stay with them if you can, and call.</p>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {EMERGENCY.map((h) => <a key={h.id} href={`tel:${h.tel}`} className="btn btn-alert h-auto flex-col gap-0 rounded-2xl px-1 py-3 text-center no-underline max-sm:[&_svg]:hidden"><span className="flex items-center gap-1.5 font-mono text-[1.3rem]"><Phone size={14} />{h.phone}</span><span className="text-[0.8rem] opacity-90">{h.name.replace(' Ambulance', '')}</span></a>)}
            </div>
            <div className="mt-auto pt-6">
              <p className="label">look after yourself too</p>
              <p className="mt-1 text-[0.95rem] text-muted">Supporting someone is heavy. It is okay to share the load with another person you trust, and to talk to a helpline yourself.</p>
            </div>
          </section>
        </div>
        <Reveal><KindForward /></Reveal>
      </div>
      <NextRoom from="/understand" />
    </div>
  )
}
