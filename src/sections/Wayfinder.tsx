import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { useHelp } from '../components/HelpContext'
import { HELPLINES } from '../data/helplines'
import { RoomWindow } from './RoomScene'
import type { SceneKind } from './scenes'
import { SplitText, EXHALE, LIQUID } from '../utils/motion'
import { FeelArt, type Feel } from '../components/find/FeelArt'
import { MatterArt } from './sitting/Matters'
import { buzz } from '../native'
import { ChevronRight } from 'lucide-react'
import { BuddyFace } from '../components/chat/Face'
import { useBuddyName } from '../services/buddyName'
import type { Expression } from '../services/buddyMood'

type Opt = { t: string; head: string; body: string; art: SceneKind; bg: string; fg: string; links: { l: string; to: string; state?: object }[]; chai?: boolean; crisis?: boolean; e: Expression }
const OPTS: Opt[] = [
  { t: 'My mind won’t stop racing', head: 'Let’s slow things down first.', body: 'Two minutes of grounding pulls your attention back into the room. Then, when you have a little space, read what anxiety does to the body.', art: 'toolkit', bg: '#e9b48c', fg: '#1d2320', links: [{ l: 'Ground me (5-4-3-2-1)', to: '/toolkit', state: { tool: 'ground' } }, { l: 'Understand anxiety', to: '/understand', state: { guide: 'anxiety' } }], e: 'exhale' },
  { t: 'I can’t sleep', head: 'Stop fighting the night.', body: 'Put on soft rain or a slow story, and let your breathing follow it. Tomorrow, build a bedtime that works backwards from your alarm.', art: 'night', bg: '#1d2b45', fg: '#e8ecf4', links: [{ l: 'Sounds and bedtime stories', to: '/toolkit', state: { tool: 'sound' } }, { l: 'Insomnia guide', to: '/understand', state: { guide: 'sleep' } }], e: 'sleepy' },
  { t: 'I feel low or empty', head: 'Small is enough today.', body: 'You don’t have to fix anything. Sit with one short session, choose one small thing, and let that count.', art: 'seed', bg: '#4e7565', fg: '#f3ecdf', links: [{ l: 'Low mood guide', to: '/understand', state: { guide: 'low' } }, { l: 'One sitting, 15 minutes', to: '/sitting' }], e: 'caring' },
  { t: 'I’m having thoughts of ending my life', head: 'Thank you for telling us.', body: 'You deserve to talk to a real person right now. The helplines are free and confidential. If you might act on these thoughts, call 1122.', art: 'near', bg: '#b04a2e', fg: '#fff6ec', crisis: true, links: [{ l: 'Read: when there feels like no way out', to: '/understand', state: { guide: 'thoughts' } }], e: 'caring' },
  { t: 'I’m worried about a friend', head: 'You noticing matters.', body: 'Ask them directly how they are, listen without fixing, and help them reach support. Here is how to have that conversation.', art: 'friend', bg: '#2f5d50', fg: '#f3ecdf', links: [{ l: 'How to help a friend', to: '/someone' }, { l: 'Helplines to share', to: '/helplines' }], e: 'listening' },
  { t: 'I’m about to do something I’ll regret', head: 'Not no. Just not yet.', body: 'Whatever it is, the smoke, the message, the shouting, it can wait ten minutes. Make one cup of chai with me and decide after.', art: 'chai', bg: '#8f3f27', fg: '#fff3e6', chai: true, links: [{ l: 'When anger flares up', to: '/topics/anger' }], e: 'caring' },
  { t: 'Everything feels too much', head: 'See how it all connects.', body: 'Stress, worry and bad sleep feed each other. Find the link that is strongest for you and the smallest place to step out.', art: 'loop', bg: '#d49a4a', fg: '#1d2320', links: [{ l: 'Explore the loop', to: '/loop' }, { l: 'Breathe first', to: '/toolkit', state: { tool: 'breathe' } }], e: 'thinking' },
]

// a small window for each: thoughts going round, an empty bed, rain on one hill, one lit window, two friends, a flame, too many waves
const WINDOW: (Feel | 'friends')[] = ['spiral', 'sleep', 'low', 'lonely', 'friends', 'angry', 'panic']

const CRISIS = ['pk-1122', 'pk-1123', 'pk-taskeen'].map((id) => HELPLINES.find((h) => h.id === id)!).filter(Boolean)

export function Wayfinder() {
  const [sel, setSel] = useState<number | null>(null)
  const [peek, setPeek] = useState<number | null>(null)
  const who = useBuddyName(), { chai } = useHelp()
  const o = sel === null ? null : OPTS[sel]
  // on a phone the answer is below the list, so it comes up to meet you
  const answer = useRef<HTMLDivElement>(null)
  useEffect(() => { const e = answer.current; if (sel === null || !e) return; const r = e.getBoundingClientRect(); if (r.top > innerHeight * 0.45) e.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }) }, [sel])
  return (
    <section className="mx-auto max-w-[84rem] px-5 py-24" aria-labelledby="way">
      <p className="label">→ find your way</p>
      <SplitText as="h2" inView className="mt-3 block max-w-[18ch] text-[2.6rem] sm:text-[3.8rem]" words={['What’s', 'going', 'on', ['right', 'ital text-accent'], ['now?', 'ital text-accent']]} />
      <div className="mt-10 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="wf-list">
          {OPTS.map((x, i) => (
            <motion.button key={x.t} type="button" onClick={() => { setSel(i); buzz('tick') }} aria-pressed={sel === i}
              onPointerEnter={() => setPeek(i)} onPointerLeave={() => setPeek(null)} onFocus={() => setPeek(i)} onBlur={() => setPeek(null)}
              initial={{ opacity: 0, transform: 'translateY(14px)' }} whileInView={{ opacity: 1, transform: 'none' }} viewport={{ once: true }} transition={{ delay: i * 0.05, duration: 0.6, ease: EXHALE }}
              className="wf-row" style={{ '--wf': x.bg, '--wf-ink': x.fg } as React.CSSProperties}>
              {sel === i && <motion.span layoutId="way" className="wf-on" transition={LIQUID} />}
              <span className="wf-win">{WINDOW[i] === 'friends' ? <MatterArt k="friends" /> : <FeelArt k={WINDOW[i] as Feel} />}</span>
              <span className="wf-t">{x.t}</span>
              <ChevronRight size={18} aria-hidden="true" className="wf-go" />
            </motion.button>
          ))}
        </div>
        <div ref={answer} className="relative min-h-[22rem] scroll-mt-28">
          <AnimatePresence mode="wait">
            {o ? (
              <motion.div key={sel} initial={{ opacity: 0, y: 24, clipPath: 'inset(10% 10% 10% 10% round 2rem)' }} animate={{ opacity: 1, y: 0, clipPath: 'inset(0% 0% 0% 0% round 2rem)' }} exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.8, ease: EXHALE }}
                className="relative grid h-full overflow-hidden rounded-[2rem] p-7 sm:grid-cols-[1fr_11rem] sm:p-9" style={{ background: o.bg, color: o.fg, ['--on-room' as string]: o.fg }}>
                <div>
                  {/* the companion answers you: its face shifts to meet what you picked, then says the first step */}
                  <div className="mb-4 flex items-center gap-3">
                    <BuddyFace size={52} force={o.e} exact still />
                    <span className="font-mono text-[0.72rem] tracking-[0.16em] uppercase opacity-75">{`${who.name} says`}</span>
                  </div>
                  <p className="serif text-[2.2rem] leading-tight sm:text-[2.6rem]">{o.head}</p>
                  <p className="mt-4 max-w-[44ch] text-[1.05rem] opacity-90">{o.body}</p>
                  {/* no popup: the numbers sit right here in the card, one tap to call */}
                  {o.crisis && (
                    <ul className="mt-5 grid max-w-[30rem] gap-2" aria-label="Helplines">
                      {CRISIS.map((h, k) => (
                        <motion.li key={h.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.35 + k * 0.08, duration: 0.5, ease: EXHALE }}>
                          <a href={`tel:${h.tel}`} className="tap flex items-center justify-between gap-3 rounded-2xl bg-[#fff6ec] px-4 py-3 text-[#b04a2e] no-underline transition-transform hover:-translate-y-0.5">
                            <span><span className="block font-semibold">{h.name}</span><span className="block text-[0.82rem] opacity-80">{h.hours}</span></span>
                            <span className="font-mono text-[1.05rem] font-semibold" data-no-tr>{h.phone}</span>
                          </a>
                        </motion.li>
                      ))}
                    </ul>
                  )}
                  <div className="mt-6 flex flex-wrap gap-2">
                    {o.crisis && <Link to="/safe" className="btn no-underline bg-[#fff6ec] text-[#b04a2e]">All numbers and your safety plan →</Link>}
                    {o.chai && <button type="button" onClick={chai} className="btn" style={{ background: o.fg, color: o.bg }}>Put the pan on →</button>}
                    {o.links.map((l, k) => (
                      <Link key={l.l} to={l.to} state={l.state} className={`btn no-underline ${k === 0 && !o.crisis && !o.chai ? '' : 'border'}`}
                        style={k === 0 && !o.crisis && !o.chai ? { background: o.fg, color: o.bg } : { borderColor: o.fg }}>{l.l} →</Link>
                    ))}
                  </div>
                </div>
                <RoomWindow kind={o.art} bg={o.bg} fg={o.fg} className="-order-1 mb-6 h-[10.5rem] w-full sm:order-none sm:mb-0 sm:-mb-9 sm:h-64 sm:w-44 sm:self-end" />
              </motion.div>
            ) : (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="grid h-full min-h-[22rem] place-items-center rounded-[2rem] border border-dashed border-line p-8 text-center">
                <div>
                  {/* no orb: the companion waits with you, and its face follows whichever option you are about to pick */}
                  <div className="mx-auto w-fit"><BuddyFace size={120} force={peek === null ? 'curious' : OPTS[peek].e} exact={peek !== null} still /></div>
                  <p className="serif ital mt-5 text-[1.5rem]">Pick whatever is closest.</p><p className="mt-1 text-muted">{peek === null ? 'We’ll point you to what helps first.' : `${who.name} is here with you.`}</p></div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
