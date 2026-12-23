import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Phone } from 'lucide-react'
import { EMERGENCY, TALK } from '../../data/helplines'
import { openStatus } from '../../services/care'
import { OpenDot } from '../../components/HelplineCard'
import { EXHALE, LIQUID } from '../../utils/motion'
import { buzz } from '../../native'
import { WriteInstead } from './WriteInstead'

/* Not sure who to call? One question, and the right numbers rise to the top. */
const Q = [
  { k: 'danger', t: 'I’m in danger right now' },
  { k: 'talk', t: 'I need to talk to someone' },
  { k: 'write', t: 'I can’t talk out loud' },
  { k: 'other', t: 'Someone else is in danger' },
  { k: 'care', t: 'I want ongoing help' },
] as const
type K = typeof Q[number]['k']

export function WhoToCall() {
  const asked = (useLocation().state as { who?: K } | null)?.who
  const [k, setK] = useState<K | null>(asked ?? null)
  const box = useRef<HTMLElement>(null)
  // arriving from "Can't talk out loud?" in the help sheet: open it and bring it into view
  useEffect(() => { if (!asked) return; setK(asked); const t = setTimeout(() => box.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 750); return () => clearTimeout(t) }, [asked])
  const talk = TALK.filter((h) => h.tel && h.country === 'PK').sort((a, b) => Number(!!openStatus(b.id)?.open) - Number(!!openStatus(a.id)?.open))
  return (
    <section ref={box} className="card relative scroll-mt-28 overflow-hidden p-5 sm:p-7" aria-labelledby="who-h">
      <h2 id="who-h" className="text-[1.8rem]">Not sure who to call?</h2>
      <div className="mt-4 flex flex-wrap gap-2">
        {Q.map((q, i) => (
          <motion.button key={q.k} type="button" onClick={() => { setK(q.k); buzz('tick') }} aria-pressed={k === q.k}
            initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.06, duration: 0.5, ease: EXHALE }} whileTap={{ scale: 0.95 }}
            className={`tap relative rounded-full border px-4 ${k === q.k ? 'border-transparent text-on-accent' : 'border-line bg-surface'}`}>
            {k === q.k && <motion.span layoutId="who-pill" className={`absolute inset-0 rounded-full ${q.k === 'danger' || q.k === 'other' ? 'bg-alert' : 'bg-accent'}`} transition={LIQUID} />}
            <span className="relative">{q.t}</span>
          </motion.button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        {k && (
          <motion.div key={k} initial={{ opacity: 0, y: 10, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.5, ease: EXHALE }} className="mt-5">
            {(k === 'danger' || k === 'other') && (
              <>
                <p>{k === 'danger' ? 'Call now. You don’t need the right words. “I need help” is enough.' : 'Call for them, and stay with them if you can.'}</p>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {EMERGENCY.map((h, i) => (
                    <motion.a key={h.id} href={`tel:${h.tel}`} initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: i * 0.08, type: 'spring', stiffness: 320, damping: 22 }}
                      className="btn btn-alert h-auto flex-col gap-0 rounded-2xl py-3 no-underline"><span className="flex items-center gap-1.5 font-mono text-[1.3rem]"><Phone size={14} />{h.phone}</span><span className="text-[0.75rem] opacity-90">{h.name.replace(' Ambulance', '')}</span></motion.a>
                  ))}
                </div>
                <Link to={k === 'danger' ? '/safe' : '/someone'} className="mt-3 inline-block font-semibold underline-offset-4">{k === 'danger' ? 'Open the I’m not safe page →' : 'How to help them, step by step →'}</Link>
              </>
            )}
            {k === 'write' && <WriteInstead />}
            {k === 'talk' && (
              <ul className="grid gap-2 sm:grid-cols-2">
                {talk.map((h) => (
                  <li key={h.id} className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3">
                    <span className="min-w-0 flex-1"><span className="block font-semibold">{h.name}</span><OpenDot h={h} /></span>
                    <a href={`tel:${h.tel}`} className="btn btn-exit h-10 px-3 no-underline"><Phone size={14} />Call</a>
                  </li>
                ))}
              </ul>
            )}
            {k === 'care' && (
              <p>A doctor, psychologist or psychiatrist can help over weeks and months. <a href="#cities" className="font-semibold">Find care in your city ↓</a> You can also ask your GP or family doctor for a referral, or call 1166 for the federal health helpline.</p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
