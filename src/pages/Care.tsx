import { useHashSpot } from '../utils/hash'
import { Jump } from '../components/Jump'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Check, Copy, MessageCircle, RotateCcw, ArrowRight } from 'lucide-react'
import { PageHeader } from '../components/PageHeader'
import { SourceTag } from '../components/SourceTag'
import { VisitScene } from '../sections/care/VisitScene'
import { NextRoom } from '../components/NextRoom'
import { Listen } from '../components/Listen'
import { waHref } from '../services/care'
import { local } from '../services/store'
import { useLang } from '../i18n/lang'
import { EXHALE, FLOAT, LIQUID, Reveal } from '../utils/motion'
import { DoorHall, type HallDoor } from '../sections/care/DoorHall'
import { buzz } from '../native'

/* Your first visit: who does what, how to check them, what happens in the room, and a note to take along.
   The note is kept only on this device. */
const DOORS = [
  { k: 'psychiatrist', t: 'Psychiatrist', s: 'A medical doctor', d: 'Can diagnose, and can prescribe medicine if you need it.',
    good: 'A good door when things feel severe, when you may need medicine, or when cost matters: government hospitals have psychiatry clinics.', ask: 'Ask for their PMDC number. Doctors in Pakistan register with the Pakistan Medical and Dental Council.' },
  { k: 'psychologist', t: 'Psychologist', s: 'Trained in talking therapy', d: 'Helps you work through thoughts, feelings and habits by talking. Does not prescribe medicine.',
    good: 'A good door for worry, low mood, grief, trauma, OCD or family stress, when you can meet a few times.', ask: 'Ask about their degree in clinical psychology, who supervised their training, and whether they are registered. A 2022 law put psychology under the Allied Health Professionals Council, but its register can be hard to search, so asking is fair.' },
  { k: 'helpline', t: 'Helpline counsellor', s: 'Free, by phone, today', d: 'Listens, helps you through the next hour, and can point you to care near you.',
    good: 'A good door when you are not ready to see anyone, when money is tight, or when it cannot wait.', ask: 'You can stay anonymous. You can also ask at the start of the call what they keep private.' },
]
const HALL: HallDoor[] = [
  { k: 'psychiatrist', room: 'clinic', wall: '#cfe0d2', wood: ['#4b8f7c', '#2f6757', '#173c32'] },
  { k: 'psychologist', room: 'talk', wall: '#f0c9a4', wood: ['#cf6b48', '#a8452b', '#6b2415'] },
  { k: 'helpline', room: 'call', wall: '#22324f', wood: ['#5479ad', '#345583', '#1a2f52'] },
]
const ASKS = ['What are you trained in, and where?', 'Are you registered, and with which council?', 'Have you helped people with something like this?', 'What does a session cost, and how long is it?', 'What stays private, and when would you have to tell someone?', 'What will we do in the sessions?', 'Can someone come with me the first time?']
const WALK = ['They promise a quick or certain cure', 'They shame you, your faith or your family', 'They tell you to stop a medicine without a doctor', 'They want to meet outside the clinic, or touch you', 'They share other patients’ stories with you']
const ROOM = [
  { t: 'They introduce themselves', d: 'They explain how they work and what stays private. You can sit how you like. Nobody lies on a couch.' },
  { t: 'They ask what brought you', d: 'Start anywhere. “I don’t know where to start” is a good start. Crying is fine. So is silence.' },
  { t: 'They ask about your life', d: 'Sleep, health, home, study or work. You can say “I’d rather not talk about that yet.”' },
  { t: 'You ask them things', d: 'You are allowed to ask questions at any time, and they should answer openly.' },
  { t: 'You agree what comes next', d: 'Another session, a different person, or time to think. If it doesn’t feel right, you can try someone else. That is normal.' },
]
const FEEL = ['Low mood', 'Worry or panic', 'Not sleeping', 'Anger', 'Feeling numb', 'Stuck thoughts', 'Memories that come back', 'Trouble with food', 'Thoughts of not wanting to be alive']
const LONG = ['A few days', 'A few weeks', 'Some months', 'Years']
const WHERE = ['Sleep', 'Studies or work', 'Family', 'Friends', 'Eating', 'Prayer', 'Leaving the house']
const WANT = ['To understand what this is', 'Someone to talk to', 'Tools I can use', 'To ask about medicine', 'Help telling my family']
type Note = { feel: string[]; long: string; where: string[]; want: string[]; own: string }
const EMPTY: Note = { feel: [], long: '', where: [], want: [], own: '' }

export default function Care() {
  useHashSpot()
  const read = useRef<HTMLDivElement>(null)
  const loc = useLocation() as { state?: { at?: string } }
  useEffect(() => {
    if (loc.state?.at !== 'note') return
    const id = setTimeout(() => document.getElementById('note')?.scrollIntoView({ block: 'start' }), 900)
    return () => clearTimeout(id)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="zone min-h-full" ref={read}>
      <PageHeader art="care" label="Getting care" title="Your first visit"
        purpose="Seeing a doctor or counsellor for the first time can feel strange. Here is who does what, how to check them, what happens in the room, and a note you can take with you." />
      <Jump className="pb-10" items={[['doors-h', 'Which door is mine?'], ['asks-h', 'Questions to ask'], ['room-h', 'In the room'], ['note-h', 'A note to take'], ['cost-h', 'The cost']]} />
      <div className="mx-auto max-w-[84rem] space-y-16 px-5 pb-20 sm:space-y-24">
        <Listen target={read} />
        <Doors />
        <Asks />
        <Room />
        <NoteMaker />
        <Reveal><section className="card grid gap-5 p-5 sm:p-8 lg:grid-cols-[1.2fr_1fr] lg:items-center" aria-labelledby="cost-h">
          <div>
            <h2 id="cost-h" className="text-[1.8rem] sm:text-[2.2rem]">If money is the worry</h2>
            <p className="mt-3">On booking sites, online sessions with a psychologist are usually listed at about Rs 1,500 to 3,500. Helplines are free, and government hospitals charge very little. Ask about a lower fee. Many people do. <SourceTag ids={['therapyCost']} /></p>
          </div>
          <div className="flex flex-wrap gap-2 lg:justify-end"><Link to="/helplines" className="btn btn-accent no-underline">Free and low-cost care<ArrowRight size={16} aria-hidden="true" className="rtl:rotate-180" /></Link><Link to="/check" className="btn btn-ghost no-underline">Mood and worry check</Link></div>
        </section></Reveal>
      </div>
      <NextRoom from="/lifestyle" />
    </div>
  )
}

/* ── three doors ───────────────────────────────────────── */
function Doors() {
  const [open, setOpen] = useState('psychologist')
  const pick = (k: string) => setOpen(k)
  const d = DOORS.find((x) => x.k === open)!
  return (
    <section aria-labelledby="doors-h">
      <h2 id="doors-h" className="text-[2.2rem] sm:text-[3rem]">Which door is mine?</h2>
      <p className="mt-2 text-muted">Tap or swipe to a door. There is no wrong one, and any of them can send you to the right place.</p>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_1fr] lg:items-center">
        <div>
          <DoorHall doors={HALL} at={DOORS.findIndex((x) => x.k === open)} onPick={(i) => pick(DOORS[i].k)} />
          <div className="mt-3 grid grid-cols-3 gap-1 rounded-[1.4rem] border border-line bg-surface p-1" role="tablist" aria-label="Kinds of help"
            onKeyDown={(e) => { const s = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!s) return; e.preventDefault(); const i = (DOORS.findIndex((x) => x.k === open) + s * (document.dir === 'rtl' ? -1 : 1) + 3) % 3; pick(DOORS[i].k); document.getElementById(`door-${DOORS[i].k}`)?.focus() }}>
            {DOORS.map((x) => (
              <button key={x.k} type="button" role="tab" id={`door-${x.k}`} aria-controls="door-panel" aria-selected={open === x.k} tabIndex={open === x.k ? 0 : -1} onClick={() => { pick(x.k); buzz('tick') }} data-silent
                className={`tap relative rounded-[1.1rem] px-1.5 py-2 text-[0.88rem] leading-tight font-semibold transition-colors duration-500 sm:text-[0.98rem] ${open === x.k ? 'text-on-accent' : 'text-muted hover:text-ink'}`}>
                {open === x.k && <motion.span layoutId="door-tab" className="absolute inset-0 rounded-[1.1rem] bg-accent" transition={LIQUID} />}<span className="relative">{x.t}</span>
              </button>
            ))}
          </div>
        </div>
        <div id="door-panel" role="tabpanel" aria-labelledby={`door-${open}`} className="lg:min-h-[23rem]">
          <AnimatePresence mode="wait">
            <motion.div key={open} initial={{ opacity: 0, y: 18, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, transition: { duration: 0.18 } }} transition={{ ...FLOAT, opacity: { duration: 0.3 } }} className="card p-5 sm:p-7">
              <h3 className="text-[1.7rem]">{d.t}</h3>
              <p className="mt-1 font-semibold text-accent">{d.s}</p>
              <p className="mt-3">{d.d}</p>
              <p className="mt-3">{d.good}</p>
              <p className="mt-3 rounded-2xl bg-accent/10 p-4 text-[0.98rem]">{d.ask}</p>
              {d.k !== 'helpline' && <SourceTag ids={['pkLicence']} className="mt-4" />}
              {d.k === 'helpline' && <Link to="/helplines" className="btn btn-accent mt-4 no-underline">See who is open now</Link>}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}

/* ── questions to ask, and signs to leave ──────────────── */
function Asks() {
  const [ticked, setTicked] = useState<string[]>(() => local.get<string[]>('care-asks', []))
  const tick = (q: string) => { const n = ticked.includes(q) ? ticked.filter((x) => x !== q) : [...ticked, q]; setTicked(n); local.set('care-asks', n); buzz('tick') }
  return (
    <section aria-labelledby="asks-h" className="grid gap-4 lg:grid-cols-[1.25fr_1fr]">
      <Reveal className="card p-5 sm:p-8">
        <h2 id="asks-h" className="text-[1.9rem] sm:text-[2.4rem]">Seven fair questions</h2>
        <p className="mt-2 text-muted">Ask on the phone before you pay. A good professional will not mind. Tick the ones you want to ask and they join your note.</p>
        <ul className="mt-5 space-y-1">
          {ASKS.map((q) => {
            const on = ticked.includes(q)
            return (
              <li key={q}><button type="button" role="checkbox" aria-checked={on} onClick={() => tick(q)} className="tap flex w-full items-center gap-3.5 rounded-xl px-2 py-2.5 text-start hover:bg-accent/8">
                <span aria-hidden="true" className={`grid size-7 shrink-0 place-items-center rounded-full border-2 transition-colors duration-300 ${on ? 'border-accent bg-accent text-on-accent' : 'border-line'}`}>{on && <motion.svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><motion.path d="M5 12.5l4.6 4.6L19 7.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.35, ease: EXHALE }} /></motion.svg>}</span>
                <span>{q}</span>
              </button></li>
            )
          })}
        </ul>
        <SourceTag ids={['mindTherapy']} className="mt-4" />
      </Reveal>
      <Reveal delay={0.08} className="self-start rounded-[1.5rem] border border-alert/40 bg-surface p-5 sm:p-8">
        <h2 className="text-[1.7rem] sm:text-[2rem]">It’s okay to walk out if</h2>
        <ul className="mt-4 space-y-3">{WALK.map((w) => <li key={w} className="flex gap-3"><span aria-hidden="true" className="mt-1 grid size-5 shrink-0 place-items-center rounded-full bg-alert/15 text-[0.8rem] font-bold text-alert">✕</span><span>{w}</span></li>)}</ul>
        <p className="mt-5 text-[0.95rem] text-muted">One bad experience says something about them, not about you, and not about therapy.</p>
      </Reveal>
    </section>
  )
}

/* ── in the room: a path that draws itself as you scroll ── */
function Room() {
  return (
    <section aria-labelledby="room-h">
      <h2 id="room-h" className="text-[2.2rem] sm:text-[3rem]">What happens in the room</h2>
      <p className="mt-2 text-muted">Most first sessions go roughly like this.</p>
      <ol className="relative mt-8 space-y-7 sm:space-y-10">
        <span aria-hidden="true" className="absolute top-3 bottom-3 start-[1.4rem] w-[3px] rounded-full bg-line lg:start-1/2 lg:-ms-[1.5px]" />
        <span aria-hidden="true" className="grow-line absolute top-3 bottom-3 start-[1.4rem] w-[3px] rounded-full bg-accent lg:start-1/2 lg:-ms-[1.5px]" />
        {ROOM.map((r, i) => (
          <motion.li key={r.t} initial="off" whileInView="on" viewport={{ once: true, margin: '-60px' }} variants={{ off: { opacity: 0, transform: 'translateY(26px)' }, on: { opacity: 1, transform: 'translateY(0px)', transition: { duration: 0.9, ease: EXHALE } } }}
            className={`relative ps-16 lg:flex lg:min-h-[14.5rem] lg:w-1/2 lg:flex-col lg:justify-start ${i % 2 ? 'lg:ms-auto lg:ps-14' : 'lg:ps-0 lg:pe-14 lg:text-end'}`}>
            <motion.span aria-hidden="true" variants={{ off: { scale: 0.4 }, on: { scale: 1, transition: { type: 'spring', stiffness: 240, damping: 13, delay: 0.1 } } }}
              className={`serif absolute top-0 start-0 grid size-12 place-items-center rounded-full bg-accent text-[1.2rem] text-on-accent ring-8 ring-[var(--zone)] ${i % 2 ? 'lg:-start-6' : 'lg:start-auto lg:-end-6'}`}>{i + 1}</motion.span>
            <h3 className="pt-2 text-[1.45rem] leading-[1.2] sm:text-[1.7rem]">{r.t}</h3>
            <p className={`mt-1.5 max-w-[46ch] text-muted ${i % 2 ? '' : 'lg:ms-auto'}`}>{r.d}</p>
            {/* on a computer the picture stands across the line from its words */}
            <VisitScene k={i} className={`mt-4 w-full max-w-[20rem] lg:absolute lg:top-0 lg:mt-0 lg:w-[21rem] lg:max-w-none ${i % 2 ? 'lg:end-[calc(100%+3.5rem)]' : 'lg:start-[calc(100%+3.5rem)]'}`} />
          </motion.li>
        ))}
      </ol>
      <SourceTag ids={['mindTherapy', 'headspaceAu', 'bacpFirst']} className="mt-8" />
    </section>
  )
}

const noteTint: Record<string, string> = { feel: '#b04a2e', long: '#1d2b45', where: '#4e7565', want: '#c98b3f', own: '#2f5d50' }

const noteDrawing: Record<string, React.ReactNode> = {
    feel: <path d="M20 32C7 24 9 13 15.6 13C18.4 13 20 15.2 20 17C20 15.2 21.6 13 24.4 13C31 13 33 24 20 32Z" fill="#f6d9b0" />,
    long: (
      <>
        <path d="M22 12A9.5 9.5 0 1 0 30 26A8.6 8.6 0 0 1 22 12Z" fill="#f4eccf" />
        <circle cx="29" cy="15" r="1.2" fill="#f4eccf" />
        <circle cx="32" cy="21" r=".8" fill="#f4eccf" />
      </>
    ),
    where: (
      <>
        <circle cx="20" cy="17" r="6" fill="#f2b47e" />
        <path d="M0 30C10 22 28 23 40 29V48H0Z" fill="#2f5d50" />
        <path d="M17 48C11 42 27 39 22 34C19 31 19 29 21 26" fill="none" stroke="#f3ecdf" strokeWidth="2.4" strokeLinecap="round" />
      </>
    ),
    want: (
      <>
        <path d="M12 40V21a8 8 0 0 1 16 0V40Z" fill="#fff3d6" />
        <path d="M12 40V21a8 8 0 0 1 6-7.7V43Z" fill="#8d3a23" />
        <circle cx="16" cy="29" r="1" fill="#f6d9b0" />
      </>
    ),
    own: (
      <>
        <path d="M14 28L16 22L26.5 11.5L30.5 15.5L20 26Z" fill="#f3ecdf" />
        <path d="M24 14L28 18L30.5 15.5L26.5 11.5Z" fill="#e8955a" />
        <path d="M11 34C15 30 17 36 21 33S26 34 29 32" fill="none" stroke="#f3ecdf" strokeWidth="2" strokeLinecap="round" />
      </>
    ),
  }

function NoteArt({ k: e }: any) {
  return (
    <span className="nt-arch" aria-hidden="true" style={{ background: noteTint[e] }}>
      <svg viewBox="0 0 40 48">
        {noteDrawing[e]}
        <path d="M0 41C11 36 27 44 40 38V48H0Z" fill="#0f1c18" opacity=".22" />
      </svg>
    </span>
  )
}

function NoteLand() {
  return (
    <span className="nt-land" aria-hidden="true">
      <i className="nt-sun" />
      {[
        [8, 14],
        [21, 7],
        [37, 11],
        [58, 5],
        [70, 15],
        [93, 30],
        [5, 38],
      ].map(([e, t], n) => (
        <i key={n} className="nt-star" style={{ left: `${e}%`, top: `${t}%`, animationDelay: `${n * -0.7}s` }} />
      ))}
      <svg viewBox="0 0 1200 220" preserveAspectRatio="xMidYMax slice">
        <path d="M0 122C150 74 330 96 520 122S860 70 1010 88S1160 104 1200 92V220H0Z" style={{ fill: 'var(--hill-2)' }} />
        <path d="M0 152C190 118 380 156 600 146S980 112 1200 136V220H0Z" style={{ fill: 'var(--hill-3)' }} />
        <path d="M0 192C220 168 430 198 660 186S1030 172 1200 184V220H0Z" style={{ fill: 'var(--hill-4)' }} />
      </svg>
    </span>
  )
}





/* ── the note ──────────────────────────────────────────── */
function Chips({ label, all, on, pick, art: i }: any) {
  return (
    <fieldset className="nt-row" data-on={on.some(Boolean) ? '' : void 0}>
      <NoteArt k={i} />
      <legend className="nt-q">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {all.map((x: any) => (
          <button
            key={x}
            type="button"
            aria-pressed={on.includes(x)}
            onClick={() => {
              pick(x), buzz('tick')
            }}
            className={`tap rounded-full border px-4 text-[0.95rem] transition-colors duration-300 ${on.includes(x) ? 'border-accent bg-accent text-on-accent' : 'nt-chip'}`}
          >
            {x}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

function NoteMaker() {
  let { t, lang } = useLang(),
    reduce = useReducedMotion(),
    [n, setN] = useState<any>(() => ({ ...EMPTY, ...local.get('care-note', {}) })),
    [copied, setCopied] = useState(false),
    save = (x: any) => {
      setN(x), local.set('care-note', x)
    },
    flip = (k: any) => (x: any) => save({ ...n, [k]: n[k].includes(x) ? n[k].filter((y: any) => y !== x) : [...n[k], x] }),
    asks = local.get('care-asks', []),
    and = lang === 'ur' ? '، ' : ', ',
    rows = [
      ['What I have been feeling', n.feel.map(t).join(and)],
      ['For how long', n.long ? t(n.long) : ''],
      ['It gets in the way of', n.where.map(t).join(and)],
      ['What I would like', n.want.map(t).join(and)],
      ['In my own words', n.own.trim()],
      ['I want to ask', asks.map(t).join(' ')],
    ].filter(([, v]) => v),
    first = t('This is hard to say out loud, so I wrote it down.'),
    text = [first, ...rows.map(([k, v]) => `${t(k)}: ${v}`)].join(`
`),
    dark = n.feel.includes('Thoughts of not wanting to be alive')
  return (
    <section id="note" className="scroll-mt-28" aria-labelledby="note-h" data-silent>
      <h2 id="note-h" className="text-[2.2rem] sm:text-[3rem]">
        A note to take with you
      </h2>
      <p className="mt-2 max-w-[60ch] text-muted">Minds go blank in waiting rooms. Tap what fits, then show the note or read it out. It is saved only on this phone.</p>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <div className="card p-5 sm:p-8">
          <Chips art="feel" label="What have you been feeling?" all={FEEL} on={n.feel} pick={flip('feel')} />
          <AnimatePresence initial={false}>
            {dark && (
              <motion.div
                role="alert"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5, ease: EXHALE }}
                className="nt-alert rounded-[1.4rem] border border-alert/50 bg-surface p-5"
              >
                <p className="font-semibold">Thank you for saying that. Please don’t wait for an appointment.</p>
                <p className="mt-1">Reach a person today. If you might act on these thoughts, call 1122 now.</p>
                <Link to="/safe" className="btn btn-alert mt-4 no-underline">
                  Get help now
                </Link>
              </motion.div>
            )}
          </AnimatePresence>
          <Chips art="long" label="For how long?" all={LONG} on={[n.long]} pick={(x: any) => save({ ...n, long: n.long === x ? '' : x })} />
          <Chips art="where" label="What does it get in the way of?" all={WHERE} on={n.where} pick={flip('where')} />
          <Chips art="want" label="What would you like from them?" all={WANT} on={n.want} pick={flip('want')} />
          <label className="nt-row" data-on={n.own.trim() ? '' : void 0}>
            <NoteArt k="own" />
            <span className="nt-q">Anything in your own words</span>
            <textarea
              value={n.own}
              onChange={(e) => save({ ...n, own: e.target.value.slice(0, 400) })}
              rows={3}
              dir="auto"
              placeholder="Only if you want to"
              className="w-full rounded-2xl border border-line bg-surface p-4"
            />
          </label>
        </div>
        <div className="nt-stage lg:sticky lg:top-28 lg:self-start">
          <NoteLand />
          <motion.div
            layout={!reduce}
            transition={FLOAT}
            data-no-tr
            dir={lang === 'ur' ? 'rtl' : 'ltr'}
            className={`paper nt-paper relative overflow-hidden ${lang === 'ur' ? 'font-urdu' : ''}`}
          >
            <div className="nt-top">
              <p className="serif text-[1.35rem] leading-snug">{first}</p>
              <NoteArt k="where" />
            </div>
            <AnimatePresence initial={false} mode="popLayout">
              {rows.map(([k, v]) => (
                <motion.div
                  key={k}
                  layout={!reduce}
                  initial={{ opacity: 0, x: reduce ? 0 : lang === 'ur' ? 18 : -18 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ ...FLOAT, opacity: { duration: 0.3 } }}
                  className="mt-4 border-t border-dashed border-[#1d2320]/20 pt-3"
                >
                  <p className="nt-key">{t(k)}</p>
                  <p className="mt-0.5 break-words" dir="auto">
                    {v}
                  </p>
                </motion.div>
              ))}
            </AnimatePresence>
            {!rows.length && (
              <div className="nt-blank" aria-hidden="true">
                <i />
                <i />
                <i />
              </div>
            )}
          </motion.div>
          <div className="nt-cap">
            <button
              type="button"
              disabled={!rows.length}
              className="btn btn-accent disabled:opacity-40"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(text), setCopied(true), setTimeout(() => setCopied(false), 1600)
                } catch {}
              }}
            >
              {copied ? <Check size={16} className="pop-in" aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
              {copied ? 'Copied' : 'Copy the note'}
            </button>
            {rows.length > 0 && (
              <a href={waHref(text)} target="_blank" rel="noopener noreferrer" className="btn btn-ghost no-underline">
                <MessageCircle size={16} aria-hidden="true" />
                WhatsApp
              </a>
            )}
            {rows.length > 0 && (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  save(EMPTY), local.set('care-asks', [])
                }}
              >
                <RotateCcw size={16} aria-hidden="true" />
                Start again
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
