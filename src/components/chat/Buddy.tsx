import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'motion/react'
import { motion } from '../../utils/loop'
import { ArrowUp, X, Maximize2, HelpCircle } from 'lucide-react'
import { CrisisCard } from '../CrisisCard'
import { EXHALE, FLOAT } from '../../utils/motion'
import type { Msg } from '../../utils/companion'
import { buzz } from '../../native'
import type { Faq } from '../../data/faq'
import { BotExtras, faqMsgs } from './ChatBits'
import { BuddyFace } from './Face'
import { MoodCheck } from './MoodCheck'
import { KiranNote } from './KiranNote'
import { useFling } from '../../utils/fling'
import { onPractice } from '../../services/practice'
import { BuddyName } from './BuddyName'
import { isNightNow, nameFor, useBuddyName } from '../../services/buddyName'
import { setMood, useMood, flashFace } from '../../services/buddyMood'

export { BuddyFace }

// the answers and the common questions arrive with the first hello, not with every page
const loadFaq = () => import('./FaqBrowser'), loadReply = () => import('../../utils/companion')
const FaqBrowser = lazy(() => loadFaq().then((m) => ({ default: m.FaqBrowser })))

const hello = (): Msg => ({ id: 'hello', from: 'bot', text: `Hi, I’m ${nameFor(isNightNow()).name}. I’m here to listen, or you can pick a common question below. I’m automated, not a person.` })
const SAFE_Q = new Set(['I’m thinking about ending my life. What do I do?', 'I’ve hurt myself. What should I do?'])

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
  const away = useFling<HTMLDivElement>(['down'], () => setOpen(false), 90)
  const crisis = mood.crisis
  const setCrisis = (v: boolean) => setMood({ crisis: v })
  const [faq, setFaq] = useState(true)
  const lastBot = [...msgs].reverse().find((m) => m.from === 'bot')?.id
  const list = useRef<HTMLDivElement>(null), input = useRef<HTMLTextAreaElement>(null)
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
  useEffect(() => { list.current?.scrollTo({ top: list.current.scrollHeight, behavior: 'smooth' }) }, [msgs, thinking, stream, open])
  useEffect(() => { setOpen(false) }, [pathname])
  useEffect(() => {
    if (!open) return
    if (!document.documentElement.classList.contains('touch')) setTimeout(() => input.current?.focus(), 300)
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    addEventListener('keydown', k); return () => removeEventListener('keydown', k)
  }, [open])
  if (pathname === '/companion' || pathname === '/safe') return null

  const send = async (raw: string) => {
    const t = raw.trim(); if (!t || thinking) return
    const mine: Msg = { id: crypto.randomUUID(), from: 'me', text: t }
    setMsgs((m) => [...m, mine]); setText(''); setThinking(true); setFaq(false)
    const { reply } = await loadReply()
    const r = await reply(msgs, t, crisis, (p) => { setThinking(false); setStream(p) })
    if (r.crisis) setCrisis(true)
    if (/i.?m (safe|okay|ok now)|(main|mein|mai) (ab )?(mehfooz|mehfuz) h/i.test(t)) setCrisis(false)
    if (r.mode === 'local') await new Promise((res) => setTimeout(res, r.crisis ? 300 : 700))
    setThinking(false); setStream(null); setMsgs((m) => [...m, r]); buzz('tick'); if (!r.crisis) flashFace('surprised', 900)
  }
  const ask = (f: Faq) => { setMsgs((m) => [...m, ...faqMsgs(f)]); setFaq(false); if (SAFE_Q.has(f.q)) setCrisis(true); buzz('tick') }

  // after the arrival check-in, "Talk to me" opens the chat with a reply that picks up from what they chose
  const talkFrom = (said: string) => {
    setMsgs((m) => [...m, { id: crypto.randomUUID(), from: 'bot', text: `You said you’re feeling ${said}. I’m listening. What’s been going on?` }])
    setFaq(false); setOpen(true)
  }

  return (
    <>
      <MoodCheck chatOpen={open} onTalk={talkFrom} />
      <span className="buddy-seat relative" data-open={open || undefined}>
      <KiranNote chatOpen={open} />
      <motion.span className="block" animate={hop ? { y: [0, -16, 0, -6, 0] } : { y: 0 }} transition={{ duration: 0.8, ease: 'easeOut' }} onAnimationComplete={() => setHop(false)}>
      <motion.button layout type="button" onClick={() => { setOpen((o) => !o); setDoze(false); buzz('tick') }} aria-expanded={open} aria-controls="buddy-panel"
        aria-label={open ? 'Close the chat' : `Chat with ${who.name}, the Serene companion`} onPointerEnter={() => { setHover(true); loadFaq(); loadReply() }} onPointerLeave={() => setHover(false)}
        initial={{ opacity: 0, scale: 0.6, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} whileHover={{ y: -4 }} whileTap={{ scale: 0.92 }}
        transition={{ layout: { duration: 0.5, ease: EXHALE }, default: { duration: 0.6, ease: EXHALE, delay: 0.8 } }}
        className="relative grid h-14 w-14 place-items-center rounded-full border border-line bg-surface/85 shadow-[0_14px_40px_-16px_rgba(20,25,22,0.45)] backdrop-blur-md">
        <BuddyFace size={44} hover={hover && !open} happy={open} thinking={thinking} force={doze && !open && !hover ? 'sleepy' : undefined} />
        <AnimatePresence>
          {!open && msgs.length === 1 && (
            <motion.span initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0 }} transition={{ delay: 2.5, type: 'spring', stiffness: 300, damping: 18 }}
              className="absolute -top-1 -right-1 grid size-5 place-items-center rounded-full bg-accent font-mono text-[0.6rem] text-on-accent">1</motion.span>
          )}
        </AnimatePresence>
      </motion.button>
      </motion.span>
      </span>

      <AnimatePresence>
        {open && (
          <motion.div ref={away.ref} id="buddy-panel" role="dialog" aria-label={`${who.name}, the Serene companion`} data-lenis-prevent
            /* The panel grows out of the companion's button and folds back into it. Only a whole transform string and
               opacity are animated, so the phone's graphics chip runs it smoothly even while the chat is still setting up. */
            initial="shut" animate="open" exit="shut"
            variants={{
              shut: { opacity: 0, transform: 'translate(0px, 28px) scale(0.18)', transition: { duration: 0.42, ease: [0.55, 0, 0.45, 1] } },
              open: { opacity: 1, transform: 'translate(0px, 0px) scale(1)', transition: { duration: 0.6, ease: [0.45, 0, 0.15, 1], opacity: { duration: 0.35 } } },
            }}
            style={{ transformOrigin: 'calc(100% - 1.75rem) calc(100% + 4.5rem)', willChange: 'transform, opacity' }}
            className="fixed right-3 bottom-[calc(9.25rem+env(safe-area-inset-bottom))] z-[45] flex max-h-[min(36rem,calc(100dvh-12rem))] w-[min(23.5rem,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-[1.75rem] border border-line bg-zone shadow-[0_30px_80px_-30px_rgba(20,25,22,0.6)] lg:right-6 lg:bottom-24">
            <motion.div variants={{ shut: { opacity: 0, transition: { duration: 0.12 } }, open: { opacity: 1, transition: { delay: 0.18, duration: 0.4 } } }} {...away.drag} className="relative flex items-center gap-3 border-b border-line px-4 py-3 pt-4">
              <span aria-hidden="true" className="absolute top-1.5 left-1/2 h-1 w-10 -translate-x-1/2 rounded-full bg-ink/15 lg:hidden" />
              <BuddyFace size={40} thinking={thinking || stream !== null} listening={!!text.trim()} />
              <div className="min-w-0 flex-1">
                <BuddyName who={who} className="text-[1.15rem]" />
                <p className="mt-1 font-mono text-[0.62rem] tracking-[0.12em] text-muted uppercase">{thinking ? 'thinking…' : stream !== null ? 'writing…' : 'automated · not a person'}</p>
              </div>
              <Link to="/companion" aria-label="Open the full companion" title="Open the full companion" className="tap grid size-9 place-items-center rounded-full text-muted hover:text-ink"><Maximize2 size={16} /></Link>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close the chat" className="tap grid size-9 place-items-center rounded-full text-muted hover:text-ink">
                <motion.span whileHover={{ rotate: 90 }} className="inline-flex"><X size={18} /></motion.span>
              </button>
            </motion.div>
            <motion.div variants={{ shut: { opacity: 0, transition: { duration: 0.12 } }, open: { opacity: 1, transition: { delay: 0.26, duration: 0.45 } } }} ref={list} className="thin-scrollbar flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-4" aria-live="polite">
              <AnimatePresence initial={false}>
                {msgs.map((m) => (
                  <motion.div key={m.id} initial={{ opacity: 0, y: 16, scale: 0.88 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ ...FLOAT, opacity: { duration: 0.25 } }} style={{ originX: m.from === 'me' ? 1 : 0, originY: 1 }}
                    className={`flex items-start gap-2 ${m.from === 'me' ? 'justify-end' : 'justify-start'}`}>
                    {m.from === 'bot' && (m.id === lastBot ? <span className="mt-1 shrink-0"><BuddyFace size={24} sad={!!m.crisis} /></span> : <span className="w-6 shrink-0" />)}
                    <div className="max-w-[84%]">
                      <p className={`rounded-[1.2rem] px-4 py-2.5 text-[0.93rem] leading-relaxed ${m.from === 'me' ? 'rounded-br-md bg-accent text-on-accent' : 'rounded-bl-md border border-line bg-surface'}`}>{m.text}</p>
                      {m.crisis && <div className="mt-2"><CrisisCard compact /><Link to="/safe" className="mt-2 inline-block text-[0.85rem] font-semibold text-alert">Open the I’m not safe page →</Link></div>}
                      {m.from === 'bot' && <BotExtras m={m} onSay={send} small />}
                    </div>
                  </motion.div>
                ))}
                {stream !== null && <motion.p key="stream" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-[88%] rounded-[1.2rem] rounded-bl-md border border-line bg-surface px-4 py-2.5 text-[0.93rem]">{stream}</motion.p>}
                {thinking && (
                  <motion.div key="dots" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex w-fit gap-1.5 rounded-[1.2rem] rounded-bl-md border border-line bg-surface px-4 py-3">
                    {[0, 1, 2].map((k) => <motion.span key={k} className="size-1.5 rounded-full bg-accent" animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }} transition={{ duration: 1, repeat: Infinity, delay: k * 0.16 }} />)}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
            <div className="border-t border-line px-3 pt-2 pb-3">
              <button type="button" onClick={() => setFaq((f) => !f)} aria-expanded={faq} className="mb-1 inline-flex items-center gap-1.5 px-1 py-1 text-[0.8rem] text-muted hover:text-ink">
                <HelpCircle size={14} />{faq ? 'Hide common questions' : 'Common questions'}
              </button>
              <AnimatePresence initial={false}>
                {faq && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: EXHALE }} className="overflow-hidden">
                    <div className="max-h-44 overflow-y-auto pb-2 thin-scrollbar"><Suspense fallback={<div className="h-40" />}><FaqBrowser onAsk={ask} compact /></Suspense></div>
                  </motion.div>
                )}
              </AnimatePresence>
              <form onSubmit={(e) => { e.preventDefault(); send(text) }} className="flex items-end gap-2 rounded-[1.3rem] border border-line bg-surface p-1.5 pl-3.5 focus-within:border-accent">
                <textarea ref={input} value={text} onChange={(e) => setText(e.target.value)} rows={1} placeholder="Type how you feel…"
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(text) } }}
                  className="max-h-28 min-h-[40px] flex-1 resize-none bg-transparent py-2 text-[16px] placeholder:text-muted/70 focus:outline-none" aria-label="Your message" />
                <motion.button whileTap={{ scale: 0.9 }} type="submit" disabled={!text.trim() || thinking} aria-label="Send" className="grid size-10 shrink-0 place-items-center rounded-full bg-accent text-on-accent disabled:opacity-40"><ArrowUp size={17} /></motion.button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
