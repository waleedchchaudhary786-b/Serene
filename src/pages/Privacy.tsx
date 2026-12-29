import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useReducedMotion } from 'motion/react'
import { ChevronDown, Download, Lock, Mail, MessageCircle, Trash2 as Trash } from 'lucide-react'
import { motion } from '../utils/loop'
import { LandFoot } from '../components/LandFoot'
import { PageHeader } from '../components/PageHeader'
import { useHelp } from '../components/HelpContext'
import { PhoneWindow, PrivacyWindow, type PrivacyArt } from '../sections/SillArt'
import { EXHALE, LIQUID, Reveal } from '../utils/motion'
import { AI_ON } from '../services/ai'

const CONTACT_EMAIL = import.meta.env.VITE_CONTACT_EMAIL || 'hello@serenepk.com'
const UPDATED = '12 December 2026'
const PROMISES: { g: PrivacyArt; t: string; d: string }[] = [
    { g: 'noid', t: 'No account', d: 'No name, email, phone number or location. Ever.' },
    { g: 'noeye', t: 'No tracking', d: 'No adverts, no trackers, nothing sold.' },
    { g: 'kept', t: 'Kept on your phone', d: 'Almost everything you write never leaves it.' },
    { g: 'bin', t: 'Yours to delete', d: 'Erase it all in one tap, any time.' },
  ]
const ON_DEVICE = [
    'Journal',
    'Brain dump',
    'Safety plan',
    'Reasons for living',
    'Staying-well plan',
    'Thought checks',
    'Worry jar',
    'Sleep diary',
    'Trusted people',
    'Hope box',
    'Mood and energy',
    'Theme',
  ]
const ON_SERVER = [
    'Forum posts you publish',
    'The pseudonym beside them',
    'A random anonymous ID',
    'Posts you report',
    'Notification settings, if you turn them on',
    'Anonymous visit counts',
  ]
const SECTIONS: { id: PrivacyArt; s?: string; t: string; body: ReactNode }[] = [
    {
      id: 'device',
      s: 'Your private notes, plans and moods are saved only on your phone or computer. We never receive them.',
      t: 'What stays on your device',
      body: (
        <p>
          Your journal, brain dump, safety plan, reasons for living, staying-well plan, thought checks, worry jar, sleep diary, trusted people, hope box, energy and mood tracking,
          and your light or dark theme choice are saved in your browser or app storage on your own phone or computer. They are never sent to us. Clearing the app’s data,
          uninstalling the app or clearing your browser storage deletes them for good.
        </p>
      ),
    },
    {
      id: 'server',
      s: 'Posts you choose to publish, saved under a pseudonym and not linked to your name. A moderator reads new ones first.',
      t: 'What is stored on our server',
      body: (
        <>
          <p>
            The forum and community wall are shared with other visitors, so posts you choose to publish there are stored in our database, which is hosted by Supabase. Each post is
            saved with the pseudonym shown beside it, the text you wrote and the time it was posted.
          </p>
          <p>
            To let you edit or delete your own posts, Serene signs your device in anonymously. This creates a random identifier that is not linked to your name, email or phone. If
            you report a post, we store which post was reported so a moderator can review it. A moderator reads new posts before other visitors see them, and posts that sound like
            a crisis are kept private between you and the moderators.
          </p>
        </>
      ),
    },
    {
      id: 'visits',
      s: 'We count visits, not people. No IP address, cookie, account or ID is stored.',
      t: 'Counting visits',
      body: (
        <p>
          So the team knows whether Serene is reaching people, the site counts visits without knowing who made them. For each day it adds one to a tally for the page opened and,
          once per visit, for the kind of device, the language, the hour, and whether the visit came from a search engine, social media, another site or was typed in. Your device
          keeps only the date of your last visit, so it can say whether you have been before, and sends just that yes or no. No IP address, cookie, account or ID is stored, so one
          person’s visits can never be picked out or followed. If your browser is set to ask sites not to track you, nothing is counted at all.
        </p>
      ),
    },
    {
      id: 'companion',
      s: AI_ON ? 'An AI on Cloudflare writes the replies. Private details are taken out first, and your messages are not saved.' : 'It answers on your own device. Your messages are not sent anywhere or saved by us.',
      t: 'The companion',
      body: AI_ON ? (
        <>
          <p>The companion’s replies are written by an AI model, not a person. Safety checks run on your own device first, and messages about crisis, blackmail or abuse of pictures are answered there and never sent.</p>
          <p>For everything else, swear words, phone numbers, emails, links and your name (if you say “my name is”) are taken out. Your recent messages then pass through Serene’s server to an open AI model run by Cloudflare, which writes the reply. Serene does not save them, and Cloudflare says it does not keep them or use them to train AI.</p>
          <p>No filter is perfect, so please leave out full names, addresses and schools, yours and other people’s.</p>
        </>
      ) : (
        <p>The companion is not an outside AI. It chooses from replies written by the people behind Serene, on your own device, so what you type is not sent anywhere. The chat is kept only in this browser tab, and is gone when you close it.</p>
      ),
    },
    {
      id: 'notify',
      s: 'Off until you turn them on. Nothing you have written is stored for them.',
      t: 'Notifications',
      body: (
        <p>
          Notifications are off until you turn them on in Your space. If you do, we store your browser’s push address, the check-in time you chose, your time zone and language, and
          which alerts you want. Nothing you have written is stored for this, and the messages never show what anyone wrote. Turning them all off, or erasing everything in Your
          space, deletes these settings from our server straight away.
        </p>
      ),
    },
    {
      id: 'links',
      s: 'Phone calls and outside websites have their own privacy policies. We don’t see what happens there.',
      t: 'Links and phone numbers',
      body: (
        <p>
          Tapping a helpline number opens your phone’s dialler, and tapping an outside website opens it in a browser. Those services have their own privacy policies, and Serene
          does not see what happens there.
        </p>
      ),
    },
    {
      id: 'delete',
      s: 'Erase this device from Your space, and your own threads from the forum. For anything else, email us and we will act within 30 days.',
      t: 'Deleting your data',
      body: (
        <p>
          {
            'You can delete your own forum threads at any time from the thread itself. For community wall posts or replies, email us. Data on your device is removed when you clear the app’s storage or uninstall it, or straight away from Your space. To ask us to remove anything else, email '
          }
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          {' and include the post or pseudonym you mean. We will act on requests within 30 days.'}
        </p>
      ),
    },
    {
      id: 'security',
      s: 'Data is encrypted on its way to our server. Other visitors can’t change your forum threads.',
      t: 'Security',
      body: (
        <p>
          {
            'All data sent between your device and our server is encrypted in transit. Database rules only let an author change their own forum threads, and moderators remove posts that break the '
          }
          <Link to="/about">safety policy</Link>.
        </p>
      ),
    },
    {
      id: 'young',
      t: 'Young people',
      body: (
        <p>
          Serene is written for teenagers and adults, and it collects no personal identifying information from anyone. If you are under 13, please use Serene with a parent or
          trusted adult.
        </p>
      ),
    },
    {
      id: 'changes',
      t: 'Changes and contact',
      body: (
        <p>
          {'If this policy changes, the new version will appear on this page with a new date. Questions about privacy can be sent to '}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>
      ),
    },
  ]

/** Where each kind of writing lives: a phone on one side, our server on the other, and the one line between them. */
function DataMap() {
  let reduce = useReducedMotion()
  return (
    <section aria-labelledby="map-h" className="relative overflow-hidden rounded-[2rem] border border-line bg-surface p-5 sm:p-8">
      <p className="label">where your words live</p>
      <h2 id="map-h" className="mt-2 text-[2rem] sm:text-[2.6rem]">
        {'Almost everything stays '}
        <span className="ital text-accent">with you</span>
      </h2>
      <div className="pv-map">
        <div className="pv-side">
          <div className="pv-head">
            <PhoneWindow />
            <h3>on your phone · never sent</h3>
          </div>
          <ul className="pv-list pv-two">
            {ON_DEVICE.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <p className="pv-foot">
            <Lock size={16} aria-hidden="true" />
            Cleared when you erase it, clear storage or uninstall.
          </p>
        </div>
        <div className="pv-post">
          <span className="pv-stamp" aria-hidden="true">
            <Mail size={18} />
          </span>
          <span className="pv-say">
            only what
            <br />
            you post
          </span>
        </div>
        <div className="pv-side">
          <div className="pv-head">
            <PrivacyWindow id="server" />
            <h3>on our server</h3>
          </div>
          <ul className="pv-list">
            {ON_SERVER.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
      </div>
      <div className="pv-pass">
        <span className="pv-stamp" aria-hidden="true">
          <MessageCircle size={18} />
        </span>
        <div>
          <p className="font-semibold">The companion</p>
          <p className="text-muted">{AI_ON ? 'Your messages pass through to write a reply, then are not kept.' : 'It answers on your own device. Nothing you type is sent.'}</p>
          {!reduce && (
            <div className="relative mt-2 h-1.5 overflow-hidden rounded-full bg-line" style={{ background: 'var(--line)' }} aria-hidden="true">
              <motion.span
                className="absolute inset-y-0 left-0 rounded-full bg-accent"
                style={{ width: '25%' }}
                animate={{ x: ['-100%', '400%'], opacity: [1, 1, 0] }}
                transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
              />
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export default function Privacy() {
  const help = useHelp()
  const [active, setActive] = useState<string>(SECTIONS[0].id)
  // highlight the section being read in the contents list
  useEffect(() => {
    const io = new IntersectionObserver((es) => { const v = es.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]; if (v) setActive(v.target.id) }, { rootMargin: '-30% 0px -60% 0px' })
    SECTIONS.forEach((s) => { const el = document.getElementById(s.id); if (el) io.observe(el) })
    return () => io.disconnect()
  }, [])

  return (
      <div className="zone min-h-full">
        <PageHeader art="privacy" label="Site information" title="Privacy policy" purpose="What Serene stores, where it is kept, and how you can remove it.">
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.8, ease: EXHALE }}
            className="mt-6 inline-flex flex-wrap items-center gap-2 rounded-full border border-line bg-surface/70 px-4 py-2 font-mono text-[0.72rem] tracking-[0.1em] text-muted uppercase"
          >
            <span className="relative grid size-2 place-items-center">
              <span className="absolute size-2 animate-ping rounded-full bg-accent/40" />
              <span className="size-2 rounded-full bg-accent" />
            </span>
            {'updated '}
            {UPDATED}
            {' · website and the android and ios app'}
          </motion.p>
        </PageHeader>
        <div className="mx-auto max-w-[84rem] space-y-14 px-5 pb-20">
          <section aria-label="The short version">
            <p className="label mb-4">the short version</p>
            <Reveal stagger={0.08} className="pv-short">
              {PROMISES.map((p) => (
                <div key={p.t} className="pv-win">
                  <div className="pv-sill">
                    <PrivacyWindow id={p.g} />
                  </div>
                  <h3>{p.t}</h3>
                  <p>{p.d}</p>
                </div>
              ))}
            </Reveal>
          </section>
          <DataMap />
          <div className="grid gap-10 lg:grid-cols-[15rem_minmax(0,1fr)]">
            <nav aria-label="Contents" className="hidden lg:block">
              <div className="sticky top-28 space-y-1">
                <p className="label mb-3">contents</p>
                {SECTIONS.map((s, i) => (
                  <a
                    key={s.id}
                    href={`#${s.id}`}
                    onClick={(e) => {
                      e.preventDefault(), document.getElementById(s.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                    }}
                    className={`relative flex items-center gap-3 rounded-full px-3 py-2 text-[0.92rem] no-underline transition-colors duration-500 ${
                      active === s.id ? 'text-ink' : 'text-muted hover:text-ink'
                    }`}
                  >
                    {active === s.id && <motion.span layoutId="toc" className="absolute inset-0 rounded-full border border-line bg-surface" transition={LIQUID} />}
                    <span className="relative font-mono text-[0.7rem]">{String(i + 1).padStart(2, '0')}</span>
                    <span className="relative">{s.t}</span>
                  </a>
                ))}
              </div>
            </nav>
            <div className="pv-sheet">
              {SECTIONS.map((s, i) => (
                <motion.section
                  key={s.id}
                  id={s.id}
                  aria-labelledby={`${s.id}-h`}
                  className="pv-row scroll-mt-28"
                  initial={{ opacity: 0, transform: 'translateY(18px)' }}
                  whileInView={{ opacity: 1, transform: 'none' }}
                  viewport={{ once: true, margin: '-60px' }}
                  transition={{ duration: 0.7, ease: EXHALE }}
                >
                  <div className="pv-in">
                    <span className="pv-frame" aria-hidden="true"><PrivacyWindow id={s.id} /></span>
                    <div className="pv-txt">
                      <div className="pv-top">
                        <h2 id={`${s.id}-h`}>{s.t}</h2>
                        <span className="pv-n">{String(i + 1).padStart(2, '0')}</span>
                      </div>
                      {s.s ? (
                        <>
                          <p className="measure mt-3 text-[1.02rem] leading-relaxed">{s.s}</p>
                          <details className="pv-more mt-1">
                            <summary aria-describedby={`${s.id}-h`}>
                              <span>Read the details</span>
                              <ChevronDown size={16} aria-hidden="true" />
                            </summary>
                            <div className="measure mt-2 space-y-3 text-[0.95rem] leading-relaxed text-muted">{s.body}</div>
                          </details>
                        </>
                      ) : (
                        <div className="measure mt-3 space-y-3 text-[1.02rem] leading-relaxed">{s.body}</div>
                      )}
                    </div>
                  </div>
                </motion.section>
              ))}
            </div>
          </div>
          <Reveal className="relative overflow-hidden rounded-[2rem] bg-[#2f5d50] p-6 pb-28 text-[#f3ecdf] sm:p-9 sm:pb-32">
            <LandFoot far="#3f6f60" mid="#28503f" near="#1f3f35" className="h-24 sm:h-28">
              <circle className="cl-glow" cx="640" cy="128" r="46" fill="#f7cf95" opacity=".25" />
              <path d="M612 184V140L640 116L668 140V184Z" fill="#1b352d" />
              <rect x="630" y="146" width="20" height="38" rx="10" fill="#f7c873" />
            </LandFoot>
            <motion.span
              aria-hidden="true"
              className="absolute -right-24 -bottom-24 size-80 rounded-full bg-[radial-gradient(circle,rgba(233,180,140,0.35),transparent_65%)]"
              animate={{ scale: [1, 1.12, 1] }}
              transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
            />
            <p className="relative font-mono text-[0.72rem] tracking-[0.16em] uppercase opacity-80">your controls</p>
            <h2 className="relative mt-2 text-[2rem] sm:text-[2.6rem]">
              {'Take it with you, or '}
              <span className="ital">wipe it clean</span>
            </h2>
            <p className="relative mt-2 max-w-[56ch] opacity-80">
              Your space lets you download everything Serene keeps on this device as a file, or erase all of it and start fresh.
            </p>
            <div className="relative mt-6 flex flex-wrap gap-2">
              <button type="button" onClick={help.space} className="btn bg-[#f3ecdf] text-[#1d2320]">
                <Download size={16} />
                Download my data
              </button>
              <button type="button" onClick={help.space} className="btn border border-[#f3ecdf]/50 text-[#f3ecdf]">
                <Trash size={16} />
                Erase everything
              </button>
              <a href={`mailto:${CONTACT_EMAIL}`} className="btn border border-[#f3ecdf]/50 text-[#f3ecdf] no-underline">
                <Mail size={16} />
                Email about privacy
              </a>
            </div>
          </Reveal>
          <p className="text-[0.95rem]">
            <strong>Serene is not a medical or emergency service.</strong> {'If you are in danger, call '}
            <a href="tel:1122" className="font-semibold text-alert">
              1122
            </a>
            {', '}
            <a href="tel:115" className="font-semibold text-alert">
              115
            </a>
            {' or '}
            <a href="tel:15" className="font-semibold text-alert">
              15
            </a>
            .
          </p>
        </div>
      </div>
  )
}
