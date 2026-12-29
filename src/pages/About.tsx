import { AI_ON } from '../services/ai'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { PageHeader } from '../components/PageHeader'
import { WhySerene } from '../sections/WhySerene'
import { AboutMoon, AboutWindow, WhoLand, type AboutArt } from '../sections/SillArt'
import { SOURCES } from '../data/sources'
import { HELPLINES } from '../data/helplines'
import { REVIEWED } from '../components/Reviewed'
import { EXHALE, Reveal } from '../utils/motion'

type Row = { g: AboutArt; t: string; d: string }
const CHECKS: Row[] = [
    {
      g: 'source',
      t: 'Every claim has a source',
      d: 'Advice and practices link to a health authority (NHS, NIMH, WHO and others) or a peer-reviewed study. Tap any source tag to read it.',
    },
    { g: 'recheck', t: 'Helplines are re-checked', d: 'Each number shows the month it was last confirmed and where. Numbers and hours change, so we check them every few months.' },
    { g: 'safe', t: 'Safe messaging', d: 'We follow suicide safe-messaging guidance: no methods, no detail about harm, and help is always one tap away.' },
    {
      g: 'community',
      t: 'A moderated community',
      d: 'A moderator reads posts before others see them. Posts that sound like a crisis are held privately and the writer is shown help straight away.',
    },
  ]

const NOT: Row[] = [
    { g: 'diagnosis', t: 'Not a diagnosis or treatment', d: 'Serene cannot tell you what you have or replace a doctor, psychologist or psychiatrist.' },
    { g: 'emergency', t: 'Not an emergency service', d: 'Nobody is watching in real time. If you are in danger, call 1122, 115 or 15.' },
    { g: 'medicine', t: 'Not medication advice', d: 'We never give doses or tell anyone to start or stop a medicine. Ask a doctor or pharmacist.' },
    { g: 'selling', t: 'Not selling anything', d: 'No ads, no tracking, no login wall. Helplines, tools and guides are open to everyone.' },
  ]

function SafeRow({ id, i = 0, children }: { id: AboutArt; i?: number; children: ReactNode }) {
  return (
    <motion.li
      className="pv-row"
      initial={{ opacity: 0, transform: 'translateY(16px)' }}
      whileInView={{ opacity: 1, transform: 'none' }}
      viewport={{ once: true }}
      transition={{ delay: i * 0.08, duration: 0.7, ease: EXHALE }}
    >
      <div className="pv-in items-center">
        <span className="pv-frame" aria-hidden="true">
          <AboutWindow id={id} />
        </span>
        <p className="min-w-0 flex-1 text-[1.02rem]">{children}</p>
      </div>
    </motion.li>
  )
}

export default function About() {
  let studies = Object.values(SOURCES).length
  return (
    <div className="zone min-h-full">
      <PageHeader
        art="about"
        label="Site information"
        title="About & how we check"
        purpose="Who made Serene, how the content is checked, what it is not, and how we keep this space safe."
      />
      <div className="mx-auto max-w-[84rem] space-y-16 px-5 pb-20">
        <section className="ab-who" aria-labelledby="who-h">
          <div className="ab-top">
            <WhoLand />
            <AboutMoon />
            <Reveal className="ab-words">
              <h2 id="who-h" className="text-[2.2rem]">
                Who we are
              </h2>
              <p className="mt-3 text-[1.08rem]">
                Serene is an independent, not-for-profit mental health awareness project made in Pakistan, for people across Pakistan. It is not run by a hospital, government body
                or any of the helplines it lists.
              </p>
              <p className="mt-3 text-[1.08rem]">It exists because finding plain, kind, trustworthy help in Urdu and English, at 3 am, on a phone, is still too hard.</p>
            </Reveal>
          </div>
          <div className="ab-facts">
            {[
              [studies, 'sources cited'],
              [HELPLINES.length, 'helplines listed'],
              [REVIEWED.split(' ')[1], `last review · ${REVIEWED.split(' ')[0].slice(0, 3)}`],
            ].map(([n, l], i) => (
              <motion.div
                key={l}
                className="ab-fact"
                initial={{ opacity: 0, transform: 'translateY(14px)' }}
                whileInView={{ opacity: 1, transform: 'none' }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 + i * 0.1, duration: 0.7, ease: EXHALE }}
              >
                <p className="serif ab-num text-accent">{n}</p>
                <p className="text-[0.95rem] text-muted">{l}</p>
              </motion.div>
            ))}
          </div>
        </section>
        <section aria-labelledby="check-h">
          <h2 id="check-h" className="text-[2.2rem]">
            How we check what’s here
          </h2>
          <ol className="pv-short mt-8">
            {CHECKS.map((c, i) => (
              <motion.li
                key={c.t}
                className="pv-win"
                initial={{ opacity: 0, transform: 'translateY(16px)' }}
                whileInView={{ opacity: 1, transform: 'none' }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.7, ease: EXHALE }}
              >
                <div className="pv-sill">
                  <AboutWindow id={c.g} />
                </div>
                <h3>{c.t}</h3>
                <p>{c.d}</p>
              </motion.li>
            ))}
          </ol>
          <p className="mt-8 flex flex-wrap items-center gap-3 text-[0.95rem]">
            <span className="label">
              {'content last reviewed · '}
              {REVIEWED}
            </span>
            <Link to="/evidence" className="inline-flex min-h-[44px] items-center font-semibold">
              See every source →
            </Link>
          </p>
        </section>
        <WhySerene />
        <section aria-labelledby="not-h">
          <h2 id="not-h" className="text-[2.2rem]">
            What Serene is not
          </h2>
          <Reveal stagger={0.08} className="pv-short mt-8">
            {NOT.map((c) => (
              <div key={c.t} className="pv-win">
                <div className="pv-sill">
                  <AboutWindow id={c.g} />
                </div>
                <h3>{c.t}</h3>
                <p>{c.d}</p>
              </div>
            ))}
          </Reveal>
        </section>
        <section aria-labelledby="safe-h">
          <h2 id="safe-h" className="text-[2.2rem]">
            Keeping you safe here
          </h2>
          <div className="mt-7 grid gap-8 lg:grid-cols-[1.25fr_0.75fr]">
            <ul className="pv-sheet">
              <SafeRow id="kept">
                Everything you write in the tools, journal, safety plan and hope box stays on your device. It is never sent anywhere, and you can erase it all from Your space.
              </SafeRow>
              <SafeRow id="exit" i={1}>
                If you need to leave quickly, Quick exit (or pressing Esc twice) takes you away from the site and out of your back button.
              </SafeRow>
              <SafeRow id="helper" i={2}>
                {AI_ON
                  ? 'The companion is an AI, not a person, and it can get things wrong. Every message is checked for signs of crisis first. Please don’t use it for medical advice, for anything sexual or harmful, or to share other people’s private details.'
                  : 'The companion is automated. It checks every message for signs of crisis first, and points to people who can help.'}
              </SafeRow>
            </ul>
            <Reveal delay={0.1} className="card self-start p-6">
              <p className="label">if a number doesn’t work</p>
              <p className="mt-2">
                {
                  'Helplines change. If a number is wrong or a line was closed when it says open, please let us know so we can fix it for the next person. Until then, the full directory and the emergency numbers are always on the '
                }
                <Link to="/helplines" className="font-semibold">
                  helplines page
                </Link>
                .
              </p>
              <p className="mt-4 text-[0.92rem] text-muted">
                {'Read the '}
                <Link to="/privacy">privacy policy</Link>
                {' for exactly what is stored and where.'}
              </p>
            </Reveal>
          </div>
        </section>
      </div>
    </div>
  )
}
