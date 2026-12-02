import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion, useSpring } from 'motion/react'
import { ArrowUp, X, Maximize2, HelpCircle } from 'lucide-react'
import { CrisisCard } from '../CrisisCard'
import { EXHALE } from '../../utils/motion'
import { reply, type Msg } from '../../utils/companion'
import { buzz } from '../../native'
import type { Faq } from '../../data/faq'
import { FaqBrowser, BotExtras, faqMsgs } from './ChatBits'

/** The companion's face: a small sun with two eyes that follow your pointer (or your last tap), blink now and then,
    smile when you come close, and look up while it thinks. */
export function BuddyFace({ size = 56, thinking = false, happy = false, sad = false, tint }: { size?: number; thinking?: boolean; happy?: boolean; sad?: boolean; tint?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const reduce = useReducedMotion()
  const ex = useSpring(0, { stiffness: 180, damping: 18 }), ey = useSpring(0, { stiffness: 180, damping: 18 })
  const tilt = useSpring(0, { stiffness: 120, damping: 14 })
  const [blink, setBlink] = useState(false)
  useEffect(() => {
    if (reduce) return
    let raf = 0, px = innerWidth / 2, py = innerHeight / 2
    const look = () => {
      raf = 0
      const r = ref.current?.getBoundingClientRect(); if (!r) return
      const dx = px - (r.left + r.width / 2), dy = py - (r.top + r.height / 2), d = Math.hypot(dx, dy) || 1
      const reach = Math.min(1, d / 260) * size * 0.07
      ex.set((dx / d) * reach); ey.set((dy / d) * reach)
      tilt.set(Math.max(-12, Math.min(12, dx / 40)))
    }
    const mv = (e: PointerEvent) => { px = e.clientX; py = e.clientY; if (!raf) raf = requestAnimationFrame(look) }
    addEventListener('pointermove', mv, { passive: true }); addEventListener('pointerdown', mv, { passive: true })
    // wander gently when nothing moves for a while (phones)
    const wander = setInterval(() => { if (document.documentElement.classList.contains('touch')) { px = Math.random() * innerWidth; py = Math.random() * innerHeight * 0.8; look() } }, 3500)
    return () => { removeEventListener('pointermove', mv); removeEventListener('pointerdown', mv); clearInterval(wander); if (raf) cancelAnimationFrame(raf) }
  }, [ex, ey, tilt, size, reduce])
  useEffect(() => {
    if (reduce) return
    let t: ReturnType<typeof setTimeout>
    const next = () => { t = setTimeout(() => { setBlink(true); setTimeout(() => setBlink(false), 140); next() }, 2600 + Math.random() * 3800) }
    next(); return () => clearTimeout(t)
  }, [reduce])
  const eye = size * 0.11
  return (
    <motion.span ref={ref} aria-hidden="true" className="relative block shrink-0 rounded-full"
      style={{ width: size, height: size, rotate: tilt }} initial={false}
      animate={{ background: tint ? `radial-gradient(circle at 35% 30%, var(--peach), ${tint} 60%, ${tint} 130%)` : 'radial-gradient(circle at 35% 30%, var(--peach), var(--glow) 55%, var(--accent) 130%)', ...(reduce ? {} : { scale: thinking ? [1, 1.08, 1] : [1, 1.035, 1] }) }}
      transition={{ background: { duration: 0.6 }, scale: { duration: thinking ? 1.2 : 10, repeat: Infinity, ease: 'easeInOut' } }}>
      <span className="absolute inset-0 rounded-full opacity-40 shadow-[0_0_24px_4px_var(--glow)]" />
      <motion.span className="absolute inset-0" style={{ x: ex, y: ey }} animate={thinking ? { y: -size * 0.06 } : {}}>
        {[-1, 1].map((s) => (
          <motion.span key={s} className="absolute top-[40%] rounded-full bg-[#1d2320]"
            style={{ left: `calc(50% + ${s * size * 0.15}px - ${eye / 2}px)`, width: eye, height: eye * 1.25 }}
            animate={{ scaleY: blink ? 0.12 : happy ? 0.45 : 1, borderRadius: happy ? '50% 50% 10% 10%' : '50%' }} transition={{ duration: 0.12 }} />
        ))}
        {/* the mouth: a smile, a small line, or a gentle frown when things feel heavy */}
        <motion.span className="absolute left-1/2 -translate-x-1/2 border-[#1d2320]/70"
          animate={sad
            ? { top: '66%', width: size * 0.18, height: size * 0.07, borderTopWidth: 2, borderBottomWidth: 0, borderRadius: '999px 999px 0 0' }
            : { top: '62%', width: happy ? size * 0.26 : size * 0.16, height: happy ? size * 0.1 : size * 0.05, borderTopWidth: 0, borderBottomWidth: 2, borderRadius: '0 0 999px 999px' }}
          transition={{ duration: 0.35 }} />
      </motion.span>
    </motion.span>
  )
}

const HELLO: Msg = { id: 'hello', from: 'bot', text: 'Hi. I’m here to listen, or you can pick a common question below. I’m automated, not a person.' }
const SAFE_Q = new Set(['I’m thinking about ending my life. What do I do?', 'I’ve hurt myself. What should I do?'])

/** A small chat that lives in the corner of every page, beside the back-to-top button. */
export function ChatBuddy() {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const [hover, setHover] = useState(false)
  const [msgs, setMsgs] = useState<Msg[]>(() => { try { return JSON.parse(sessionStorage.getItem('sukoon-buddy') || '') as Msg[] } catch { return [HELLO] } })
  const [text, setText] = useState('')
  const [thinking, setThinking] = useState(false)
  const [stream, setStream] = useState<string | null>(null)
  const [crisis, setCrisis] = useState(false)
  const [faq, setFaq] = useState(true)
  const list = useRef<HTMLDivElement>(null), input = useRef<HTMLTextAreaElement>(null)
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
    const r = await reply(msgs, t, crisis, (p) => { setThinking(false); setStream(p) })
    if (r.crisis) setCrisis(true)
    if (r.mode === 'local') await new Promise((res) => setTimeout(res, r.crisis ? 300 : 700))
    setThinking(false); setStream(null); setMsgs((m) => [...m, r]); buzz('tick')
  }
  const ask = (f: Faq) => { setMsgs((m) => [...m, ...faqMsgs(f)]); setFaq(false); if (SAFE_Q.has(f.q)) setCrisis(true); buzz('tick') }

  return (
    <>
      <motion.button layout type="button" onClick={() => { setOpen((o) => !o); buzz('tick') }} aria-expanded={open} aria-controls="buddy-panel"
        aria-label={open ? 'Close the chat' : 'Chat with the Serene companion'} onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)}
        initial={{ opacity: 0, scale: 0.6, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} whileHover={{ y: -4 }} whileTap={{ scale: 0.92 }}
        transition={{ layout: { duration: 0.5, ease: EXHALE }, default: { duration: 0.6, ease: EXHALE, delay: 0.8 } }}
        className="relative grid h-14 w-14 place-items-center rounded-full border border-line bg-surface/85 shadow-[0_14px_40px_-16px_rgba(20,25,22,0.45)] backdrop-blur-md">
        <BuddyFace size={40} happy={hover || open} thinking={thinking} />
        <AnimatePresence>
          {!open && msgs.length === 1 && (
            <motion.span initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0 }} transition={{ delay: 2.5, type: 'spring', stiffness: 300, damping: 18 }}
              className="absolute -top-1 -right-1 grid size-5 place-items-center rounded-full bg-accent font-mono text-[0.6rem] text-on-accent">1</motion.span>
          )}
        </AnimatePresence>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div id="buddy-panel" role="dialog" aria-label="Serene companion" data-lenis-prevent
            initial={{ opacity: 0, y: 24, scale: 0.92 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: 0.95, transition: { duration: 0.25 } }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }} style={{ transformOrigin: 'bottom right' }}
            className="fixed right-3 bottom-[calc(9.25rem+env(safe-area-inset-bottom))] z-[45] flex max-h-[min(36rem,calc(100dvh-12rem))] w-[min(23.5rem,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-[1.75rem] border border-line bg-zone shadow-[0_30px_80px_-30px_rgba(20,25,22,0.6)] lg:right-6 lg:bottom-24">
            <div className="flex items-center gap-3 border-b border-line px-4 py-3">
              <BuddyFace size={36} thinking={thinking} happy={!thinking && msgs.length > 1} />
              <div className="min-w-0 flex-1">
                <p className="serif text-[1.15rem] leading-none">Serene companion</p>
                <p className="mt-1 font-mono text-[0.62rem] tracking-[0.12em] text-muted uppercase">{thinking ? 'thinking…' : stream !== null ? 'writing…' : 'automated · not a person'}</p>
              </div>
              <Link to="/companion" aria-label="Open the full companion" title="Open the full companion" className="tap grid size-9 place-items-center rounded-full text-muted hover:text-ink"><Maximize2 size={16} /></Link>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close the chat" className="tap grid size-9 place-items-center rounded-full text-muted hover:text-ink">
                <motion.span whileHover={{ rotate: 90 }} className="inline-flex"><X size={18} /></motion.span>
              </button>
            </div>
            <div ref={list} className="thin-scrollbar flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-4" aria-live="polite">
              <AnimatePresence initial={false}>
                {msgs.map((m) => (
                  <motion.div key={m.id} initial={{ opacity: 0, y: 10, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.45, ease: EXHALE }}
                    className={`flex ${m.from === 'me' ? 'justify-end' : 'justify-start'}`}>
                    <div className="max-w-[88%]">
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
            </div>
            <div className="border-t border-line px-3 pt-2 pb-3">
              <button type="button" onClick={() => setFaq((f) => !f)} aria-expanded={faq} className="mb-1 inline-flex items-center gap-1.5 px-1 py-1 text-[0.8rem] text-muted hover:text-ink">
                <HelpCircle size={14} />{faq ? 'Hide common questions' : 'Common questions'}
              </button>
              <AnimatePresence initial={false}>
                {faq && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: EXHALE }} className="overflow-hidden">
                    <div className="max-h-44 overflow-y-auto pb-2 thin-scrollbar"><FaqBrowser onAsk={ask} compact /></div>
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
