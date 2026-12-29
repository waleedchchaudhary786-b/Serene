import { Ico } from './Ico'
import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { ChevronDown } from 'lucide-react'
import { buzz } from '../native'
import { WaterEdge } from './WaterEdge'
import { InstallApp } from './InstallApp'
import { Link, useLocation } from 'react-router-dom'
import { ShareSerene } from './ShareSerene'
import { useHelp } from './HelpContext'
import { motion, useTransform } from 'motion/react'
import { useScroll } from '../utils/scroll'
import { NAV } from './nav'
import { Reveal } from '../utils/motion'
import { LanternTrail } from './LanternTrail'
import { HelpBand } from '../sections/HelpBand'
import { Skyline } from '../sections/Skyline'

const COLS: [string, string, [string, string, string?][]][] = [
  ['Read & regulate', 'Sections', [...NAV.map((n): [string, string] => [n.to, n.label]), ['/topics', 'Deeper guides']]],
  ['Get help', 'Get help', [
    ['/helplines', 'Crisis helplines', 'font-semibold text-exit-ink'], ['/safe', 'I’m not safe right now', 'font-semibold text-alert'],
    ['/someone', 'Worried about someone'], ['/family', 'Talking with family'], ['/care', 'Your first visit'], ['/check', 'Mood and worry check'], ['/companion', 'Support companion'],
  ]],
  ['Your corner', 'Your corner', [['/progress', 'Your progress'], ['/mirror', 'Your mirror'], ['/sitting', 'One sitting'], ['/programs', 'Programs']]],
  ['About Serene', 'Site information', [['/evidence', 'Our sources'], ['/about', 'About & safety policy'], ['/privacy', 'Privacy policy']]],
]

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
    <div ref={ref} className="mx-auto flex max-w-[84rem] flex-col items-center gap-4 px-5 pt-6 pb-10 sm:flex-row sm:justify-center sm:gap-8 sm:pt-4 sm:pb-8" aria-label="Serene">
      {/* the mark, large: as you reach the end of the page the arch draws in, the sun rises into it and settles on the water */}
      <svg viewBox="0 0 32 32" className="h-28 w-28 shrink-0 overflow-visible sm:h-32 sm:w-32" aria-hidden="true">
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
        <span className="serif text-[clamp(3.6rem,10vw,7rem)] leading-[0.9] text-ink" style={{ fontVariationSettings: "'SOFT' 100, 'opsz' 144", fontWeight: 400 }}>Seren<span className="ital">e</span></span>
        <span lang="ur" dir="rtl" className="font-urdu mt-3 text-[clamp(1.6rem,4vw,2.6rem)] leading-[1.9] text-muted">پُرسکون</span>
      </motion.div>
    </div>
  )
}

/** Opens and closes one footer list without ever laying the page out twice. The page takes its final shape at once, and
    the graphics chip then slides everything below from where it was to where it now is. The list sits in a window whose
    edge travels with them (the window moves one way, the list inside it the other), so it is uncovered, never squeezed. */
function slide(nav: HTMLElement, open: boolean, commit: () => void) {
  const footer = nav.closest('footer')!, fold = nav.querySelector<HTMLElement>('.foot-fold')!, list = fold.firstElementChild as HTMLElement
  const H = fold.offsetHeight
  // tapped again half way: carry on from where it is
  const shown = fold.getAnimations().length ? Math.max(0, H + new DOMMatrixReadOnly(getComputedStyle(fold).transform).m42) : open ? 0 : H
  footer.querySelectorAll<HTMLElement>('[data-slide]').forEach((e) => e.getAnimations().forEach((a) => a.cancel()))
  const before = nav.getBoundingClientRect().top
  commit()
  const jump = nav.getBoundingClientRect().top - before // near the end of the page, closing makes the page shorter than the scroll
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !nav.animate) return
  const all = [...footer.querySelectorAll<HTMLElement>('.foot-col')]
  const o: KeyframeAnimationOptions = { duration: Math.min(620, 340 + H * 0.7), easing: 'cubic-bezier(.32,.72,.16,1)' }
  const move = (e: HTMLElement, a: number, b: number) => e.animate([{ transform: `translateY(${a}px)` }, { transform: `translateY(${b}px)` }], o)
  const start = open ? shown - H : shown
  all.slice(all.indexOf(nav) + 1).forEach((e) => move(e, start, 0))
  move(footer.querySelector<HTMLElement>('.foot-low')!, start - jump, 0)
  if (Math.abs(jump) > 1) move(footer.querySelector<HTMLElement>('.foot-top')!, -jump, 0)
  if (!open) nav.dataset.closing = ''; else delete nav.dataset.closing
  const w = move(fold, shown - H, open ? 0 : -H); move(list, H - shown, open ? 0 : H)
  w.onfinish = () => { delete nav.dataset.closing }
  if (open) [...list.children].forEach((li, i) => li.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'translateY(0px)' }],
    { duration: 460, delay: 70 + i * 26, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }))
}

/** One list of links. On phones only its name shows until it is tapped, because the lanterns above already lead everywhere;
    "Get help" is always open. On wider screens every list is open. */
function FootCol({ title, name, children }: { title: string; name: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(name === 'Get help')
  const nav = useRef<HTMLElement>(null)
  const toggle = () => { buzz('snap'); slide(nav.current!, !open, () => flushSync(() => setOpen(!open))) }
  return (
    <nav ref={nav} aria-label={name} className="foot-col" data-slide data-open={open || undefined}>
      <button type="button" onClick={toggle} aria-expanded={open} className="foot-head sm:hidden"><span className="serif">{title}</span><span className="foot-ring"><ChevronDown size={18} aria-hidden="true" /></span></button>
      <p className="label mb-3 hidden sm:block">{title}</p>
      <div className="foot-fold" data-slide><ul data-slide>{children}</ul></div>
    </nav>
  )
}

export function Footer() {
  const { pathname } = useLocation() // the home page has the old city further up, under the garden
  const { reset, space } = useHelp()
  // "tonight" only after dark, "today" in the day
  const h = new Date().getHours(), night = h >= 18 || h < 5
  return (
    <footer className="zone relative mt-auto overflow-hidden">
      <LanternTrail />
      {pathname === '/' && <HelpBand />}
      <div data-slide className="foot-top mx-auto grid max-w-[84rem] gap-x-10 gap-y-12 px-5 pt-16 pb-12 lg:grid-cols-[1.25fr_2fr] lg:pt-20">
        <Reveal className="space-y-4">
          <p className="serif text-[2rem] leading-tight">{night ? 'Be gentle with yourself' : 'Go gently with yourself'} <span className="ital text-accent">{night ? 'tonight.' : 'today.'}</span></p>
          <p className="max-w-[40ch] text-[0.95rem] text-muted">Serene offers information and self-help tools. It is not a medical or emergency service. If you are in danger, call 1122.</p>
          <div className="flex flex-wrap gap-2">
            <Link to="/companion" className="btn btn-accent no-underline">Talk to the companion →</Link>
            <button type="button" onClick={reset} className="btn btn-ghost"><Ico n="timer" size={17} />One-minute reset</button>
            <ShareSerene />
            <InstallApp look="button" />
          </div>
        </Reveal>
        {/* four short lists instead of one long one: two across on phones, four on wide screens */}
        <Reveal stagger={0.08} className="foot-cols grid grid-cols-1 gap-x-5 sm:grid-cols-4 sm:gap-y-9">
          {COLS.map(([title, name, links]) => (
            <FootCol key={title} title={title} name={name}>
                {links.map(([to, t, tone]) => <li key={to}><Link to={to} className={`foot-link tap inline-flex items-center no-underline ${tone ?? 'text-ink hover:text-accent'}`}><span>{t}</span></Link></li>)}
                {name === 'Your corner' && <>
                  <li><button type="button" onClick={space} className="foot-link tap inline-flex items-center text-start text-ink hover:text-accent"><span>Your space · settings</span></button></li>
                </>}
            </FootCol>
          ))}
        </Reveal>
      </div>
      <div data-slide className="foot-low">
      <div className="relative border-t border-line"><Lockup /><Skyline /></div>
      {/* the water the sun rises over */}
      <WaterEdge color="color-mix(in oklab, var(--accent) 16%, var(--zone))" className="-mt-4 h-12 sm:h-16" />
      <div className="bg-[color-mix(in_oklab,var(--accent)_16%,var(--zone))]">
        <p className="mx-auto flex max-w-[84rem] flex-wrap justify-between gap-2 px-5 pt-4 pb-14 lg:pb-4 font-mono text-[0.7rem] text-muted">
          <span>Serene · for anyone, anywhere in Pakistan</span>
          <span className="flex flex-wrap gap-x-4 gap-y-1"><span>not a substitute for professional care</span><Link to="/staff" className="-my-3 inline-flex min-h-[44px] items-center text-muted underline-offset-2 hover:text-accent hover:underline">Staff sign in</Link></span>
        </p>
      </div>
      </div>
    </footer>
  )
}
