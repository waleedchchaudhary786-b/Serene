import { Ico } from '../../components/Ico'
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { X, RefreshCw, ArrowLeft } from 'lucide-react'
import { EXHALE } from '../../utils/motion'
import { moderate } from '../../utils/safety'
import { randomName, weekPrompt } from '../../services/community'
import { SPACES, createThread, needsCW, isLive } from '../../services/forum'
import { ChatSafeTips, CWToggle, CrisisRoute } from './care'

/** A half-written thread is kept until the page is closed. */
export let draft: { t: string; b: string; s: any } = { t: '', b: '', s: null }


/** Two gentle steps: pick a space, then write. */
export function NewThread({ initialSpace, pseudonym, setPseudonym, onClose, onPosted }: any) {
  let [space, setSpace] = useState(initialSpace ?? draft.s),
    [title, setTitle] = useState(draft.t)
  ;useEffect(() => {
    let k = (e: any) => e.key === 'Escape' && onClose()
    return addEventListener('keydown', k), () => removeEventListener('keydown', k)
  }, [onClose])
  let [body, setBody] = useState(draft.b),
    [state, setState] = useState('idle'),
    [cw, setCw] = useState<any>(null),
    autoCw = needsCW(`${title} ${body}`),
    cwOn = cw ?? autoCw,
    btn = useRef<any>(null)
  ;useEffect(() => {
    draft = { t: title, b: body, s: space }
  }, [title, body, space])
  let send = async (held = false) => {
    if (!space) return
    let a = moderate(title, 120),
      b = moderate(body, 1500),
      crisis = [a, b].some((m) => !m.ok && m.reason === 'crisis')
    if (!held && (!a.ok || !b.ok)) setState(crisis ? 'crisis' : 'blocked')
    else if (held && [a, b].some((m) => !m.ok && m.reason !== 'crisis')) setState('blocked')
    else {
      setState('sending')
      try {
        let t = await createThread({ space, title: title.trim(), body: body.trim(), pseudonym: pseudonym.trim() || 'Quiet Visitor', cw: cwOn }, held),
          r = btn.current?.getBoundingClientRect()
        ;(draft = { t: '', b: '', s: null }), onPosted(t, { x: r ? r.left + r.width / 2 : innerWidth / 2, y: r ? r.top : innerHeight / 2 })
      } catch {
        setState('error')
      }
    }
  }
  return (
    <motion.div className="fixed inset-0 z-[65] grid place-items-end sm:place-items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-[#070a09]/50 backdrop-blur-[3px]" onClick={onClose} />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Start a thread"
        data-lenis-prevent
        initial={{ y: 60, opacity: 0, scale: 0.98 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 40, opacity: 0 }}
        transition={{ duration: 0.6, ease: EXHALE }}
        className="relative max-h-[92dvh] w-full max-w-[40rem] overflow-y-auto rounded-t-[2rem] border border-line bg-bg p-6 sm:rounded-[2rem] sm:p-8"
      >
        <div className="flex items-center justify-between">
          <p className="label">{space ? 'step 2 of 2 · write' : 'step 1 of 2 · choose a space'}</p>
          <button onClick={onClose} className="tap inline-flex items-center justify-center rounded-full" aria-label="Close">
            <X size={20} />
          </button>
        </div>
        <AnimatePresence mode="wait">
          {space ? (
            <motion.div key={'write'} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={{ duration: 0.4, ease: EXHALE }}>
              <button onClick={() => setSpace(null)} className="tap mt-2 inline-flex items-center gap-1.5 text-[0.9rem] text-muted">
                <ArrowLeft size={15} />
                {(SPACES as any[]).find((s) => s.key === space).t}
              </button>
              {space === 'checkin' && <p className="serif ital mt-2 text-[1.3rem] leading-snug text-accent">{weekPrompt().text}</p>}
              <input
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value.slice(0, 120)), setState('idle')
                }}
                placeholder="A short title"
                autoFocus
                className="serif mt-3 w-full border-b border-line bg-transparent pb-3 text-[1.8rem] placeholder:text-muted/60 focus:border-accent focus:outline-none"
              />
              <textarea
                value={body}
                onChange={(e) => {
                  setBody(e.target.value.slice(0, 1500)), setState('idle')
                }}
                rows={6}
                placeholder="Say as much or as little as you like…"
                className="mt-4 w-full resize-none rounded-2xl border border-line bg-surface p-4 text-[1.05rem] placeholder:text-muted/70 focus:border-accent focus:outline-none"
              />
              <p className="mt-1 text-right font-mono text-[0.7rem] text-muted">{body.length}/1500</p>
              <label className="mt-2 flex items-center gap-2 text-[0.9rem] text-muted">
                posting as
                <input
                  value={pseudonym}
                  onChange={(e) => setPseudonym(e.target.value.slice(0, 40))}
                  className="w-40 rounded-full border border-line bg-surface px-3 py-1.5 text-ink focus:border-accent focus:outline-none"
                />
                <button onClick={() => setPseudonym(randomName())} className="tap inline-flex items-center justify-center rounded-full" aria-label="New random name">
                  <RefreshCw size={15} />
                </button>
              </label>
              <ChatSafeTips typing={body.length} />
              <CWToggle on={cwOn} auto={autoCw && cw === null} set={setCw} />
              <AnimatePresence>
                {(state === 'crisis' || (state === 'sending' && moderate(body, 1500).ok === false)) && (
                  <CrisisRoute sending={state === 'sending'} onPrivate={() => send(true)} onEdit={() => setState('idle')} />
                )}
              </AnimatePresence>
              {state === 'blocked' && (
                <p className="mt-3 text-[0.9rem] text-alert">This space can’t include harsh words, medication doses or descriptions of harm. Could you say it another way?</p>
              )}
              {state === 'error' && <p className="mt-3 text-[0.9rem] text-alert">That didn’t send. Please try again.</p>}
              <div className="mt-6 flex items-center justify-between gap-3">
                <p className="max-w-[28ch] text-[0.8rem] text-muted">
                  {isLive()
                    ? 'A moderator reads each post before others see it. You’ll see yours straight away.'
                    : 'Posts stay on this device until the shared forum is switched on.'}
                </p>
                <button
                  ref={btn}
                  onClick={() => send()}
                  disabled={title.trim().length < 3 || body.trim().length < 3 || state === 'sending'}
                  className="btn btn-accent h-12 px-6 disabled:opacity-40"
                >
                  Release a lantern
                  <Ico n="lantern" size={18} />
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div key={'pick'} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.4, ease: EXHALE }}>
              <h2 className="mt-3 text-[2.2rem]">
                {'Where does this '}
                <span className="ital text-accent">belong?</span>
              </h2>
              <div className="mt-6 grid gap-2 sm:grid-cols-2">
                {SPACES.map((s, i) => (
                  <motion.button
                    key={s.key}
                    onClick={() => setSpace(s.key)}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    whileHover={{ y: -3 }}
                    className="tap flex items-start gap-3 rounded-2xl border border-line bg-surface p-4 text-start hover:border-accent"
                  >
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-[#fff6ec]" style={{ background: s.c }}>
                      <Ico n={s.g} size={18} />
                    </span>
                    <span>
                      <span className="block font-semibold">{s.t}</span>
                      <span className="block text-[0.85rem] text-muted">{s.d}</span>
                    </span>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  )
}
