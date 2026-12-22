import { Link } from 'react-router-dom'
import { WaterEdge } from './WaterEdge'
import { Reviewed } from './Reviewed'
import { morphFrom } from './RouteCurtain'
import { ArrowCircle, GlowLight, Underline, glow } from './ArrowCircle'

const ORDER = [
  { to: '/understand', t: 'Understand', bg: '#2f5d50', fg: '#f3ecdf', s: 'Plain guides to heavy thoughts, low mood, anxiety and sleep.' },
  { to: '/loop', t: 'The Loop', bg: '#b04a2e', fg: '#fff6ec', s: 'See how stress, worry and bad nights feed each other.' },
  { to: '/toolkit', t: 'Calm Toolkit', bg: '#e9b48c', fg: '#1d2320', s: 'Breathing, grounding, sounds and more.' },
  { to: '/lifestyle', t: 'Daily Shifts', bg: '#c9d3c6', fg: '#1d2320', s: 'Small habits for however much energy you have.' },
  { to: '/community', t: 'Community', bg: '#1f3a33', fg: '#eae5d8', s: 'Lanterns from people who get it.' },
  { to: '/companion', t: 'Companion', bg: '#d49a4a', fg: '#1d2320', s: 'A quiet place to say what is on your mind.' },
]

/** Big band at the end of each room that leads on to the next one.
    On hover a soft light follows the pointer, the room's name is underlined, the arrow hands off to a fresh one inside a filling circle. */
export function NextRoom({ from }: { from: string }) {
  const i = ORDER.findIndex((o) => o.to === from)
  const n = ORDER[(i + 1) % ORDER.length]
  return (
    <>
    <Reviewed className="border-t border-line" />
    <Link to={n.to} onClick={(e) => morphFrom(e.currentTarget, n.bg)} data-cursor="enter" onPointerMove={glow}
      className="group relative block overflow-hidden no-underline" style={{ background: n.bg, color: n.fg }}>
      <WaterEdge top className="h-8 sm:h-12" />
      {/* a soft light that follows the pointer */}
      <GlowLight color={n.fg} />
      <span className="relative mx-auto flex max-w-[84rem] flex-wrap items-end justify-between gap-6 px-5 pt-10 pb-14 sm:pt-14 sm:pb-20">
        <span>
          <span className="block font-mono text-[0.72rem] tracking-[0.16em] uppercase opacity-75">next room</span>
          <span className="serif relative mt-3 inline-block text-[3rem] leading-none sm:text-[5rem]">
            {n.t}
            <Underline color={n.fg} />
          </span>
          <span className="mt-4 block max-w-[40ch] opacity-85">{n.s}</span>
        </span>
        <ArrowCircle fg={n.fg} bg={n.bg} />
      </span>
    </Link>
    </>
  )
}
