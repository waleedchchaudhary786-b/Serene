import { Suspense, lazy, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useLocation } from 'react-router-dom'
import { AnimatePresence, animate, motionValue, useReducedMotion } from 'motion/react'
import { motion } from '../../utils/loop'
import { ArrowUp, ArrowRight, ChevronLeft, MoreHorizontal, X } from 'lucide-react'
import { CrisisCard } from '../CrisisCard'
import { useHelp } from '../HelpContext'
import { EXHALE, useMedia } from '../../utils/motion'
import type { Msg } from '../../utils/companion'
import { clean } from '../../utils/clean'
import { AI_ON } from '../../services/ai'
import { buzz } from '../../native'
import type { Faq } from '../../data/faq'
import { BotExtras, SaveToHope, SayIt, faqMsgs } from './ChatBits'
import { Waiting } from './Waiting'
import { MatterArt } from '../../sections/sitting/Matters'
import { BuddyFace } from './Face'
import { MoodCheck } from './MoodCheck'
import { KiranNote } from './KiranNote'
import { useFling } from '../../utils/fling'
import { onPractice } from '../../services/practice'
import { BuddyName } from './BuddyName'
import { isNightNow, nameFor, useBuddyName } from '../../services/buddyName'
import { setMood, useMood, flashFace } from '../../services/buddyMood'
import { useTheme } from '../../theme/ThemeProvider'

export { BuddyFace }

// the answers and the common questions arrive with the first hello, not with every page
const loadFaq = () => import('./FaqBrowser'), loadReply = () => import('../../utils/companion')
const FaqBrowser = lazy(() => loadFaq().then((m) => ({ default: m.FaqBrowser })))

const FACE = 92
const hello = (): Msg => ({ id: 'hello', from: 'bot', text: `Hi, I’m ${nameFor(isNightNow()).name}. I’m here to listen, or you can pick a common question below. ${AI_ON ? 'I’m an AI, not a person.' : 'I’m automated, not a person.'}` })
const STARTERS = ['I can’t sleep and it’s late', 'My mind won’t stop racing', 'I’m stressed about exams', 'Just let me vent']
const SAFE_Q = new Set(['I’m thinking about ending my life. What do I do?', 'I’ve hurt myself. What should I do?'])

export const ResetPane = () => <svg viewBox="0 0 80 92" className="mt-win" aria-hidden="true"><path d="M0 0H80V92H0Z" fill="#e8955a" /><circle cx="40" cy="52" r="27" fill="#f2b47e" /><circle cx="40" cy="52" r="15" fill="#fbe3b0" /><path d="M0 62C18 50 36 58 50 60S72 58 80 52V92H0Z" fill="#4e7565" /><path d="M0 78C22 66 46 74 80 68V92H0Z" fill="#2f5d50" /></svg>

/** A small chat that lives in the corner of every page, beside the back-to-top button. */
export function ChatBuddy() {
  const { pathname } = useLocation()
  const who = useBuddyName()
  const [open, setOpen] = useState(false)
  const [hover, setHover] = useState(false)
  const [msgs, setMsgs] = useState<Msg[]>(() => { try { return JSON.parse(sessionStorage.getItem('sukoon-buddy') || '') as Msg[] } catch { return [hello()] } })
  const [text, setText] = useState('')
  const [thinking, setThinking] = useState(false)
  const [stream, setStream] = useState<string | null>(null)
  const mood = useMood()
  const crisis = mood.crisis
  const setCrisis = (v: boolean) => setMood({ crisis: v })
  const [faq, setFaq] = useState(false), [menu, setMenu] = useState(false)
  // three places in the chat: the first screen, the conversation, and the common questions. Back always leads to the one before.
  const [home, setHome] = useState(() => msgs.length < 2), [asked, setAsked] = useState<'home' | 'chat'>('home')
  const memo = useRef({ k: 'feel', y: 0 }), streamed = useRef(false), fresh = useRef(''), last = msgs[msgs.length - 1]
  const talking = !home
  const mark = (id?: string) => { fresh.current = id ?? ''; setTimeout(() => { fresh.current = '' }, 1300) }
  const goQuestions = () => { setAsked(home ? 'home' : 'chat'); setFaq(true); setMenu(false); buzz('tick') }
  const goBack = () => { if (faq) { setFaq(false); setHome(asked === 'home') } else if (last?.faq) { setAsked('home'); setFaq(true) } else setHome(true); setMenu(false); buzz('tick') }
  const lastBot = [...msgs].reverse().find((m) => m.from === 'bot')?.id
  const list = useRef<HTMLDivElement>(null), input = useRef<HTMLTextAreaElement>(null), room = useRef<HTMLDivElement>(null)
  const help = useHelp(), night = useTheme().theme === 'night', still = useReducedMotion(), phone = useMedia('(max-width: 639px)'), short = useMedia('(max-height: 640px)')

  /* The companion itself carries the chat open and shut: the small sun in the corner lifts off, arcs over and rises behind
     the chat's hills, and sinks back into its corner when you are done. One face flies on top of everything while the panel
     slides (phones) or opens out as a circle of light (larger screens) underneath it. A second tap mid-flight turns it round. */
  const seat = useRef<HTMLSpanElement>(null), sky = useRef<HTMLSpanElement>(null)
  const [at] = useState(() => ({ x: motionValue(0), y: motionValue(0), scale: motionValue(1) }))
  const [flying, setFlying] = useState(false)
  const [spot, setSpot] = useState({ x: 360, y: 600 })
  const trip = useRef(0)
  const [met, setMet] = useState(() => { try { return !!sessionStorage.getItem('sukoon-buddy-met') } catch { return false } })
  const middle = (el: Element) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, s: r.width / FACE } }
  const fly = (to: { x: number; y: number; s: number }, up: boolean, then?: () => void) => {
    const n = ++trip.current, d = up ? 0.68 : 0.5
    animate(at.x, to.x, { duration: d, ease: up ? [0.45, 0, 0.2, 1] : [0.5, 0, 0.3, 1] })
    animate(at.scale, to.s, { duration: d, ease: EXHALE })
    animate(at.y, to.y, { duration: d, ease: up ? [0.16, 0.9, 0.3, 1] : [0.55, 0, 0.7, 0.6] }).then(() => { if (trip.current === n) { show(true); setFlying(false); then?.() } })
  }
  // set by hand, because the panel no longer listens to React once it is on its way out
  const show = (on: boolean) => { if (sky.current) sky.current.style.visibility = on ? '' : 'hidden' }
  const start = (el: Element | null) => { if (flying || !el) return; const m = middle(el); at.x.set(m.x); at.y.set(m.y); at.scale.set(m.s) }
  const openChat = () => {
    if (open) return
    if (seat.current) { const m = middle(seat.current); setSpot({ x: m.x, y: m.y }) }
    if (!still) { start(seat.current); setFlying(true) }
    setDoze(false); setMenu(false); setFaq(false); setHome(msgs.length < 2); setOpen(true); setMet(true); buzz('snap'); try { sessionStorage.setItem('sukoon-buddy-met', '1') } catch { /* private mode */ }
  }
  const closeChat = () => {
    if (!open) return
    if (!still && seat.current) { start(sky.current); show(false); setFlying(true); fly(middle(seat.current), false, () => setHop(true)) }
    setMenu(false); setOpen(false); buzz('tick'); if (room.current?.contains(document.activeElement)) button.current?.focus({ preventScroll: true })
  }
  const button = useRef<HTMLButtonElement>(null)
  const away = useFling<HTMLDivElement>(['down'], closeChat, 90)
  // where the sun belongs is read from the layout, so it is right even while the panel is still on its way in
  useLayoutEffect(() => {
    if (!open || still || !sky.current || !room.current) return
    show(false)
    let x = sky.current.offsetWidth / 2, y = sky.current.offsetHeight / 2, el: HTMLElement | null = sky.current
    while (el && el !== room.current) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent as HTMLElement | null }
    fly({ x: x + room.current.offsetLeft, y: y + room.current.offsetTop, s: sky.current.offsetWidth / FACE }, true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])
  // Kiran hops when you finish a practice, and dozes off if the page is left alone for a while
  const [hop, setHop] = useState(false)
  const [doze, setDoze] = useState(false)
  useEffect(() => onPractice(() => { setHop(true); flashFace('joy', 2000) }), [])
  useEffect(() => {
    let t = 0, dozing = false
    const sleep = () => { dozing = true; setDoze(true) }
    const wake = () => {
      clearTimeout(t); t = window.setTimeout(sleep, 50000)
      if (dozing) { dozing = false; setDoze(false); flashFace('surprised', 700) }
    }
    const evs = ['pointermove', 'pointerdown', 'keydown', 'scroll', 'touchstart'] as const
    evs.forEach((e) => addEventListener(e, wake, { passive: true }))
    wake()
    return () => { clearTimeout(t); evs.forEach((e) => removeEventListener(e, wake)) }
  }, [])
  useEffect(() => { try { sessionStorage.setItem('sukoon-buddy', JSON.stringify(msgs.slice(-30))) } catch { /* private mode */ } }, [msgs])
  /* A new answer is shown from its first line: what you wrote moves to the top and the reply is read downwards from there. */
  const tail = useRef<HTMLDivElement>(null), shown = useRef(0)
  useLayoutEffect(() => {
    const box = list.current, end = tail.current; if (!box || !end) return
    const mine = box.querySelectorAll<HTMLElement>('[data-me]'), all = box.querySelectorAll<HTMLElement>('[data-msg]'), top = mine[mine.length - 1] ?? all[all.length - 1]
    if (!top) return
    end.style.height = `${Math.max(0, box.clientHeight - (end.offsetTop - top.offsetTop) - 28)}px`
    if (shown.current === msgs.length && stream !== null) return
    box.scrollTo({ top: top.offsetTop - 16, behavior: shown.current && !still ? 'smooth' : 'instant' }); shown.current = msgs.length
  }, [msgs, thinking, stream, open, faq, home, still])
  useEffect(() => { if (!open || home) shown.current = 0 }, [open, home])
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { closeChat() }, [pathname])
  // the box grows with what you write
  useLayoutEffect(() => { const t = input.current; if (t) { t.style.height = 'auto'; t.style.height = `${Math.min(t.scrollHeight, 128)}px` } }, [text, open, faq])
  useEffect(() => {
    if (!open) return
    const f = document.documentElement.classList.contains('touch') ? 0 : window.setTimeout(() => input.current?.focus({ preventScroll: true }), 720)
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape' && !document.querySelector('dialog[open]')) closeChat() }
    // phones: the keyboard covers part of the screen, so the chat sits on top of it
    const vv = window.visualViewport, fit = () => { const kb = Math.max(0, Math.round(innerHeight - (vv?.height ?? innerHeight) - (vv?.offsetTop ?? 0))); room.current?.style.setProperty('--kb', `${kb}px`); room.current?.toggleAttribute('data-typing', kb > 120) }
    fit(); addEventListener('keydown', k); vv?.addEventListener('resize', fit); vv?.addEventListener('scroll', fit)
    return () => { clearTimeout(f); removeEventListener('keydown', k); vv?.removeEventListener('resize', fit); vv?.removeEventListener('scroll', fit) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])
  if (pathname === '/companion' || pathname === '/safe') return null

  const send = async (raw: string) => {
    const t = raw.trim(); if (!t || thinking) return
    const mine: Msg = { id: crypto.randomUUID(), from: 'me', text: clean(t).text } // swear words are hidden on screen; the safety check in reply() still reads what was typed
    setMsgs((m) => [...m, mine]); setText(''); setThinking(true); setFaq(false); setHome(false); streamed.current = false
    const { reply } = await loadReply()
    const r = await reply(msgs, t, crisis, (p) => { streamed.current = true; setThinking(false); setStream(p) })
    if (r.crisis) setCrisis(true)
    if (/i.?m (safe|okay|ok now)|(main|mein|mai) (ab )?(mehfooz|mehfuz) h/i.test(t)) setCrisis(false)
    if (r.mode === 'local') await new Promise((res) => setTimeout(res, r.crisis ? 300 : 1500))
    setThinking(false); setStream(null); if (!streamed.current) mark(r.id); setMsgs((m) => [...m, r]); buzz('tick'); if (!r.crisis) flashFace('surprised', 900)
  }
  const ask = (f: Faq) => { const pair = faqMsgs(f); mark(pair[1].id); setMsgs((m) => [...m, ...pair]); setFaq(false); setHome(false); setAsked('home'); if (SAFE_Q.has(f.q)) setCrisis(true); buzz('tick') }

  // after the arrival check-in, "Talk to me" opens the chat with a reply that picks up from what they chose
  const talkFrom = (said: string) => {
    setMsgs((m) => [...m, { id: crypto.randomUUID(), from: 'bot', text: `You said you’re feeling ${said}. I’m listening. What’s been going on?` }])
    openChat(); setHome(false)
  }

  const again = () => { setMsgs([hello()]); setCrisis(false); setMenu(false); setFaq(false); setHome(true); buzz('tick') }
  const far = Math.ceil(Math.hypot(innerWidth, innerHeight)), box = { w: Math.min(400, innerWidth - 48), h: Math.min(640, innerHeight - 112) }
  const ring = `${Math.round(spot.x - (innerWidth - 24 - box.w))}px ${Math.round(spot.y - (innerHeight - 24 - box.h))}px`
  const way = still
    ? { shut: { opacity: 0, transition: { duration: 0.15 } }, open: { opacity: 1, transition: { duration: 0.2 } } }
    : phone
      ? { shut: { transform: 'translateY(105%)', transition: { duration: 0.42, ease: [0.5, 0, 0.75, 0.3] as const } }, open: { transform: 'translateY(0%)', transition: { duration: 0.62, ease: [0.2, 0.9, 0.25, 1] as const } } }
      : { shut: { clipPath: `circle(0px at ${ring})`, transition: { duration: 0.46, ease: [0.5, 0, 0.3, 1] as const } }, open: { clipPath: `circle(${far}px at ${ring})`, transition: { duration: 0.95, ease: [0.4, 0, 0.3, 1] as const } } }
  // what is inside waits for the sun to be on its way, then settles in from the top down
  const calm = { shut: { opacity: 0, transition: { duration: 0.12 } }, open: { opacity: 1, transition: { delay: still ? 0 : 0.2, duration: 0.3 } } }
  const group = { shut: {}, open: { transition: { delayChildren: still ? 0 : 0.28, staggerChildren: 0.05 } } }
  const each = { shut: { opacity: 0, y: still ? 0 : 14 }, open: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EXHALE } } }

  return (
    <>
      <MoodCheck chatOpen={open} onTalk={talkFrom} />
      <span className="buddy-seat relative" data-open={open || flying || undefined} data-away={open || undefined}>
      <KiranNote chatOpen={open} />
      <motion.span className="block" animate={hop ? { y: [0, -16, 0, -6, 0] } : { y: 0 }} transition={{ duration: 0.8, ease: 'easeOut' }} onAnimationComplete={() => setHop(false)}>
      <motion.button layout type="button" ref={button} onClick={() => (open ? closeChat() : openChat())} aria-expanded={open} aria-controls="buddy-panel"
        aria-label={open ? 'Close the chat' : `Chat with ${who.name}, the Serene companion`} onPointerEnter={() => { setHover(true); loadFaq(); loadReply() }} onPointerLeave={() => setHover(false)}
        initial={{ opacity: 0, scale: 0.6, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} whileHover={{ y: -4 }} whileTap={{ scale: 0.92 }}
        transition={{ layout: { duration: 0.5, ease: EXHALE }, default: { duration: 0.6, ease: EXHALE, delay: 0.8 } }}
        className="relative grid h-14 w-14 place-items-center rounded-full border border-line bg-surface/85 shadow-[0_14px_40px_-16px_rgba(20,25,22,0.45)] backdrop-blur-md">
        <span ref={seat} className="block" style={{ visibility: open || flying ? 'hidden' : undefined }}><BuddyFace size={44} hover={hover && !open} thinking={thinking} force={doze && !open && !hover ? 'sleepy' : undefined} /></span>
        <AnimatePresence>
          {!open && !met && msgs.length === 1 && (
            <motion.span initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0 }} transition={{ delay: 2.5, type: 'spring', stiffness: 300, damping: 18 }}
              className="absolute -top-1 -right-1 grid size-5 place-items-center rounded-full bg-accent font-mono text-[0.6rem] text-on-accent">1</motion.span>
          )}
        </AnimatePresence>
      </motion.button>
      </motion.span>
      </span>

      {createPortal(<>
      <AnimatePresence>
        {open && phone && <motion.div key="dim" className="cb-dim" aria-hidden="true" onClick={closeChat} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }} />}
        {open && (
          <motion.div key="chat" ref={(el) => { away.ref.current = el; room.current = el }} id="buddy-panel" role="dialog" aria-label={`${who.name}, the Serene companion`} data-lenis-prevent
            className="cb" data-talking={talking || faq || short || undefined} data-night={night || undefined} data-crisis={crisis || undefined} data-busy={thinking || stream !== null || undefined} data-back={talking || faq || undefined} initial="shut" animate="open" exit="shut" variants={way}>
            <div className="cb-top" {...away.drag}>
              <span className="cb-halo" aria-hidden="true" />
              {night && <svg className="cb-stars" viewBox="0 0 400 120" preserveAspectRatio="xMidYMin slice" aria-hidden="true">{[[34, 84], [88, 104], [142, 70], [262, 78], [318, 98], [368, 72], [296, 58], [112, 52]].map(([x, y], i) => <circle key={x} cx={x} cy={y} r={i % 3 ? 1.1 : 1.7} />)}</svg>}
              <svg className="cb-hills" viewBox="0 0 400 64" preserveAspectRatio="none" aria-hidden="true"><path className="cb-h1" d="M0 26C52 6 104 8 160 24S292 40 332 20S384 8 400 12V64H0Z" /></svg>
              <span ref={sky} className="cb-sun"><BuddyFace size={FACE} thinking={thinking || stream !== null} listening={!!text.trim()} sad={crisis} /></span>
              <svg className="cb-hills cb-near" viewBox="0 0 400 64" preserveAspectRatio="none" aria-hidden="true"><path d="M0 50C70 34 132 36 204 46S338 54 400 40V65H0Z" /></svg>
              <motion.div className="cb-bar" variants={calm}>
                {(talking || faq) && <button type="button" data-nodrag onClick={goBack} aria-label={faq && asked === 'chat' ? 'Back to the conversation' : last?.faq && !faq ? 'Back to the questions' : 'Back to the start'} className="cb-ib cb-bk"><ChevronLeft size={22} /></button>}
                <div className="cb-who"><BuddyName who={who} className="text-[1.1rem]" /><p>{AI_ON ? 'AI, not a person' : 'Automated, not a person'}</p></div>
                <button type="button" data-nodrag onClick={() => { setMenu((m) => !m); buzz('tick') }} aria-expanded={menu} aria-label="More" className="cb-ib"><MoreHorizontal size={20} /></button>
                <button type="button" data-nodrag onClick={closeChat} aria-label="Close the chat" className="cb-ib"><X size={20} /></button>
              </motion.div>
            </div>
            <AnimatePresence>
              {menu && (
                <motion.div key="more" className="cb-menu" initial={{ opacity: 0, transform: 'translateY(-6px) scale(.96)' }} animate={{ opacity: 1, transform: 'translateY(0px) scale(1)' }} exit={{ opacity: 0, transition: { duration: 0.12 } }} transition={{ duration: 0.28, ease: EXHALE }}>
                  <button type="button" onClick={goQuestions}>Common questions</button>
                  <Link to="/companion" state={{ carry: true }}>Open the full page</Link>
                  {msgs.length > 1 && <button type="button" onClick={again}>Start again</button>}
                </motion.div>
              )}
            </AnimatePresence>
            <motion.div className="cb-body" variants={calm} onPointerDown={() => menu && setMenu(false)}>
              <div className="cb-chat" inert={faq}>
                <div ref={list} className="cb-list thin-scrollbar" aria-live="polite">
                  {!talking && (
                    <motion.div className="cb-hi" variants={group}>
                      <motion.h2 variants={each}>What’s on your mind?</motion.h2>
                      <motion.p variants={each}>Write in English, Urdu or Roman Urdu.</motion.p>
                      {msgs.length > 1 && <motion.button type="button" variants={each} onClick={() => { setHome(false); buzz('tick') }} className="cb-on">Carry on where we left off<ArrowRight size={15} aria-hidden="true" /></motion.button>}
                      <div className="cb-start">{STARTERS.map((q) => <motion.button key={q} type="button" variants={each} whileTap={{ scale: 0.96 }} onClick={() => send(q)}>{q}</motion.button>)}</div>
                      <motion.div variants={each} className="cb-ways">
                        <button type="button" onClick={goQuestions}><span className="cb-pane"><MatterArt k="learn" /></span>Common questions</button>
                        <button type="button" onClick={help.reset}><span className="cb-pane"><ResetPane /></span>One-minute reset</button>
                        <button type="button" onClick={help.open}><span className="cb-pane"><MatterArt k="friends" /></span>Talk to a person</button>
                      </motion.div>
                    </motion.div>
                  )}
                  {talking && msgs.map((m) => m.id !== 'hello' && (
                    <motion.div key={m.id} data-msg data-me={m.from === 'me' || undefined} className={m.from === 'me' ? 'cb-me' : 'cb-it'} data-new={m.id === fresh.current || undefined}
                      initial={shown.current ? { opacity: 0, y: still ? 0 : m.from === 'me' ? 26 : 10 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EXHALE }}>
                      <p className="cb-say" dir={m.from === 'me' ? 'auto' : undefined}>{m.text}</p>
                      {m.crisis && <div className="cb-crisis"><CrisisCard compact /></div>}
                      {m.from === 'bot' && <BotExtras m={m.id === lastBot ? m : { ...m, chips: undefined }} onSay={send} small />}
                      {m.id === lastBot && !m.crisis && !thinking && (
                        <div className="cb-act">
                          {m.faq && <button type="button" onClick={goBack} className="cb-more"><ChevronLeft size={16} aria-hidden="true" />More questions</button>}
                          <SayIt key={m.id} /><SaveToHope key={`k${m.id}`} text={m.text} />
                        </div>
                      )}
                    </motion.div>
                  ))}
                  {stream !== null && <div className="cb-it"><p className="cb-say">{stream}<i className="cb-caret" aria-hidden="true" /></p></div>}
                  {thinking && <Waiting />}
                  <div ref={tail} aria-hidden="true" />
                </div>
                {crisis && !msgs[msgs.length - 1]?.crisis && !thinking && <div className="cb-now"><span>Want to talk to a person?</span><button type="button" onClick={help.open} className="btn btn-alert">Help now</button></div>}
                <form onSubmit={(e) => { e.preventDefault(); send(text) }} className="cb-form" data-on={text.trim() ? '' : undefined}>
                  <textarea ref={input} value={text} onChange={(e) => setText(e.target.value)} rows={1} placeholder="Type how you feel…" aria-label="Your message"
                    onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(text) } }} />
                  <button type="submit" disabled={!text.trim() || thinking} aria-label="Send"><ArrowUp size={19} /></button>
                </form>
              </div>
              <AnimatePresence>
                {faq && (
                  <motion.div key="faq" className="cb-faq" initial={{ opacity: 0, x: still ? 0 : 36 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: still ? 0 : 36, transition: { duration: 0.22 } }} transition={{ duration: 0.42, ease: EXHALE }}>
                    <h2 className="cb-qh">Common questions</h2>
                    <Suspense fallback={<div className="h-40" />}><FaqBrowser onAsk={ask} compact memo={memo.current} read={new Set(msgs.filter((m) => m.from === 'me').map((m) => m.text))} /></Suspense>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {flying && <motion.span className="cb-fly" aria-hidden="true" style={at}><BuddyFace size={FACE} still happy /></motion.span>}
      </>, document.body)}
    </>
  )
}
