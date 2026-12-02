import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { EXHALE } from '../utils/motion'
import { Reviewed } from './Reviewed'
import { morphFrom } from './RouteCurtain'

const ORDER = [
  { to: '/understand', t: 'Understand', bg: '#2f5d50', fg: '#f3ecdf', s: 'Plain guides to heavy thoughts, anxiety and sleep.' },
  { to: '/loop', t: 'The Loop', bg: '#b04a2e', fg: '#fff6ec', s: 'See how stress, worry and bad nights feed each other.' },
  { to: '/toolkit', t: 'Calm Toolkit', bg: '#e9b48c', fg: '#1d2320', s: 'Breathing, grounding, sounds and more.' },
  { to: '/lifestyle', t: 'Daily Shifts', bg: '#c9d3c6', fg: '#1d2320', s: 'Small habits for however much energy you have.' },
  { to: '/community', t: 'Community', bg: '#1f3a33', fg: '#eae5d8', s: 'Lanterns from people who get it.' },
  { to: '/companion', t: 'Companion', bg: '#d49a4a', fg: '#1d2320', s: 'A quiet place to say what is on your mind.' },
]

/** Big band at the end of each room that leads on to the next one. */
export function NextRoom({ from }: { from: string }) {
  const i = ORDER.findIndex((o) => o.to === from)
  const n = ORDER[(i + 1) % ORDER.length]
  return (
    <>
    <Reviewed className="border-t border-line" />
    <Link to={n.to} onClick={(e) => morphFrom(e.currentTarget, n.bg)} className="group relative block overflow-hidden no-underline" style={{ background: n.bg, color: n.fg }}>
      <motion.span className="absolute inset-0 origin-left bg-black/10" initial={{ scaleX: 0 }} whileHover={{ scaleX: 1 }} transition={{ duration: 0.9, ease: EXHALE }} />
      <span className="relative mx-auto flex max-w-[84rem] flex-wrap items-end justify-between gap-6 px-5 py-14 sm:py-20">
        <span>
          <span className="block font-mono text-[0.72rem] tracking-[0.16em] uppercase opacity-75">next room</span>
          <span className="serif mt-3 block text-[3rem] leading-none sm:text-[5rem]">{n.t}</span>
          <span className="mt-3 block max-w-[40ch] opacity-85">{n.s}</span>
        </span>
        <span className="grid h-20 w-20 place-items-center rounded-full border text-3xl transition-transform duration-700 ease-[var(--ease-exhale)] group-hover:translate-x-2 group-hover:-rotate-45" style={{ borderColor: n.fg }}>→</span>
      </span>
    </Link>
    </>
  )
}
