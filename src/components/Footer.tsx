import { useRef } from 'react'
import { InstallApp } from './InstallApp'
import { Link } from 'react-router-dom'
import { ShareSerene } from './ShareSerene'
import { useHelp } from './HelpContext'
import { motion, useScroll, useTransform } from 'motion/react'
import { NAV } from './nav'

/** The logo, large: a sun rising in its arch over still water, then the name in English and Urdu. */
function Lockup() {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] })
  const rise = useTransform(scrollYProgress, [0, 0.9], [6, 0])
  const draw = useTransform(scrollYProgress, [0, 0.7], [0.4, 1])
  const glow = useTransform(scrollYProgress, [0.3, 1], [0, 0.55])
  const words = useTransform(scrollYProgress, [0.2, 1], [30, 0])
  const fade = useTransform(scrollYProgress, [0.2, 0.9], [0, 1])
  return (
    <div ref={ref} className="mx-auto flex max-w-[84rem] flex-col items-center gap-6 px-5 pt-6 pb-14 sm:flex-row sm:justify-center sm:gap-10" aria-label="Serene">
      {/* the mark, large: as you reach the end of the page the arch draws in, the sun rises into it and settles on the water */}
      <svg viewBox="0 0 32 32" className="h-32 w-32 shrink-0 overflow-visible sm:h-44 sm:w-44" aria-hidden="true">
        <defs>
          <clipPath id="f-sky"><path d="M6.2 21 V13.2 a9.8 9.8 0 0 1 19.6 0 V21 Z" /></clipPath>
          <radialGradient id="fglow"><stop offset="0" stopColor="var(--disc-halo)" /><stop offset="1" stopColor="var(--disc-halo)" stopOpacity="0" /></radialGradient>
        </defs>
        <motion.circle cx="16" cy="17" r="13" fill="url(#fglow)" style={{ opacity: glow }} />
        <motion.path d="M6.2 21 V13.2 a9.8 9.8 0 0 1 19.6 0 V21" fill="none" stroke="var(--accent)" strokeWidth="1.3" strokeLinecap="round" style={{ pathLength: draw }} />
        <g clipPath="url(#f-sky)"><motion.circle cx="16" cy="18.6" r="5.6" fill="var(--disc)" style={{ y: rise }} /></g>
        <path d="M3.2 21h25.6" stroke="var(--accent)" strokeWidth="1.3" strokeLinecap="round" />
        <motion.g style={{ opacity: fade }}>
          <path d="M12.6 24.4h6.8" stroke="var(--disc)" strokeWidth="1.1" strokeLinecap="round" />
          <path d="M14.3 27.4h3.4" stroke="var(--disc)" strokeWidth="1" strokeLinecap="round" opacity=".65" />
          <path d="M7 24.4h3.2M21.8 24.4H25" stroke="var(--accent)" strokeWidth=".9" strokeLinecap="round" opacity=".5" />
          <path d="M9.8 27.4h2M20.2 27.4h2" stroke="var(--accent)" strokeWidth=".8" strokeLinecap="round" opacity=".35" />
        </motion.g>
      </svg>
      <motion.div style={{ y: words, opacity: fade }} className="flex flex-col items-center sm:items-start">
        <span className="serif text-[clamp(4rem,13vw,9.5rem)] leading-[0.9] text-ink" style={{ fontVariationSettings: "'SOFT' 100, 'opsz' 144", fontWeight: 400 }}>Seren<span className="ital">e</span></span>
        <span lang="ur" dir="rtl" className="font-urdu mt-3 text-[clamp(1.6rem,4vw,2.6rem)] leading-[1.9] text-muted">پُرسکون</span>
      </motion.div>
    </div>
  )
}

export function Footer() {
  const { reset, space } = useHelp()
  // "tonight" only after dark, "today" in the day
  const h = new Date().getHours(), night = h >= 18 || h < 5
  return (
    <footer className="zone relative mt-auto overflow-hidden">
      <div className="mx-auto grid max-w-[84rem] gap-10 px-5 pt-16 pb-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="space-y-4">
          <p className="serif text-[2rem] leading-tight">{night ? 'Be gentle with yourself' : 'Go gently with yourself'} <span className="ital text-accent">{night ? 'tonight.' : 'today.'}</span></p>
          <p className="max-w-[40ch] text-[0.95rem] text-muted">Serene offers information and self-help tools. It is not a medical or emergency service. If you are in danger, call 1122.</p>
          <div className="flex flex-wrap gap-2">
            <Link to="/companion" className="btn btn-accent no-underline">Talk to the companion →</Link>
            <button type="button" onClick={reset} className="btn btn-ghost">◌ One-minute reset</button>
            <ShareSerene />
          </div>
        </div>
        {/* on phones the two link lists sit side by side, so the footer is half as long */}
        <div className="grid grid-cols-2 gap-x-5 gap-y-8 md:contents">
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
            <li><Link className="tap inline-flex items-center text-ink no-underline hover:text-accent" to="/family">Talking with family</Link></li>
            <li><Link className="tap inline-flex items-center text-ink no-underline hover:text-accent" to="/check">Mood and worry check</Link></li>
            <li><Link className="tap inline-flex items-center text-ink no-underline hover:text-accent" to="/companion">Support companion</Link></li>
            <li><Link className="tap inline-flex items-center text-ink no-underline hover:text-accent" to="/evidence">Our sources</Link></li>
            <li><Link className="tap inline-flex items-center text-ink no-underline hover:text-accent" to="/about">About & safety policy</Link></li>
            <li><Link className="tap inline-flex items-center text-ink no-underline hover:text-accent" to="/privacy">Privacy policy</Link></li>
            <li><Link to="/progress" className="tap inline-flex items-center text-ink no-underline hover:text-accent">Your progress</Link></li>
            <li><Link to="/mirror" className="tap inline-flex items-center text-ink no-underline hover:text-accent">Your mirror</Link></li>
            <li><Link to="/programs" className="tap inline-flex items-center text-ink no-underline hover:text-accent">Programs</Link></li>
            <li><button type="button" onClick={space} className="tap inline-flex items-center text-left text-ink hover:text-accent">Your space · settings</button></li>
            <InstallApp look="link" />
          </ul>
        </nav>
        </div>
      </div>
      <div className="border-t border-line"><Lockup /></div>
      <div className="border-t border-line">
        <p className="mx-auto flex max-w-[84rem] flex-wrap justify-between gap-2 px-5 py-4 font-mono text-[0.7rem] text-muted">
          <span>Serene · for anyone, anywhere in Pakistan</span>
          <span className="flex flex-wrap gap-x-4 gap-y-1"><span>not a substitute for professional care</span><Link to="/staff" className="text-muted underline-offset-2 hover:text-accent hover:underline">Staff sign in</Link></span>
        </p>
      </div>
    </footer>
  )
}
