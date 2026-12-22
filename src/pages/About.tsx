import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import { BookOpen, PhoneCall, ShieldCheck, Users, Ban, HeartPulse, Stethoscope, Siren } from 'lucide-react'
import { PageHeader } from '../components/PageHeader'
import { Reveal, EXHALE } from '../utils/motion'
import { SOURCES } from '../data/sources'
import { HELPLINES } from '../data/helplines'
import { WhySerene } from '../sections/WhySerene'
import { REVIEWED } from '../components/Reviewed'

/* Trust: who made this, how the content is checked, and what Serene is not. */
const CHECKS = [
  { g: BookOpen, t: 'Every claim has a source', d: 'Advice and practices link to a health authority (NHS, NIMH, WHO and others) or a peer-reviewed study. Tap any § tag to read it.' },
  { g: PhoneCall, t: 'Helplines are re-checked', d: 'Each number shows the month it was last confirmed and where. Numbers and hours change, so we check them every few months.' },
  { g: ShieldCheck, t: 'Safe messaging', d: 'We follow suicide safe-messaging guidance: no methods, no detail about harm, and help is always one tap away.' },
  { g: Users, t: 'A moderated community', d: 'A moderator reads posts before others see them. Posts that sound like a crisis are held privately and the writer is shown help straight away.' },
]
const NOT = [
  { g: Stethoscope, t: 'Not a diagnosis or treatment', d: 'Serene cannot tell you what you have or replace a doctor, psychologist or psychiatrist.' },
  { g: Siren, t: 'Not an emergency service', d: 'Nobody is watching in real time. If you are in danger, call 1122, 115 or 15.' },
  { g: HeartPulse, t: 'Not medication advice', d: 'We never give doses or tell anyone to start or stop a medicine. Ask a doctor or pharmacist.' },
  { g: Ban, t: 'Not selling anything', d: 'No ads, no tracking, no login wall. Helplines, tools and guides are open to everyone.' },
]

export default function About() {
  const reduce = useReducedMotion()
  const studies = Object.values(SOURCES).length
  return (
    <div className="zone min-h-full">
      <PageHeader art="about" index="§" label="Site information" title="About & how we check"
        purpose="Who made Serene, how the content is checked, what it is not, and how we keep this space safe." />
      <div className="mx-auto max-w-[84rem] space-y-16 px-5 pb-20">
        <section className="grid gap-8 lg:grid-cols-[1fr_1.2fr]" aria-labelledby="who-h">
          <Reveal>
            <h2 id="who-h" className="text-[2.2rem]">Who we are</h2>
            <p className="mt-3 text-[1.08rem]">Serene is an independent, not-for-profit mental health awareness project made in Pakistan, for people across Pakistan. It is not run by a hospital, government body or any of the helplines it lists.</p>
            <p className="mt-3 text-[1.08rem]">It exists because finding plain, kind, trustworthy help in Urdu and English, at 3 am, on a phone, is still too hard.</p>
          </Reveal>
          <Reveal delay={0.15} className="grid grid-cols-3 gap-3 self-start">
            {[[studies, 'sources cited'], [HELPLINES.length, 'helplines listed'], [REVIEWED.split(' ')[1], `last review · ${REVIEWED.split(' ')[0].slice(0, 3)}`]].map(([n, l], i) => (
              <motion.div key={l as string} className="card p-4 text-center" initial={{ opacity: 0, transform: 'translateY(14px)' }} whileInView={{ opacity: 1, transform: 'none' }} viewport={{ once: true }} transition={{ delay: 0.2 + i * 0.1, duration: 0.7, ease: EXHALE }}>
                <p className="serif text-[2.4rem] leading-none text-accent">{n}</p>
                <p className="mt-1 text-[0.8rem] text-muted">{l}</p>
              </motion.div>
            ))}
          </Reveal>
        </section>

        <section aria-labelledby="check-h">
          <h2 id="check-h" className="text-[2.2rem]">How we check what’s here</h2>
          <ol className="relative mt-8 grid gap-6 md:grid-cols-4">
            <motion.span aria-hidden="true" className="absolute top-6 left-6 right-6 hidden h-[2px] origin-left bg-accent/40 md:block"
              initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: reduce ? 0 : 1.6, ease: EXHALE }} />
            {CHECKS.map((c, i) => (
              <motion.li key={c.t} className="relative" initial={{ opacity: 0, transform: 'translateY(16px)' }} whileInView={{ opacity: 1, transform: 'none' }} viewport={{ once: true }} transition={{ delay: 0.2 + i * 0.2, duration: 0.7, ease: EXHALE }}>
                <motion.span className="relative z-10 grid size-12 place-items-center rounded-full bg-accent text-on-accent" whileHover={{ rotate: 8, scale: 1.08 }}><c.g size={20} /></motion.span>
                <h3 className="mt-4 text-[1.3rem]">{c.t}</h3>
                <p className="mt-1 text-[0.97rem] text-muted">{c.d}</p>
              </motion.li>
            ))}
          </ol>
          <p className="mt-8 flex flex-wrap items-center gap-3 text-[0.95rem]">
            <span className="rounded-full bg-accent/12 px-3 py-1.5 font-mono text-[0.78rem] text-[color-mix(in_oklab,var(--accent)_80%,var(--ink))]">content last reviewed · {REVIEWED}</span>
            <Link to="/evidence" className="inline-flex min-h-[44px] items-center font-semibold">See every source →</Link>
          </p>
        </section>

        <WhySerene />

        <section aria-labelledby="not-h">
          <h2 id="not-h" className="text-[2.2rem]">What Serene is not</h2>
          <Reveal stagger={0.08} className="mt-6 grid gap-3 sm:grid-cols-2">
            {NOT.map((c) => (
              <div key={c.t} className="tilt card flex gap-4 p-5">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-alert/12 text-alert"><c.g size={19} /></span>
                <span><span className="block text-[1.15rem] font-semibold">{c.t}</span><span className="mt-1 block text-muted">{c.d}</span></span>
              </div>
            ))}
          </Reveal>
        </section>

        <section className="grid gap-8 lg:grid-cols-2" aria-labelledby="safe-h">
          <Reveal>
            <h2 id="safe-h" className="text-[2.2rem]">Keeping you safe here</h2>
            <div className="mt-3 space-y-3 text-[1.02rem]">
              <p>Everything you write in the tools, journal, safety plan and hope box stays on your device. It is never sent anywhere, and you can erase it all from Your space.</p>
              <p>If you need to leave quickly, Quick exit (or pressing Esc twice) takes you away from the site and out of your back button.</p>
              <p>The companion is automated. It checks every message for signs of crisis first, and points to people who can help.</p>
            </div>
          </Reveal>
          <Reveal delay={0.1} className="card self-start p-6">
            <p className="label">if a number doesn’t work</p>
            <p className="mt-2">Helplines change. If a number is wrong or a line was closed when it says open, please let us know so we can fix it for the next person. Until then, the full directory and the emergency numbers are always on the <Link to="/helplines" className="font-semibold">helplines page</Link>.</p>
            <p className="mt-4 text-[0.92rem] text-muted">Read the <Link to="/privacy">privacy policy</Link> for exactly what is stored and where.</p>
          </Reveal>
        </section>
      </div>
    </div>
  )
}
