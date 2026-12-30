import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { X } from 'lucide-react'
import { BuddyFace } from './Face'
import { useHelp } from '../HelpContext'
import { setMood, flashFace, useMood, type Expression } from '../../services/buddyMood'
import { buzz } from '../../native'
import { logMood, lastAnswer } from '../../services/moodLog'
import { practise } from '../../services/practice'

/* When someone arrives, the companion asks how they are, once per visit, and its face answers to what they pick.
   Light answers get a smile, heavier ones a softer, caring face and an easy next step. Never shown on the crisis page. */
type Pick = { label: string; e: Expression; level: number; say: string; next: ('talk' | 'reset' | 'help')[] }
const PICKS: Pick[] = [
  { label: 'Really good', e: 'joy', level: 1, say: 'That’s lovely to hear. I’ll be right here if you need me.', next: [] },
  { label: 'Okay', e: 'happy', level: 3, say: 'Glad you’re doing alright. Have a look around, I’m in the corner.', next: [] },
  { label: 'So-so', e: 'calm', level: 5, say: 'Some days are just like that. A one-minute reset can take the edge off.', next: ['reset', 'talk'] },
  { label: 'Low', e: 'sad', level: 7, say: 'Thank you for telling me. You don’t have to carry it alone. Want to talk?', next: ['talk', 'reset'] },
  { label: 'Really struggling', e: 'caring', level: 9, say: 'I’m really glad you’re here. Talking to a real person can help right now.', next: ['help', 'talk'] },
]
const KEY = 'sukoon-asked'
const HIDE = new Set(['/safe', '/companion', '/check', '/understand/suicidal-thoughts'])

export function MoodCheck({ chatOpen, onTalk }: { chatOpen: boolean; onTalk: (said: string) => void }) {
  const { pathname } = useLocation()
  const help = useHelp()
  const mood = useMood()
  const [show, setShow] = useState(false)
  const [picked, setPicked] = useState<Pick | null>(null)
  // a returning visitor is welcomed back, gently, with what they said last time in mind
  const [prev] = useState(lastAnswer)
  const question = !prev ? 'How are you feeling right now?' : prev.level >= 7 ? 'Last time felt heavy. How are you doing now?' : 'Welcome back. How are you feeling today?'

  // ask once per visit, a moment after the opening breath has finished, unless they already told us
  useEffect(() => {
    let asked = false
    try { asked = !!sessionStorage.getItem(KEY) } catch { /* private mode */ }
    if (asked || mood.level !== null || mood.crisis) return
    let t = 0
    const wait = () => {
      let introDone = true
      try { introDone = !!sessionStorage.getItem('sukoon-intro') } catch { /* ignore */ }
      t = window.setTimeout(() => setShow(true), introDone ? 2600 : 600)
    }
    wait()
    return () => clearTimeout(t)
    // only on first arrival
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const done = () => { setShow(false); try { sessionStorage.setItem(KEY, '1') } catch { /* ignore */ } }
  const choose = (p: Pick) => {
    setPicked(p); setMood({ level: p.level }); logMood(p.level, p.label); practise('mood'); flashFace(p.e, 1600); buzz('tick')
    try { sessionStorage.setItem(KEY, '1') } catch { /* ignore */ }
    // light answers close themselves after a moment; heavier ones wait for the person
    if (!p.next.length) setTimeout(() => setShow(false), 3800)
  }
  const visible = show && !chatOpen && !HIDE.has(pathname) && !pathname.startsWith('/articles/')

  return (
    <AnimatePresence>
      {visible && (
        <motion.div role="dialog" aria-label="How are you feeling?"
          initial="shut" animate="open" exit="shut"
          variants={{
            shut: { opacity: 0, transform: 'translate(0px, 16px) scale(0.6)', transition: { duration: 0.32, ease: [0.55, 0, 0.45, 1] } },
            open: { opacity: 1, transform: 'translate(0px, 0px) scale(1)', transition: { duration: 0.55, ease: [0.22, 0.9, 0.24, 1] } },
          }}
          style={{ transformOrigin: `${document.documentElement.dir === 'rtl' ? '2rem' : 'calc(100% - 2rem)'} calc(100% + 2.5rem)` }}
          className="fixed end-3 bottom-[calc(9.25rem+env(safe-area-inset-bottom))] z-[44] w-[min(22rem,calc(100vw-1.5rem))] rounded-[1.6rem] border border-line bg-surface/95 p-4 shadow-[0_24px_60px_-26px_rgba(20,25,22,0.55)] backdrop-blur-md lg:end-6 lg:bottom-24">
          {/* a little tail pointing at the companion */}
          <span aria-hidden className="absolute -bottom-[7px] end-9 size-3.5 rotate-45 border-r border-b border-line bg-surface" />
          <button type="button" onClick={done} aria-label="Not now" className="tap absolute top-1.5 end-1.5 grid size-9 place-items-center rounded-full text-muted hover:text-ink"><X size={16} /></button>
          <AnimatePresence mode="wait" initial={false}>
            {!picked ? (
              <motion.div key="ask" exit={{ opacity: 0, transition: { duration: 0.15 } }}>
                <p className="serif pe-8 text-[1.2rem] leading-snug">{question}</p>
                <p className="mt-0.5 text-[0.84rem] text-muted">Just a tap. It stays on this device.</p>
                <div className="mt-3 grid grid-cols-5 gap-1">
                  {PICKS.map((p, i) => (
                    <motion.button key={p.label} type="button" onClick={() => choose(p)}
                      initial={{ opacity: 0, transform: 'translateY(8px)' }} animate={{ opacity: 1, transform: 'translateY(0px)' }}
                      transition={{ delay: 0.15 + i * 0.06, duration: 0.45, ease: [0.22, 0.9, 0.24, 1] }}
                      whileHover={{ y: -3 }} whileTap={{ scale: 0.92 }}
                      className="flex min-h-[4.6rem] flex-col items-center justify-start gap-1 rounded-2xl px-0.5 pt-1.5 pb-1 text-center hover:bg-ink/5">
                      <BuddyFace size={36} force={p.e} exact still level={p.level} />
                      <span className="text-[0.72rem] leading-tight text-ink/80">{p.label}</span>
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            ) : (
              <motion.div key="said" initial={{ opacity: 0, transform: 'translateY(6px)' }} animate={{ opacity: 1, transform: 'translateY(0px)' }} transition={{ duration: 0.45 }} className="flex gap-3 pr-6">
                <span className="shrink-0"><BuddyFace size={40} /></span>
                <div className="min-w-0">
                  <p className="text-[0.95rem] leading-snug">{picked.say}</p>
                  {picked.next.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {picked.next.map((n) => n === 'help'
                        ? <button key={n} type="button" onClick={() => { help.open(); done() }} className="btn btn-alert h-10 min-h-0 px-4 text-[0.85rem]">Help now</button>
                        : n === 'reset'
                          ? <button key={n} type="button" onClick={() => { help.reset(); done() }} className="btn btn-ghost h-10 min-h-0 px-4 text-[0.85rem]">One-minute reset</button>
                          : <button key={n} type="button" onClick={() => { onTalk(picked.label.toLowerCase()); done() }} className="btn btn-accent h-10 min-h-0 px-4 text-[0.85rem]">Talk to me</button>)}
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
