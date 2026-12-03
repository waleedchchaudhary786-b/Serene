import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { EXHALE } from '../utils/motion'
import { Reviewed } from './Reviewed'
import { morphFrom } from './RouteCurtain'
import { BuddyFace } from './chat/Face'
import { useBuddyName } from '../services/buddyName'

const ORDER = [
  { to: '/understand', t: 'Understand', bg: '#2f5d50', fg: '#f3ecdf', s: 'Plain guides to heavy thoughts, anxiety and sleep.' },
  { to: '/loop', t: 'The Loop', bg: '#b04a2e', fg: '#fff6ec', s: 'See how stress, worry and bad nights feed each other.' },
  { to: '/toolkit', t: 'Calm Toolkit', bg: '#e9b48c', fg: '#1d2320', s: 'Breathing, grounding, sounds and more.' },
  { to: '/lifestyle', t: 'Daily Shifts', bg: '#c9d3c6', fg: '#1d2320', s: 'Small habits for however much energy you have.' },
  { to: '/community', t: 'Community', bg: '#1f3a33', fg: '#eae5d8', s: 'Lanterns from people who get it.' },
  { to: '/companion', t: 'Companion', bg: '#d49a4a', fg: '#1d2320', s: 'A quiet place to say what is on your mind.' },
]

/** Big band at the end of each room that leads on to the next one.
    On hover a soft light follows the pointer, the room's name is underlined, the arrow hands off to a fresh one inside a filling circle,
    and Kiran (or Mahtab at night), wearing the next room's colour, winks and invites you on. */
export function NextRoom({ from }: { from: string }) {
  const i = ORDER.findIndex((o) => o.to === from)
  const n = ORDER[(i + 1) % ORDER.length]
  const [hover, setHover] = useState(false)
  const who = useBuddyName()
  const glow = (e: React.PointerEvent<HTMLAnchorElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`); e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
  }
  return (
    <>
    <Reviewed className="border-t border-line" />
    <Link to={n.to} onClick={(e) => morphFrom(e.currentTarget, n.bg)} data-cursor="enter" onPointerMove={glow}
      onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)} onFocus={() => setHover(true)} onBlur={() => setHover(false)}
      className="group relative block overflow-hidden no-underline" style={{ background: n.bg, color: n.fg }}>
      {/* a soft light that follows the pointer */}
      <span className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100"
        style={{ background: `radial-gradient(28rem circle at var(--mx, 70%) var(--my, 50%), color-mix(in oklab, ${n.fg} 16%, transparent), transparent 70%)` }} />
      <span className="relative mx-auto flex max-w-[84rem] flex-wrap items-end justify-between gap-6 px-5 py-14 sm:py-20">
        <span>
          <span className="block font-mono text-[0.72rem] tracking-[0.16em] uppercase opacity-75">next room</span>
          <span className="serif relative mt-3 inline-block text-[3rem] leading-none sm:text-[5rem]">
            {n.t}
            <span className="absolute -bottom-2 left-0 h-[2px] w-full origin-left scale-x-0 transition-transform duration-700 ease-[var(--ease-exhale)] group-hover:scale-x-100" style={{ background: n.fg }} />
          </span>
          <span className="mt-4 block max-w-[40ch] opacity-85">{n.s}</span>
        </span>
        <span className="flex items-end gap-4 sm:gap-6">
          {/* the companion, in the next room's colour, inviting you on */}
          <span className="relative hidden sm:block">
            <motion.span className="hand absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap text-[1.35rem]"
              initial={false} animate={{ opacity: hover ? 1 : 0, y: hover ? 0 : 6, rotate: -4 }} transition={{ duration: 0.4, ease: EXHALE }}>this way</motion.span>
            <span title={who.name}><BuddyFace size={84} page={n.to} hover={hover} still /></span>
          </span>
          <span className="relative grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-full border" style={{ borderColor: n.fg }}>
            <span className="absolute inset-0 scale-0 rounded-full transition-transform duration-500 ease-[var(--ease-exhale)] group-hover:scale-100" style={{ background: n.fg }} />
            <Arrow className="absolute transition-all duration-500 ease-[var(--ease-exhale)] group-hover:translate-x-12 group-hover:opacity-0" color={n.fg} />
            <Arrow className="absolute -translate-x-12 opacity-0 transition-all delay-100 duration-500 ease-[var(--ease-exhale)] group-hover:translate-x-0 group-hover:opacity-100" color={n.bg} />
          </span>
        </span>
      </span>
    </Link>
    </>
  )
}

function Arrow({ className, color }: { className: string; color: string }) {
  return (
    <svg viewBox="0 0 24 24" width="30" height="30" className={className} aria-hidden="true">
      <path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
