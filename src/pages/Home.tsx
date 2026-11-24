import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import { MessageCircleHeart, Phone } from 'lucide-react'
import { Horizon } from '../components/Horizon'
import { Glyph } from '../components/Glyph'
import { useHelp } from '../components/HelpContext'
import { HELPLINES } from '../data/helplines'
import { NAV } from '../components/nav'
import { Reveal, EXHALE } from '../utils/motion'

const BLURBS: Record<string, string> = {
  '/understand': 'Plain-language guides to anxiety, sleep loss and heavy thoughts.',
  '/loop': 'How worry, bad nights and stress feed each other, and where to break in.',
  '/toolkit': 'Breathing, grounding and a place to put racing thoughts down.',
  '/lifestyle': 'Small habits sorted by how much energy you have today.',
  '/community': 'Small wins and a weekly check-in, written by people like you.',
}

export default function Home() {
  const { open } = useHelp()
  const reduce = useReducedMotion()
  const quick = HELPLINES.filter((h) => ['pk-1122', 'pk-rozan', 'pk-taskeen'].includes(h.id))
  const rise = (d: number) => ({
    initial: { opacity: 0, y: reduce ? 0 : 16 }, animate: { opacity: 1, y: 0 },
    transition: { duration: 0.9, ease: EXHALE, delay: d },
  })

  return (
    <>
      {/* Hero: the one gentle entrance */}
      <section className="mx-auto grid max-w-[84rem] items-center gap-10 px-5 pt-8 pb-14 sm:pt-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16 lg:pb-20">
        <div>
          <motion.p {...rise(0.05)} className="label flex items-center gap-2">
            <Glyph name="pause" tone="glow" /> a quieter place to land
          </motion.p>
          <motion.h1 {...rise(0.15)} className="mt-4 max-w-[13ch] text-[2.9rem] sm:text-[4.4rem] lg:text-[5.2rem]">
            You don’t have to carry this <em className="text-accent" style={{ fontVariationSettings: "'SOFT' 100, 'WONK' 1" }}>alone.</em>
          </motion.h1>
          <motion.p {...rise(0.3)} className="mt-5 max-w-[46ch] text-[1.15rem] text-muted">
            Sukoon helps you make sense of anxiety, sleepless nights and heavy thoughts, with calm tools you can use right now
            and real people one tap away.
          </motion.p>
          <motion.div {...rise(0.42)} className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to="/companion" className="btn btn-accent h-[3.25rem] px-6 no-underline">
              <MessageCircleHeart size={18} aria-hidden="true" />Talk to the support companion
            </Link>
            <button type="button" onClick={open} className="btn btn-ghost h-[3.25rem] px-6">
              <Phone size={17} aria-hidden="true" />Find crisis helplines
            </button>
          </motion.div>
        </div>
        <motion.div initial={{ opacity: 0, scale: reduce ? 1 : 0.985 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.2, ease: EXHALE, delay: 0.2 }}
          className="mx-auto w-full max-w-[17rem] sm:max-w-[22rem] lg:max-w-[26rem]">
          <Horizon className="aspect-[4/5] w-full" />
          <figcaption className="label mt-3 text-center !normal-case !tracking-[0.06em]">◌ the light changes. so do hard nights.</figcaption>
        </motion.div>
      </section>

      {/* Crisis strip: a directory zone, so it sits on sand */}
      <section className="zone" aria-labelledby="tonight">
        <div className="mx-auto grid max-w-[84rem] gap-6 px-5 py-10 lg:grid-cols-[0.9fr_1.6fr] lg:items-center">
          <div>
            <p className="label">§ Directory</p>
            <h2 id="tonight" className="mt-2 text-[1.9rem] sm:text-[2.2rem]">If today is heavy</h2>
            <p className="mt-2 text-muted">Free, confidential, no account needed. Tap to call.</p>
          </div>
          <ul className="grid gap-2 sm:grid-cols-3">
            {quick.map((h) => (
              <li key={h.id}>
                <a href={`tel:${h.tel}`} className="card flex h-full flex-col gap-1 p-4 no-underline transition-colors duration-300 hover:border-accent">
                  <span className="font-mono text-[1.15rem] text-ink">{h.phone}</span>
                  <span className="text-[0.95rem] font-semibold text-ink">{h.name}</span>
                  <span className="text-[0.82rem] text-muted">{h.hours}</span>
                </a>
              </li>
            ))}
          </ul>
          <Link to="/helplines" className="font-semibold text-exit-ink no-underline hover:underline lg:col-start-2">
            All helplines, including outside Pakistan →
          </Link>
        </div>
      </section>

      {/* Contents: editorial index, not a card grid */}
      <section className="mx-auto max-w-[84rem] px-5 py-14 sm:py-20" aria-labelledby="inside">
        <Reveal><p className="label">✦ Inside Sukoon</p>
          <h2 id="inside" className="mt-2 text-[2rem] sm:text-[2.6rem]">Start wherever you are.</h2></Reveal>
        <Reveal stagger={0.07} className="mt-8 border-t border-line">
          {NAV.map((n, i) => (
            <Link key={n.to} to={n.to} className="group grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-x-4 gap-y-1 border-b border-line py-5 no-underline sm:grid-cols-[3.5rem_16rem_1fr_auto]">
              <span className="font-mono text-[0.75rem] text-muted">0{i + 1}</span>
              <span className="serif text-[1.6rem] text-ink transition-colors duration-300 group-hover:text-accent sm:text-[1.9rem]">{n.label}</span>
              <span className="col-start-2 text-muted sm:col-start-3">{BLURBS[n.to]}</span>
              <span className="col-start-3 row-start-1 text-accent transition-transform duration-500 ease-[var(--ease-exhale)] group-hover:translate-x-1 sm:col-start-4">→</span>
            </Link>
          ))}
        </Reveal>
      </section>
    </>
  )
}
