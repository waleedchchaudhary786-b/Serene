import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Link } from 'react-router-dom'
import { ArrowRight, RefreshCw } from 'lucide-react'
import { ThingArt, type Thing } from './ThingArt'
import { SourceTag } from '../components/SourceTag'
import { EXHALE, SplitText } from '../utils/motion'
import { dayNumber } from '../utils/day'
import { buzz } from '../native'

/* One small thing a day, each with where it comes from and a way to do it now. The same for everyone on the same day. */
const THINGS: { art: Thing; t: string; why: string; src: string[]; l: string; to: string; state?: object; c: string; fg: string }[] = [
  { art: 'breathe', t: 'Breathe out for longer than you breathe in.', why: 'One session of slow, deep breathing lowered anxiety in a study.', src: ['slowBreath'], l: 'Breathe with us', to: '/toolkit', state: { tool: 'breathe' }, c: '#e9b48c', fg: '#1d2320' },
  { art: 'name', t: 'Put a name to what you feel.', why: 'Putting feelings into words calmed the brain’s alarm response in a scanning study.', src: ['affectLabel'], l: 'Find the word', to: '/toolkit', state: { tool: 'feel' }, c: '#2f5d50', fg: '#f3ecdf' },
  { art: 'walk', t: 'Take a brisk ten-minute walk.', why: 'The NHS says even ten minutes can clear your mind.', src: ['nhsActive'], l: 'More small shifts', to: '/lifestyle', c: '#c9d3c6', fg: '#1d2320' },
  { art: 'kind', t: 'Answer yourself the way you would answer a friend.', why: 'Self-compassion practice reduced anxiety and low mood across 22 trials.', src: ['selfCompassionRx'], l: 'Find kinder words', to: '/toolkit', state: { tool: 'kind' }, c: '#b04a2e', fg: '#fff6ec' },
  { art: 'wake', t: 'Get up at the same time tomorrow.', why: 'A steady wake-up time is at the heart of the treatment doctors recommend first for insomnia.', src: ['acpCbti', 'cbti'], l: 'Build a bedtime', to: '/understand', state: { guide: 'sleep' }, c: '#1d2b45', fg: '#e8ecf4' },
  { art: 'untangle', t: 'Untangle one problem, not all of them.', why: 'Problem solving is part of a WHO programme that worked in a trial in Peshawar.', src: ['pmPlus'], l: 'Start untangling', to: '/toolkit', state: { tool: 'untangle' }, c: '#d49a4a', fg: '#1d2320' },
  { art: 'message', t: 'Send one message to someone you like.', why: 'Connecting with people is the first of the NHS’s five steps to wellbeing.', src: ['nhs5steps'], l: 'Words to use', to: '/helplines', c: '#4e7565', fg: '#fdf8ee' },
  { art: 'worry', t: 'Give your worry a time slot.', why: 'Putting worries off until a set time reduced daily worry in trials.', src: ['worryPost'], l: 'Open the worry jar', to: '/toolkit', state: { tool: 'worry' }, c: '#2c3a47', fg: '#eef2f4' },
  { art: 'five', t: 'Notice five things you can see.', why: 'The NHS in Scotland teaches this 5-4-3-2-1 method for overwhelming moments.', src: ['grounding'], l: 'Ground yourself', to: '/toolkit', state: { tool: 'ground' }, c: '#1f3a33', fg: '#eae5d8' },
]

export function TodayThing() {
  const [k, setK] = useState(() => dayNumber() % THINGS.length)
  const [dir, setDir] = useState(1)
  const reduce = useReducedMotion()
  const x = THINGS[k]
  const next = () => { setDir((d) => -d); setK((v) => (v + 1) % THINGS.length); buzz('tick') }
  return (
    <section className="mx-auto max-w-[84rem] px-5 py-20 sm:py-24" aria-labelledby="today-h">
      <SplitText as="h2" inView className="block text-[2.4rem] sm:text-[3.4rem]" words={['One', 'small', 'thing', ['for', 'ital text-accent'], ['today', 'ital text-accent']]} />
      <span id="today-h" className="sr-only">One small thing for today</span>
      <div className="relative mt-8 [perspective:1400px]">
        {/* the cards still to come, waiting behind */}
        {[2, 1].map((n) => <div key={n} aria-hidden="true" className="absolute inset-x-0 top-0 h-full rounded-[2.25rem] transition-colors duration-700" style={{ background: THINGS[(k + n) % THINGS.length].c, transform: `translateY(${n * 11}px) scale(${1 - n * 0.025})`, opacity: 0.55 / n }} />)}
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.article key={k} initial={{ opacity: 0, y: reduce ? 0 : 26, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1, rotate: 0, x: 0 }} exit={{ opacity: 0, x: reduce ? 0 : dir * 160, rotate: reduce ? 0 : dir * 5 }} transition={{ duration: 0.65, ease: EXHALE }}
            className="relative grid min-h-[19rem] gap-8 overflow-hidden rounded-[2.25rem] p-7 sm:p-12 lg:grid-cols-[1.4fr_0.6fr] lg:items-end" style={{ background: x.c, color: x.fg, '--card': x.c } as React.CSSProperties}>
            <motion.span aria-hidden="true" className="absolute -top-32 -right-24 size-96 rounded-full border border-current opacity-15" initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ duration: 1.8, ease: EXHALE }} />
            <motion.span aria-hidden="true" className="absolute -top-16 -right-8 size-64 rounded-full border border-current opacity-20" initial={{ scale: 0.5 }} animate={{ scale: 1 }} transition={{ duration: 1.6, ease: EXHALE, delay: 0.08 }} />
            <div className="relative">
              <p className="serif max-w-[18ch] text-[2.1rem] leading-[1.05] sm:text-[3.4rem]">{x.t}</p>
              <p className="mt-4 max-w-[46ch] text-[1.05rem] opacity-90">{x.why} <SourceTag ids={x.src} tone="inherit" /></p>
            </div>
            <div className="relative flex flex-col gap-6 lg:items-end">
              <div className="order-first size-32 self-end sm:size-44 lg:size-52"><ThingArt id={x.art} /></div>
              <div className="flex flex-wrap gap-2 lg:justify-end">
              <Link to={x.to} state={x.state} className="btn no-underline" style={{ background: x.fg, color: x.c }}>{x.l}<ArrowRight size={16} className="rtl:rotate-180" /></Link>
              <button type="button" onClick={next} className="btn border border-current/40"><RefreshCw size={15} />Something else</button>
              </div>
            </div>
          </motion.article>
        </AnimatePresence>
      </div>
    </section>
  )
}
