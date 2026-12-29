import { MeetKiran } from '../components/chat/MeetKiran'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence } from 'motion/react'
import { motion } from '../utils/loop'
import { Link, useLocation } from 'react-router-dom'
import { ArrowUp, ShieldCheck, Trash2, Phone } from 'lucide-react'
import { TALK } from '../data/helplines'
import { openStatus } from '../services/care'
import { buzz } from '../native'
import { CrisisCard } from '../components/CrisisCard'
import { EXHALE } from '../utils/motion'
import { Acts, BotExtras, Say, faqMsgs } from '../components/chat/ChatBits'
import { FaqBrowser } from '../components/chat/FaqBrowser'
import { Waiting } from '../components/chat/Waiting'
import { ResetPane } from '../components/chat/Buddy'
import { MatterArt } from '../sections/sitting/Matters'
import { BuddyFace } from '../components/chat/Face'
import { useHelp } from '../components/HelpContext'
import { useTheme } from '../theme/ThemeProvider'
import { LivelyFace } from '../components/chat/LivelyFace'
import { BuddyName } from '../components/chat/BuddyName'
import { useBuddyName } from '../services/buddyName'
import { setMood, useMood, flashFace } from '../services/buddyMood'
import { aiMode, openingMessage, reply, type Msg } from '../utils/companion'
import { clean } from '../utils/clean'
import { AI_ON } from '../services/ai'

const FAQ_SAFE = new Set(['I’m thinking about ending my life. What do I do?', 'I’ve hurt myself. What should I do?'])
const TOPICS = ['sleep', 'worry', 'studies', 'family', 'loneliness', 'feeling low', 'anger', 'relationships', 'health']
const WORD = ['Peaceful', 'Calm', 'Fairly calm', 'Okay', 'Okay-ish', 'Up and down', 'Heavy', 'Heavy', 'Really heavy', 'Very hard', 'Unbearable']
const UP = { h: { opacity: 0, y: 14 }, s: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EXHALE } } }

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
    input = useRef<HTMLTextAreaElement>(null),
    fresh = useRef(''),
    help = useHelp(),
    night = useTheme().theme === 'night',
    [mode, setMode] = useState<any>(null),
    [stream, setStream] = useState<any>(null),
    [checkin, setCheckin] = useState<any>(null),
    [faqOpen, setFaqOpen] = useState(false),
    [meet, setMeet] = useState(false),
    lastBot = [...msgs].reverse().find((m) => m.from === 'bot')?.id,
    ask = (f: any) => {
      setMsgs((m) => { const pair = faqMsgs(f); fresh.current = pair[1].id; return [...m, ...pair] }), setFaqOpen(false), FAQ_SAFE.has(f.q) && setCrisis(true)
    }
  ;useLayoutEffect(() => { const t = input.current; if (t) { t.style.height = 'auto'; t.style.height = `${Math.min(t.scrollHeight, 160)}px` } }, [text])
  useEffect(() => {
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
    let mine: any = { id: crypto.randomUUID(), from: 'me', text: clean(t).text }, // swear words are hidden on screen; the safety check in reply() still reads what was typed
      hist = [...msgs, mine]
    setMsgs(hist), setText(''), setThinking(true)
    let streamed = false
    let started = performance.now(),
      r = await reply(
        msgs,
        t,
        crisis,
        (partial) => {
          streamed = true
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
      (fresh.current = streamed ? '' : r.id),
      setMsgs((m) => [...m, r]),
      buzz('tick'),
      r.crisis || flashFace('surprised', 900)
  }
  const talking = msgs.length > 1 || thinking
  const clear = () => { setMsgs([openingMessage()]); setMood({ crisis: false, level: null }); setCheckin(null); setFaqOpen(false); buzz('tick') }
  return (
    <section className="cp" data-talking={talking || undefined} data-night={night || undefined} data-crisis={crisis || undefined} data-busy={thinking || stream !== null || undefined}>
      <header className="cp-top" data-tone={night || crisis ? 'dark' : 'light'}>
        <span className="cp-halo" aria-hidden="true" />
        {night && <svg className="cb-stars" viewBox="0 0 400 120" preserveAspectRatio="xMidYMin slice" aria-hidden="true">{[[24, 64], [70, 92], [118, 40], [262, 58], [318, 88], [368, 46], [296, 32], [150, 76], [214, 28]].map(([x, y], i) => <circle key={x} cx={x} cy={y} r={i % 3 ? 0.8 : 1.2} />)}</svg>}
        <svg className="cp-hills" viewBox="0 0 1200 160" preserveAspectRatio="none" aria-hidden="true"><path className="cb-h1" d="M0 70C150 20 330 30 500 62S860 100 1000 52S1150 24 1200 36V160H0Z" /></svg>
        <div className="cp-sun"><LivelyFace size={talking ? 84 : 148} thinking={thinking || stream !== null} listening={!!text.trim()} /></div>
        <svg className="cp-hills cp-near" viewBox="0 0 1200 160" preserveAspectRatio="none" aria-hidden="true"><path d="M0 118C210 74 400 84 612 108S1010 132 1200 92V161H0Z" /></svg>
        <div className="cp-who">
          <BuddyName who={who} as="h1" className="cp-name" />
          <p>{AI_ON ? 'AI, not a person' : 'Automated, not a person'}</p>
          <div className="cp-acts">
            <button type="button" onClick={() => setMeet(true)}>{`Meet ${who.name}`}</button>
            {talking && <button type="button" onClick={clear}><Trash2 size={15} aria-hidden />Clear</button>}
          </div>
        </div>
      </header>

      <div className="cp-main">
        <div className="cp-stick"><AnimatePresence>{(crisis || (checkin?.level ?? 0) >= 7) && !msgs.at(-1)?.crisis && <HumanBar />}</AnimatePresence></div>
        <p className="cp-note">
          <ShieldCheck size={17} aria-hidden />
          <span>
            <strong>{AI_ON ? 'I am an AI listener, not a person, therapist, doctor or emergency service.' : 'I am an automated reflective listening companion, not a therapist, doctor or emergency service.'}</strong>{' '}
            {mode === 'claude' || mode === 'endpoint' ? 'Replies are written by AI and may get things wrong. Messages are not stored by Serene.' : 'Your messages are not saved.'}
            {' If you are in danger, '}<Link to="/helplines">call a helpline</Link>.
          </span>
        </p>

        <div className="cp-list" aria-live="polite">
          {msgs.map((m) => (
            <motion.div key={m.id} id={`m-${m.id}`} data-msg className={`scroll-mt-32 ${m.from === 'me' ? 'cb-me' : 'cb-it'}`} data-new={m.id === fresh.current || undefined}
              initial={{ opacity: 0, y: m.from === 'me' ? 26 : 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EXHALE }}>
              <Say m={m} auto={m.id === lastBot} />
              {m.crisis && <div className="mt-3"><CrisisCard /></div>}
              {m.from === 'bot' && <BotExtras m={m.id === lastBot ? m : { ...m, chips: undefined }} onSay={send} />}
              {m.from === 'bot' && m.id !== 'hello' && !m.crisis && <div className="cb-act"><Acts m={m} listen={m.id === lastBot} /></div>}
            </motion.div>
          ))}
          {stream !== null && <div className="cb-it"><p className="cb-say">{stream}<i className="cb-caret" aria-hidden="true" /></p></div>}
          {thinking && <Waiting />}
          <div ref={end} className="scroll-mb-44 lg:scroll-mb-32" />
        </div>

        {!talking && (
          <motion.div initial="h" animate="s" variants={{ h: {}, s: { transition: { delayChildren: 0.35, staggerChildren: 0.07 } } }}>
            <div className="cb-start cp-start">
              {STARTERS.map((s) => <motion.button key={s} type="button" variants={UP} whileTap={{ scale: 0.96 }} onClick={() => send(s)}>{s}</motion.button>)}
            </div>
            <motion.div variants={UP}>
              <CheckInCard onStart={(c: any) => { setCheckin(c); send(`Right now it feels about ${c.level} out of 10${c.topics.length ? `, mostly about ${c.topics.join(', ')}` : ''}.`, c) }} />
            </motion.div>
          </motion.div>
        )}
        <div className="cb-ways cp-ways">
          <button type="button" onClick={() => { setFaqOpen((o) => !o); buzz('tick') }} aria-expanded={faqOpen}><span className="cb-pane"><MatterArt k="learn" /></span>Common questions</button>
          <button type="button" onClick={help.reset}><span className="cb-pane"><ResetPane /></span>One-minute reset</button>
          <button type="button" onClick={help.open}><span className="cb-pane"><MatterArt k="friends" /></span>Talk to a person</button>
        </div>
        <AnimatePresence initial={false}>
          {faqOpen && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.45, ease: EXHALE }} className="overflow-hidden">
              <div className="cp-faq"><h2 className="cb-qh">Common questions</h2><FaqBrowser onAsk={ask} compact read={new Set(msgs.filter((m) => m.from === 'me').map((m) => m.text))} /></div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <form onSubmit={(e) => { e.preventDefault(); send(text) }} className="cp-form" >
        <div className="cb-form" data-on={text.trim() ? '' : undefined}>
          <textarea ref={input} value={text} onChange={(e) => setText(e.target.value)} rows={1} placeholder="In English or Roman Urdu…" aria-label="Your message"
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(text) } }} />
          <button type="submit" disabled={!text.trim() || thinking} aria-label="Send"><ArrowUp size={19} /></button>
        </div>
      </form>
      <MeetKiran open={meet} onClose={() => setMeet(false)} />
    </section>
  )
}
