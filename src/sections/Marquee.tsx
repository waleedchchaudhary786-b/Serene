import { Ico } from '../components/Ico'
import { useRef } from 'react'
import { useRest } from '../utils/loop'

const LINES = ['you are allowed to rest', 'one breath at a time', 'asking for help is strength', 'feelings pass, like weather', 'slow is still moving', 'you don’t have to fix it all tonight', 'you matter here']

export function Marquee() {
  const ref = useRef<HTMLElement>(null)
  useRest(ref)
  const row = LINES.flatMap((l, i) => [
    <span key={`t${i}`} className="serif ital text-[2rem] sm:text-[3.2rem]">{l}</span>,
    <span key={`g${i}`} aria-hidden className="mx-8 text-glow text-2xl sm:mx-12"><Ico n={i % 2 ? 'lotus' : 'heart'} size="1em" /></span>,
  ])
  return (
    <section ref={ref} className="marquee edge-fade overflow-hidden border-y border-line py-6 sm:py-8" aria-label="Gentle reminders">
      <div className="marquee-track flex w-max items-center whitespace-nowrap">{row}<span aria-hidden className="contents">{row}</span></div>
    </section>
  )
}
