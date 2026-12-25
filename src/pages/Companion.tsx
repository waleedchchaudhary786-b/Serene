import { MeetKiran } from '../components/chat/MeetKiran'
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence } from 'motion/react'
import { motion } from '../utils/loop'
import { Link, useLocation } from 'react-router-dom'
import { ArrowUp, ShieldCheck, Trash2, Heart, Phone } from 'lucide-react'
import { local } from '../services/store'
import { TALK } from '../data/helplines'
import { openStatus } from '../services/care'
import { buzz } from '../native'
import { CrisisCard } from '../components/CrisisCard'
import { EXHALE, FLOAT } from '../utils/motion'
import { BotExtras, faqMsgs } from '../components/chat/ChatBits'
import { FaqBrowser } from '../components/chat/FaqBrowser'
import { HelpCircle } from 'lucide-react'
import { BuddyFace } from '../components/chat/Face'
import { LivelyFace } from '../components/chat/LivelyFace'
import { BuddyName } from '../components/chat/BuddyName'
import { useBuddyName } from '../services/buddyName'
import { setMood, useMood, flashFace } from '../services/buddyMood'
import { aiMode, openingMessage, reply, type Msg } from '../utils/companion'

const FAQ_SAFE = new Set(['I’m thinking about ending my life. What do I do?', 'I’ve hurt myself. What should I do?'])
const TOPICS = ['sleep', 'worry', 'studies', 'family', 'loneliness', 'feeling low', 'anger', 'relationships', 'health']
const WORD = ['Peaceful', 'Calm', 'Fairly calm', 'Okay', 'Okay-ish', 'Up and down', 'Heavy', 'Heavy', 'Really heavy', 'Very hard', 'Unbearable']

const ASK_ART = [
  'M24 25a3 3 0 1 1 3-4c2 5-3 9-8 7-6-2-7-10-2-14 7-5 17-1 18 8 1 8-5 14-12 15',
  'M32 29A12 12 0 1 1 20 12a10 10 0 0 0 12 17ZM34 12v5M31.500 14.500h5',
  'M9 30h30M16 30a8 8 0 0 1 16 0M24 15v3M13 20l2 2M35 20l-2 2M15 36h18M20 41h8',
  'M10 21h17a5 5 0 1 0-5-5M10 27h24a5 5 0 1 1-5 5M10 33h10',
]

function Hills() {
  return (
    <svg className="kc-land" viewBox="0 0 800 120" preserveAspectRatio="none" aria-hidden>
      <path className="kc-far" d="M0 78C120 46 230 52 350 66S590 8 800 40V120H0Z" />
      <path className="kc-near" d="M0 98C150 74 290 92 430 92S670 48 800 72V120H0Z" />
    </svg>
  )
}



/** Before talking: how heavy it feels, 0 to 10, and what it is about. The companion keeps it in mind. */
function CheckInCard({ onStart }: any) {
  let start = useMood().level,
    [level, setLevel] = useState(start === null ? 5 : Math.round(start)),
    [topics, setTopics] = useState<any>([])
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.7, ease: EXHALE }} className="card kc-card mt-6">
      <div>
        <label className="block">
          <span className="kc-now">
            <BuddyFace size={72} level={level} />
            <span className="kc-said">
              <span className="label">
                {'how heavy does it feel right now · '}
                {level}/10
              </span>
              <AnimatePresence mode="wait">
                <motion.span key={WORD[level]} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} className="serif kc-word">
                  {WORD[level]}
                </motion.span>
              </AnimatePresence>
            </span>
          </span>
          <span className="kc-slide" style={{ '--at': level / 10 } as any}>
            <span className="kc-track" aria-hidden />
            <span className="kc-sun" aria-hidden />
            <input
              type="range"
              data-noswipe
              min={0}
              max={10}
              value={level}
              onChange={(e) => {
                setLevel(+e.target.value), setMood({ level: +e.target.value }), buzz('tick')
              }}
              className="kc-range"
            />
          </span>
        </label>
      </div>
      <p className="label mt-4">what is it mostly about? pick any</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {TOPICS.map((t) => {
          let on = topics.includes(t)
          return (
            <motion.button
              key={t}
              type="button"
              whileTap={{ scale: 0.94 }}
              aria-pressed={on}
              onClick={() => setTopics((x: any) => (on ? x.filter((y: any) => y !== t) : [...x, t].slice(-4)))}
              className={`tap rounded-full border px-3.5 text-[0.9rem] transition-colors duration-300 ${on ? 'border-accent bg-accent text-on-accent' : 'border-line bg-surface'}`}
            >
              {t}
            </motion.button>
          )
        })}
      </div>
      <button type="button" onClick={() => onStart({ level, topics })} className="btn btn-accent mt-4">
        Start talking
      </button>
    </motion.div>
  )
}

/** When it is very heavy, a person may help more than a chat. Shows who is open now, in Pakistan time. */
function HumanBar() {
  const open = TALK.filter((h) => h.tel).map((h) => ({ h, st: openStatus(h.id) })).filter((x) => x.st?.open)
  return (
    <motion.div initial={{ opacity: 0, y: -8, height: 0 }} animate={{ opacity: 1, y: 0, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.6, ease: EXHALE }} className="overflow-hidden">
      <div className="mt-2 flex flex-wrap items-center gap-2 rounded-2xl border border-alert/40 bg-[color-mix(in_srgb,var(--alert)_12%,var(--surface))] px-4 py-3 text-[0.9rem]">
        <span className="flex-1 min-w-[12rem]"><strong>A person might help more right now.</strong> {open.length ? 'These are open now.' : 'Counselling lines are closed at this hour; 1122 is always there.'}</span>
        {open.slice(0, 2).map(({ h }) => <a key={h.id} href={`tel:${h.tel}`} className="btn btn-exit h-10 px-3 text-[0.85rem] no-underline"><Phone size={14} />{h.name.split(' ')[0]}</a>)}
        <Link to="/safe" className="btn h-10 bg-[#0f1514] px-3 text-[0.85rem] text-[#ece6d2] no-underline">I’m not safe</Link>
      </div>
    </motion.div>
  )
}

function SaveToHope({ text }: { text: string }) {
  const [saved, setSaved] = useState(false)
  return (
    <button type="button" aria-label="Keep this in my hope box" title="Keep this in my hope box" onClick={() => {
      if (saved) return
      const items = local.get<{ id: string; kind: string; text: string }[]>('hope-box', [])
      local.set('hope-box', [{ id: crypto.randomUUID(), kind: 'words', text }, ...items]); setSaved(true); buzz('done')
    }} className="tap inline-flex items-center gap-1.5 rounded-full px-2 text-[0.78rem] text-muted hover:text-accent">
      <motion.span animate={saved ? { scale: [1, 1.5, 1] } : {}} transition={{ duration: 0.5 }} className="inline-flex"><Heart size={14} fill={saved ? 'currentColor' : 'none'} className={saved ? 'text-alert' : ''} /></motion.span>
      {saved ? 'In your hope box' : 'Keep'}
    </button>
  )
}

const STARTERS = ['My mind won’t stop racing', 'I can’t sleep and it’s late', 'I feel completely exhausted', 'Just let me vent']


export default function Companion() {
  let who = useBuddyName(),
    // coming from the small chat in the corner, the conversation comes along
    carried = (useLocation().state as { carry?: boolean } | null)?.carry,
    [msgs, setMsgs] = useState<Msg[]>(() => {
      if (carried) try { const m = JSON.parse(sessionStorage.getItem('sukoon-buddy') || '[]') as Msg[]; if (m.length > 1) return m } catch { /* private mode */ }
      return [openingMessage()]
    }),
    [text, setText] = useState(''),
    [thinking, setThinking] = useState(false),
    crisis = useMood().crisis,
    setCrisis = (v: any) => setMood({ crisis: v }),
    end = useRef<any>(null),
    [mode, setMode] = useState<any>(null),
    [stream, setStream] = useState<any>(null),
    [checkin, setCheckin] = useState<any>(null),
    [faqOpen, setFaqOpen] = useState(false),
    [meet, setMeet] = useState(false),
    lastBot = [...msgs].reverse().find((m) => m.from === 'bot')?.id,
    ask = (f: any) => {
      setMsgs((m) => [...m, ...faqMsgs(f)]), setFaqOpen(false), FAQ_SAFE.has(f.q) && setCrisis(true)
    }
  ;useEffect(() => {
    aiMode().then(setMode)
  }, []),
    useEffect(() => {
      let last = msgs.at(-1)
      last?.crisis && !thinking
        ? document.getElementById(`m-${last.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        : end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
    }, [msgs, thinking])
  let send = async (raw: any, ci = checkin) => {
    let t = raw.trim()
    if (!t || thinking) return
    let mine: any = { id: crypto.randomUUID(), from: 'me', text: t },
      hist = [...msgs, mine]
    setMsgs(hist), setText(''), setThinking(true)
    let started = performance.now(),
      r = await reply(
        msgs,
        t,
        crisis,
        (partial) => {
          setThinking(false), setStream(partial)
        },
        ci
      )
    r.crisis && setCrisis(true),
      /i.?m safe/i.test(t) && setCrisis(false),
      r.mode === 'local' && (await new Promise((res) => setTimeout(res, Math.max(0, (r.crisis ? 400 : 900 + Math.min(r.text.length * 12, 1600)) - (performance.now() - started))))),
      setMode((m: any) => (m === 'local' || r.mode !== 'local' ? r.mode : m)),
      setThinking(false),
      setStream(null),
      setMsgs((m) => [...m, r]),
      r.crisis || flashFace('surprised', 900)
  }
  return (
    <section className="relative mx-auto flex min-h-[100svh] max-w-[52rem] flex-col px-4 pt-24 pb-6 sm:pt-28">
      <motion.div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10"
        animate={{ opacity: [0.5, 0.8, 0.5] }}
        transition={{ duration: 12, repeat: Infinity }}
        style={{
          background:
            'radial-gradient(60% 40% at 50% 10%, color-mix(in oklab, var(--peach) 35%, transparent), transparent), radial-gradient(50% 40% at 80% 90%, color-mix(in oklab, var(--accent) 18%, transparent), transparent)',
        }}
      />
      <div className="sticky top-[4.6rem] z-20 sm:top-[5.4rem]">
        <div className="flex items-start gap-3 rounded-2xl border border-line bg-surface/90 px-4 py-3 text-[0.88rem] backdrop-blur-md">
          <ShieldCheck size={18} className="mt-0.5 shrink-0 text-accent" aria-hidden />
          <p>
            <strong>I am an automated reflective listening companion, not a therapist, doctor or emergency service.</strong>{' '}
            {mode === 'claude' || mode === 'endpoint' ? 'Replies are written by AI and may get things wrong. Messages are not stored by Serene.' : 'Your messages are not saved.'}
            {' If you are in danger, '}
            <Link to="/helplines" className="font-semibold text-exit-ink">
              call a helpline
            </Link>
            .
          </p>
        </div>
        <AnimatePresence>{(crisis || (checkin?.level ?? 0) >= 7) && !msgs.at(-1)?.crisis && <HumanBar />}</AnimatePresence>
      </div>
      <div className="kc-hero" data-small={msgs.length > 1 ? '' : void 0}>
        <Hills />
        <div className="kc-arch">
          <LivelyFace size={msgs.length > 1 ? 68 : 132} thinking={thinking || stream !== null} listening={!!text.trim()} />
        </div>
        <div className="kc-text">
          <BuddyName who={who} as="h1" className="kc-name" />
          <p className="label mt-1">
            {'serene companion · '}
            {thinking ? 'thinking…' : stream === null ? (mode === 'claude' || mode === 'endpoint' ? 'ai · here and listening' : 'here and listening') : 'writing…'}
          </p>
          <div className="kc-acts">
            <button type="button" onClick={() => setMeet(true)} className="kc-pill">{`Meet ${who.name}`}</button>
            <button
              type="button"
              onClick={() => {
                setMsgs([openingMessage()]), setMood({ crisis: false, level: null }), setCheckin(null)
              }}
              className="kc-pill"
            >
              <Trash2 size={15} aria-hidden />
              Clear
            </button>
          </div>
        </div>
      </div>
      <div className="mt-6 flex-1 space-y-4" aria-live="polite">
        <AnimatePresence initial={false}>
          {msgs.map((m) => (
            <motion.div
              key={m.id}
              id={`m-${m.id}`}
              layout
              initial={{ opacity: 0, y: 22, scale: 0.88 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ ...FLOAT, opacity: { duration: 0.25 } }}
              style={{ originX: +(m.from === 'me'), originY: 1 }}
              className={`flex scroll-mt-52 items-start gap-2.5 ${m.from === 'me' ? 'justify-end' : 'justify-start'}`}
            >
              {m.from === 'bot' &&
                (m.id === lastBot ? (
                  <motion.span layoutId="bot-face" className="mt-1.5 shrink-0">
                    <BuddyFace size={32} sad={!!m.crisis} />
                  </motion.span>
                ) : (
                  <span className="w-[30px] shrink-0" />
                ))}
              <div className={`max-w-[85%] ${m.from === 'me' ? '' : 'w-full sm:w-auto'}`}>
                <p
                  className={`rounded-[1.4rem] px-5 py-3.5 text-[1.03rem] leading-relaxed ${
                    m.from === 'me' ? 'rounded-br-md bg-accent text-on-accent' : 'rounded-bl-md border border-line bg-surface'
                  }`}
                >
                  {m.text}
                </p>
                {m.from === 'bot' && m.id !== 'hello' && !m.crisis && (
                  <div className="mt-1">
                    <SaveToHope text={m.text} />
                  </div>
                )}
                {m.crisis && (
                  <div className="mt-3">
                    <CrisisCard />
                  </div>
                )}
                {m.from === 'bot' && <BotExtras m={m} onSay={send} />}
              </div>
            </motion.div>
          ))}
          {stream !== null && (
            <motion.div key={'stream'} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex justify-start">
              <p className="max-w-[85%] rounded-[1.4rem] rounded-bl-md border border-line bg-surface px-5 py-3.5 text-[1.03rem] leading-relaxed">
                {stream}
                <motion.span
                  className="ml-0.5 inline-block h-4 w-1.5 translate-y-0.5 rounded-sm bg-accent"
                  animate={{ opacity: [1, 0, 1] }}
                  transition={{ duration: 0.9, repeat: Infinity }}
                />
              </p>
            </motion.div>
          )}
          {thinking && (
            <motion.div key={'typing'} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-end gap-2.5">
              <BuddyFace size={32} thinking />
              <div className="flex gap-1.5 rounded-[1.4rem] rounded-bl-md border border-line bg-surface px-5 py-4 w-fit">
                {[0, 1, 2].map((k) => (
                  <motion.span
                    key={k}
                    className="h-2 w-2 rounded-full bg-accent"
                    animate={{ y: [0, -5, 0], opacity: [0.4, 1, 0.4] }}
                    transition={{ duration: 1.1, repeat: Infinity, delay: k * 0.18 }}
                  />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={end} className="scroll-mb-44 lg:scroll-mb-32" />
      </div>
      {msgs.length < 2 && !checkin && (
        <CheckInCard
          onStart={(c: any) => {
            setCheckin(c), send(`Right now it feels about ${c.level} out of 10${c.topics.length ? `, mostly about ${c.topics.join(', ')}` : ''}.`, c)
          }}
        />
      )}
      {msgs.length < 3 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="kc-asks">
          {STARTERS.map((s, i) => (
            <motion.button
              key={s}
              type="button"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + i * 0.08, ease: EXHALE }}
              onClick={() => send(s)}
              className="kc-ask"
            >
              <span className="kc-ic" aria-hidden>
                <svg viewBox="0 0 48 48">
                  <path d={ASK_ART[i]} />
                </svg>
              </span>
              <span>{s}</span>
            </motion.button>
          ))}
        </motion.div>
      )}
      {msgs.length < 3 ? (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55, duration: 0.7, ease: EXHALE }} className="card mt-6 p-4 sm:p-5">
          <p className="label mb-3">questions people often ask · answered straight away</p>
          <FaqBrowser onAsk={ask} />
        </motion.div>
      ) : (
        <div className="mt-4">
          <button
            type="button"
            onClick={() => setFaqOpen((o) => !o)}
            aria-expanded={faqOpen}
            className="tap inline-flex items-center gap-1.5 rounded-full px-3 text-[0.88rem] text-muted hover:text-ink"
          >
            <HelpCircle size={15} />
            Common questions
          </button>
          <AnimatePresence>
            {faqOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.45, ease: EXHALE }}
                className="overflow-hidden"
              >
                <div className="card mt-2 p-4">
                  <FaqBrowser onAsk={ask} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault(), send(text)
        }}
        className="sticky bottom-[calc(6.2rem+env(safe-area-inset-bottom))] mt-5 lg:bottom-4"
      >
        <div className="flex items-end gap-2 rounded-[1.6rem] border border-line bg-surface/95 p-2 pl-5 shadow-[0_20px_50px_-30px_rgba(20,25,22,0.5)] backdrop-blur-md focus-within:border-accent">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={1}
            placeholder="In English or Roman Urdu…"
            onKeyDown={(e) => {
              e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), send(text))
            }}
            className="max-h-40 min-h-[44px] flex-1 resize-none bg-transparent py-2.5 placeholder:text-muted/70 focus:outline-none"
          />
          <motion.button
            whileTap={{ scale: 0.92 }}
            type="submit"
            disabled={!text.trim() || thinking}
            aria-label="Send"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-accent text-on-accent disabled:opacity-40"
          >
            <ArrowUp size={19} />
          </motion.button>
        </div>
      </form>
      <MeetKiran open={meet} onClose={() => setMeet(false)} />
    </section>
  )
}
