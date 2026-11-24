import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useScroll, useTransform } from 'motion/react'
import { QuickExitButton } from './QuickExit'
import { NAV } from './nav'

export function Footer() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] })
  const sun = useTransform(scrollYProgress, [0, 1], ['70%', '8%'])
  const word = useTransform(scrollYProgress, [0, 1], ['30%', '0%'])
  return (
    <footer ref={ref} className="zone relative mt-auto overflow-hidden">
      <div className="mx-auto grid max-w-[84rem] gap-10 px-5 pt-16 pb-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="space-y-5">
          <p className="serif text-[2rem] leading-tight">Be gentle with yourself <span className="ital text-accent">tonight.</span></p>
          <p className="max-w-[40ch] text-[0.95rem] text-muted">Sukoon offers information and self-help tools. It is not a medical or emergency service.</p>
          <QuickExitButton />
        </div>
        <nav aria-label="Sections">
          <p className="label mb-3">§ read & regulate</p>
          <ul>{NAV.map((n) => <li key={n.to}><Link className="tap inline-flex items-center text-ink no-underline transition-colors hover:text-accent" to={n.to}>{n.label}</Link></li>)}</ul>
        </nav>
        <nav aria-label="Site information">
          <p className="label mb-3">§ help & site</p>
          <ul>
            <li><Link className="tap inline-flex items-center font-semibold text-exit-ink no-underline hover:underline" to="/helplines">Crisis helplines</Link></li>
            <li><Link className="tap inline-flex items-center text-ink no-underline hover:text-accent" to="/companion">Support companion</Link></li>
            <li><Link className="tap inline-flex items-center text-ink no-underline hover:text-accent" to="/about">About & safety policy</Link></li>
          </ul>
        </nav>
      </div>
      <div className="relative h-[clamp(8rem,26vw,22rem)]" aria-hidden="true">
        <motion.div style={{ top: sun }} className="absolute left-1/2 h-[clamp(6rem,18vw,15rem)] w-[clamp(6rem,18vw,15rem)] -translate-x-1/2 rounded-full bg-[var(--disc)] shadow-[0_0_120px_40px_var(--disc-halo)] opacity-80" />
        <motion.p style={{ y: word }} className="serif absolute inset-x-0 bottom-[-0.18em] text-center text-[25vw] leading-none text-ink/90">Sukoon</motion.p>
      </div>
      <div className="relative border-t border-line bg-zone">
        <p className="mx-auto flex max-w-[84rem] flex-wrap justify-between gap-2 px-5 py-4 font-mono text-[0.7rem] text-muted">
          <span>Sukoon · <span lang="ur">سکون</span> · made with care in Lahore</span><span>press Esc twice to leave quickly</span>
        </p>
      </div>
    </footer>
  )
}
