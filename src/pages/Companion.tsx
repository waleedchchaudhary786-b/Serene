import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { ArrowUp, ShieldCheck, Trash2 } from 'lucide-react'
import { CrisisCard } from '../components/CrisisCard'
import { EXHALE } from '../utils/motion'
import { aiMode, openingMessage, reply, type Msg } from '../utils/companion'

const MOODS = [
  { t: 'Calm', c: '#7fb5a3', say: 'Today I feel fairly calm, I just want to check in.' },
  { t: 'Okay-ish', c: '#d49a4a', say: 'Today feels okay-ish, a bit up and down.' },
  { t: 'Heavy', c: '#c98b6b', say: 'Today feels heavy.' },
  { t: 'Really heavy', c: '#b04a2e', say: 'Today feels really heavy and I’m struggling.' },
]
const STARTERS = ['My mind won’t stop racing', 'I can’t sleep and it’s late', 'I feel completely exhausted', 'Just let me vent']

function Orb({ thinking }: { thinking: boolean }) {
  return (
    <motion.span className="relative inline-block h-9 w-9 shrink-0 rounded-full bg-[radial-gradient(circle_at_35%_30%,var(--peach),var(--glow)_55%,var(--accent)_130%)]"
      animate={{ scale: thinking ? [1, 1.15, 1] : [1, 1.05, 1] }} transition={{ duration: thinking ? 1.2 : 5, repeat: Infinity, ease: 'easeInOut' }}>
      <span className="absolute inset-0 rounded-full shadow-[0_0_24px_4px_var(--glow)] opacity-40" />
    </motion.span>
  )
}

export default function Companion() {
  const [msgs, setMsgs] = useState<Msg[]>([openingMessage()])
  const [text, setText] = useState('')
  const [thinking, setThinking] = useState(false)
  const [crisis, setCrisis] = useState(false)
  const end = useRef<HTMLDivElement>(null)
  const [mode, setMode] = useState<'endpoint' | 'claude' | 'local' | null>(null)
  const [stream, setStream] = useState<string | null>(null)
  useEffect(() => { aiMode().then(setMode) }, [])
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }) }, [msgs, thinking])

  const send = async (raw: string) => {
    const t = raw.trim(); if (!t || thinking) return
    const mine: Msg = { id: crypto.randomUUID(), from: 'me', text: t }
    const hist = [...msgs, mine]
    setMsgs(hist); setText(''); setThinking(true)
    const started = performance.now()
    const r = await reply(msgs, t, crisis, (partial) => { setThinking(false); setStream(partial) })
    if (r.crisis) setCrisis(true)
    if (/i.?m safe/i.test(t)) setCrisis(false)
    if (r.mode === 'local') await new Promise((res) => setTimeout(res, Math.max(0, (r.crisis ? 400 : 900 + Math.min(r.text.length * 12, 1600)) - (performance.now() - started))))
    setMode((m) => (m === 'local' || r.mode !== 'local' ? r.mode : m))
    setThinking(false); setStream(null); setMsgs((m) => [...m, r])
  }

  return (
    <section className="relative mx-auto flex min-h-[100svh] max-w-[52rem] flex-col px-4 pt-24 pb-6 sm:pt-28">
      <motion.div aria-hidden className="pointer-events-none fixed inset-0 -z-10" animate={{ opacity: [0.5, 0.8, 0.5] }} transition={{ duration: 12, repeat: Infinity }}
        style={{ background: 'radial-gradient(60% 40% at 50% 10%, color-mix(in oklab, var(--peach) 35%, transparent), transparent), radial-gradient(50% 40% at 80% 90%, color-mix(in oklab, var(--accent) 18%, transparent), transparent)' }} />

      <div className="sticky top-[4.6rem] z-20 sm:top-[5.4rem]">
        <div className="flex items-start gap-3 rounded-2xl border border-line bg-surface/90 px-4 py-3 text-[0.88rem] backdrop-blur-md">
          <ShieldCheck size={18} className="mt-0.5 shrink-0 text-accent" aria-hidden />
          <p><strong>I am an automated reflective listening companion, not a therapist, doctor or emergency service.</strong> {mode === 'claude' || mode === 'endpoint' ? 'Replies are written by AI and may get things wrong. Messages are not stored by Serene.' : 'Your messages are not saved.'} If you are in danger, <Link to="/helplines" className="font-semibold text-exit-ink">call a helpline</Link>.</p>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between">
        <div className="flex items-center gap-3"><Orb thinking={thinking} /><div><h1 className="serif text-[1.4rem] leading-none">Serene companion</h1><p className="label mt-1">{thinking ? 'thinking…' : stream !== null ? 'writing…' : mode === 'claude' || mode === 'endpoint' ? 'ai · here and listening' : 'here and listening'}</p></div></div>
        <button onClick={() => { setMsgs([openingMessage()]); setCrisis(false) }} className="tap inline-flex items-center gap-2 rounded-full px-3 text-[0.85rem] text-muted hover:text-ink"><Trash2 size={15} />Clear</button>
      </div>

      <div className="mt-6 flex-1 space-y-4" aria-live="polite">
        <AnimatePresence initial={false}>
          {msgs.map((m) => (
            <motion.div key={m.id} layout initial={{ opacity: 0, y: 16, scale: 0.98, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }} transition={{ duration: 0.6, ease: EXHALE }}
              className={`flex ${m.from === 'me' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] ${m.from === 'me' ? '' : 'w-full sm:w-auto'}`}>
                <p className={`rounded-[1.4rem] px-5 py-3.5 text-[1.03rem] leading-relaxed ${m.from === 'me' ? 'rounded-br-md bg-accent text-on-accent' : 'rounded-bl-md border border-line bg-surface'}`}>{m.text}</p>
                {m.crisis && <div className="mt-3"><CrisisCard /></div>}
                {m.chips && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {m.chips.map((c) => c.to
                      ? <Link key={c.label} to={c.to} className="rounded-full border border-line bg-bg/60 px-3 py-1.5 text-[0.85rem] no-underline hover:border-accent">{c.label} →</Link>
                      : <button key={c.label} onClick={() => send(c.say!)} className="rounded-full border border-line bg-bg/60 px-3 py-1.5 text-[0.85rem] hover:border-accent">{c.label}</button>)}
                  </div>
                )}
              </div>
            </motion.div>
          ))}
          {stream !== null && (
            <motion.div key="stream" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex justify-start">
              <p className="max-w-[85%] rounded-[1.4rem] rounded-bl-md border border-line bg-surface px-5 py-3.5 text-[1.03rem] leading-relaxed">{stream}<motion.span className="ml-0.5 inline-block h-4 w-1.5 translate-y-0.5 rounded-sm bg-accent" animate={{ opacity: [1, 0, 1] }} transition={{ duration: 0.9, repeat: Infinity }} /></p>
            </motion.div>
          )}
          {thinking && (
            <motion.div key="typing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex gap-1.5 rounded-[1.4rem] rounded-bl-md border border-line bg-surface px-5 py-4 w-fit">
              {[0, 1, 2].map((k) => <motion.span key={k} className="h-2 w-2 rounded-full bg-accent" animate={{ y: [0, -5, 0], opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.1, repeat: Infinity, delay: k * 0.18 }} />)}
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={end} />
      </div>

      {msgs.length < 2 && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.7 }} className="mt-6">
          <p className="label mb-2">how heavy does today feel?</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {MOODS.map((m) => (
              <motion.button key={m.t} whileHover={{ y: -2 }} whileTap={{ scale: 0.96 }} onClick={() => send(m.say)}
                className="tap flex items-center gap-2.5 rounded-2xl border border-line bg-surface px-3 py-3 text-[0.95rem] hover:border-ink/30">
                <motion.span className="h-4 w-4 shrink-0 rounded-full" style={{ background: m.c }} animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 3, repeat: Infinity }} />{m.t}
              </motion.button>
            ))}
          </div>
        </motion.div>
      )}
      {msgs.length < 3 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="mt-4 flex flex-wrap gap-2">
          {STARTERS.map((s, i) => (
            <motion.button key={s} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 + i * 0.08, ease: EXHALE }} onClick={() => send(s)}
              className="tap rounded-full border border-line bg-surface px-4 py-2 text-[0.95rem] hover:border-accent">{s}</motion.button>
          ))}
        </motion.div>
      )}

      <form onSubmit={(e) => { e.preventDefault(); send(text) }} className="sticky bottom-[calc(4.6rem+env(safe-area-inset-bottom))] mt-5 lg:bottom-4">
        <div className="flex items-end gap-2 rounded-[1.6rem] border border-line bg-surface/95 p-2 pl-5 shadow-[0_20px_50px_-30px_rgba(20,25,22,0.5)] backdrop-blur-md focus-within:border-accent">
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={1} placeholder="Type how you’re feeling… (English or Roman Urdu)"
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(text) } }}
            className="max-h-40 min-h-[44px] flex-1 resize-none bg-transparent py-2.5 placeholder:text-muted/70 focus:outline-none" />
          <motion.button whileTap={{ scale: 0.92 }} type="submit" disabled={!text.trim() || thinking} aria-label="Send" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-accent text-on-accent disabled:opacity-40"><ArrowUp size={19} /></motion.button>
        </div>
      </form>
    </section>
  )
}
