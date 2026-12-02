import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { useHelp } from './HelpContext'
import { motion, useScroll, useTransform } from 'motion/react'
import { NAV } from './nav'

/** The logo, large: a sun rising over three horizon lines, then the name in English and Urdu. */
function Lockup() {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] })
  const rise = useTransform(scrollYProgress, [0, 1], [46, 0])
  const glow = useTransform(scrollYProgress, [0.3, 1], [0, 0.55])
  const words = useTransform(scrollYProgress, [0.2, 1], [30, 0])
  const fade = useTransform(scrollYProgress, [0.2, 0.9], [0, 1])
  return (
    <div ref={ref} className="mx-auto flex max-w-[84rem] flex-col items-center gap-6 px-5 pt-6 pb-14 sm:flex-row sm:justify-center sm:gap-10" aria-label="Serene">
      <svg viewBox="0 0 160 120" className="h-28 w-36 shrink-0 overflow-visible sm:h-40 sm:w-52" aria-hidden="true">
        <defs>
          <clipPath id="above"><rect x="0" y="-60" width="160" height="136" /></clipPath>
          <radialGradient id="fglow"><stop offset="0" stopColor="var(--disc-halo)" /><stop offset="1" stopColor="var(--disc-halo)" stopOpacity="0" /></radialGradient>
        </defs>
        <motion.circle cx="80" cy="58" r="62" fill="url(#fglow)" style={{ opacity: glow }} />
        <g clipPath="url(#above)"><motion.circle cx="80" cy="58" r="30" fill="var(--disc)" style={{ y: rise }} /></g>
        <path d="M14 76 H146" stroke="var(--accent)" strokeWidth="5" strokeLinecap="round" />
        <path d="M38 94 H122" stroke="var(--accent)" strokeWidth="4" strokeLinecap="round" opacity=".6" />
        <path d="M60 110 H100" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" opacity=".35" />
      </svg>
      <motion.div style={{ y: words, opacity: fade }} className="flex flex-col items-center sm:items-start">
        <span className="serif text-[clamp(4rem,13vw,9.5rem)] leading-[0.9] text-ink" style={{ fontVariationSettings: "'SOFT' 100, 'opsz' 144", fontWeight: 400 }}>Serene</span>
        <span lang="ur" dir="rtl" className="font-urdu mt-3 text-[clamp(1.6rem,4vw,2.6rem)] leading-[1.9] text-muted">پُرسکون</span>
      </motion.div>
    </div>
  )
}

export function Footer() {
  const { reset, space } = useHelp()
  return (
    <footer className="zone relative mt-auto overflow-hidden">
      <div className="mx-auto grid max-w-[84rem] gap-10 px-5 pt-16 pb-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="space-y-4">
          <p className="serif text-[2rem] leading-tight">Be gentle with yourself <span className="ital text-accent">tonight.</span></p>
          <p className="max-w-[40ch] text-[0.95rem] text-muted">Serene offers information and self-help tools. It is not a medical or emergency service. If you are in danger, call 1122.</p>
          <div className="flex flex-wrap gap-2">
            <Link to="/companion" className="btn btn-accent no-underline">Talk to the companion →</Link>
            <button type="button" onClick={reset} className="btn btn-ghost">◌ One-minute reset</button>
          </div>
        </div>
        <nav aria-label="Sections">
          <p className="label mb-3">§ read & regulate</p>
          <ul>{NAV.map((n) => <li key={n.to}><Link className="tap inline-flex items-center text-ink no-underline transition-colors hover:text-accent" to={n.to}>{n.label}</Link></li>)}</ul>
        </nav>
        <nav aria-label="Site information">
          <p className="label mb-3">§ help & site</p>
          <ul>
            <li><Link className="tap inline-flex items-center font-semibold text-exit-ink no-underline hover:underline" to="/helplines">Crisis helplines</Link></li>
            <li><Link className="tap inline-flex items-center font-semibold text-alert no-underline hover:underline" to="/safe">I’m not safe right now</Link></li>
            <li><Link className="tap inline-flex items-center text-ink no-underline hover:text-accent" to="/someone">Worried about someone</Link></li>
            <li><Link className="tap inline-flex items-center text-ink no-underline hover:text-accent" to="/companion">Support companion</Link></li>
            <li><Link className="tap inline-flex items-center text-ink no-underline hover:text-accent" to="/evidence">Our sources</Link></li>
            <li><Link className="tap inline-flex items-center text-ink no-underline hover:text-accent" to="/about">About & safety policy</Link></li>
            <li><Link className="tap inline-flex items-center text-ink no-underline hover:text-accent" to="/privacy">Privacy policy</Link></li>
            <li><button type="button" onClick={space} className="tap inline-flex items-center text-ink hover:text-accent">Your space · settings</button></li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-line"><Lockup /></div>
      <div className="border-t border-line">
        <p className="mx-auto flex max-w-[84rem] flex-wrap justify-between gap-2 px-5 py-4 font-mono text-[0.7rem] text-muted">
          <span>Serene · for anyone, anywhere in Pakistan</span><span>not a substitute for professional care</span>
        </p>
      </div>
    </footer>
  )
}
