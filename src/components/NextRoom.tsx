import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getSeen, nextPlace } from '../data/places'
import { WaterEdge } from './WaterEdge'
import { Reviewed } from './Reviewed'
import { morphFrom } from './RouteCurtain'
import { PlaceWindow } from '../sections/RoomScene'
import { ArrowCircle, GlowLight, Underline, glow } from './ArrowCircle'

/** Big band at the end of each room that leads on to a place they have not opened yet, or to the next one.
    On hover a soft light follows the pointer, the room's name is underlined, the arrow hands off to a fresh one inside a filling circle. */
export function NextRoom({ from }: { from: string }) {
  // chosen once, when the page opens, so it does not change while someone is reading
  const [n] = useState(() => nextPlace(from, [...getSeen(), from]))
  const fresh = !getSeen().includes(n.to)
  return (
    <>
    <Reviewed className="border-t border-line" />
    <Link to={n.to} onClick={(e) => morphFrom(e.currentTarget, n.bg)} data-cursor="enter" onPointerMove={glow}
      className="group relative block overflow-hidden no-underline" style={{ background: n.bg, color: n.fg }}>
      <WaterEdge top className="h-8 sm:h-12" />
      {/* a soft light that follows the pointer */}
      <GlowLight color={n.fg} />
      <span className="relative mx-auto flex max-w-[84rem] flex-wrap items-end gap-6 px-5 pt-10 pb-14 sm:pt-14 sm:pb-20">
        <span className="w-full sm:w-auto sm:flex-1">
          <span className="block font-mono text-[0.72rem] tracking-[0.16em] uppercase opacity-75">{fresh ? 'you haven’t been here yet' : 'next room'}</span>
          <span className="serif relative mt-3 inline-block text-[3rem] leading-none sm:text-[4.6rem]">
            {n.t}
            <Underline color={n.fg} />
          </span>
          <span className="mt-4 block max-w-[40ch] opacity-85">{n.s}</span>
        </span>
        <ArrowCircle fg={n.fg} bg={n.bg} className="sm:order-last" />
        {/* the window of the place it leads to: the same one waits at the top of that page */}
        <PlaceWindow to={n.to} bg={n.bg} fg={n.fg} className="-mb-14 ms-auto h-44 w-36 sm:-mb-20 sm:h-60 sm:w-48" />
      </span>
    </Link>
    </>
  )
}
