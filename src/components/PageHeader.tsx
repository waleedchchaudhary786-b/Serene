import type { ReactNode } from 'react'
import { Reveal } from '../utils/motion'

/** Every page: an h1 and a one-line purpose descriptor directly beneath it. */
export function PageHeader({ index, label, title, purpose, children }: {
  index?: string; label: string; title: ReactNode; purpose: string; children?: ReactNode
}) {
  return (
    <Reveal className="mx-auto max-w-[84rem] px-5 pt-10 pb-8 sm:pt-16">
      <p className="label">{index && <span className="text-glow-ink">{index} · </span>}{label}</p>
      <h1 className="mt-3 max-w-[18ch] text-[2.6rem] sm:text-[3.6rem] lg:text-[4.2rem]">{title}</h1>
      <p className="mt-4 max-w-[60ch] text-[1.1rem] text-muted">{purpose}</p>
      {children}
    </Reveal>
  )
}
