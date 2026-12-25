import { useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, useReducedMotion } from 'motion/react'
import { motion } from '../../utils/loop'
import { Bell, BellOff, Check, Footprints, Wind } from 'lucide-react'
import { SourceTag } from '../../components/SourceTag'
import { EXHALE } from '../../utils/motion'
import { buzz, isNative } from '../../native'
import { local } from '../../services/store'
import { REMINDER, scheduleDaily, markShowedUp } from '../../services/care'

/* Worry postponement: write the worry down, park it in the jar, and come back to it at a set time each day. */
type Worry = { id: string; text: string; at: number; step?: string }
const HUES = ['#f3e2c4', '#e8d3e0', '#d6e6dc', '#f1d6c6', '#dfe3f0']

export function WorryTime({ onPlan }: { onPlan?: () => void }) {
  const [list, setList] = useState<Worry[]>(() => local.get<Worry[]>('worries', []))
  const [text, setText] = useState('')
  const [time, setTime] = useState<string>(() => local.get<string>('worry-time', '18:00'))
  const [remind, setRemind] = useState<boolean>(() => local.get<boolean>('worry-remind', false))
  const [note, setNote] = useState('')
  const [open, setOpen] = useState(false)
  const [flying, setFlying] = useState<any>(null)
  const [stepFor, setStepFor] = useState<string | null>(null)
  const [stepText, setStepText] = useState('')
  const reduce = useReducedMotion()
  const input = useRef<HTMLTextAreaElement>(null), jar = useRef<HTMLDivElement>(null)
  const save = (n: Worry[]) => { setList(n); local.set('worries', n) }

  const park = () => {
    const t = text.trim(); if (!t) return
    const id = crypto.randomUUID?.() ?? String(Date.now()), n = list.length
    setFlying(reduce ? null : { id, text: t.slice(0, 60), color: HUES[n % HUES.length], tilt: ((n * 37) % 24) - 12 })
    setText(''); buzz('out'); save([{ id, text: t, at: Date.now() }, ...list])
  }
  // the note folds down into the very slip that lands in the jar
  useLayoutEffect(() => {
    if (!flying || flying.to) return
    const all = [...(jar.current?.querySelectorAll<HTMLElement>('[data-worry]') ?? [])], mine = all.find((e) => e.dataset.worry === flying.id), n = mine ?? all[all.length - 1]
    if (!n || !jar.current) { setFlying(null); return }
    const r = n.offsetParent as HTMLElement
    setFlying({ ...flying, to: { mid: jar.current.offsetWidth / 2, x: r.offsetLeft + n.offsetLeft + n.offsetWidth / 2, y: r.offsetTop + n.offsetTop + n.offsetHeight / 2, w: n.offsetWidth, h: n.offsetHeight, fade: !mine } })
  }, [flying])
  const letGo = (id: string) => { save(list.filter((w) => w.id !== id)); buzz('done'); markShowedUp('worry') }
  const setReminder = async (on: boolean, at = time) => {
    setRemind(on); local.set('worry-remind', on); local.set('worry-time', at)
    if (!isNative) { setNote(on ? 'Reminders work in the Serene app. On the web, set an alarm on your phone for this time.' : ''); return }
    const r = await scheduleDaily(REMINDER.worry, on ? at : null, 'Time for your daily check-in.')
    setNote(r === 'denied' ? 'Notifications are off for Serene. You can turn them on in your phone’s settings.' : on ? `We’ll nudge you at ${at} each day.` : 'Reminder off.')
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_1fr]">
      <div>
        <h3 className="text-[2rem]">The worry jar</h3>
        <p className="mt-2 text-[1.08rem]">Instead of worrying all day, park each worry here and give it a set time, about 15 minutes in the evening. In studies, putting worries off like this made them smaller and less frequent. <SourceTag ids={['worryPost']} /></p>
        <div className="mt-5 rounded-[1.5rem] border border-line bg-surface p-4">
          <textarea ref={input} value={text} onChange={(e) => setText(e.target.value)} rows={2} placeholder="What’s on your mind?"
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); park() } }}
            className="w-full resize-none bg-transparent text-[16px] focus:outline-none" aria-label="A worry to park" />
          <div className="flex justify-end"><button type="button" onClick={park} disabled={!text.trim()} className="btn btn-accent disabled:opacity-40">Park it in the jar</button></div>
        </div>
        <div className="mt-5 rounded-[1.5rem] border border-line p-4">
          <p className="label">your worry time</p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <input type="time" value={time} onChange={(e) => { setTime(e.target.value); if (remind) setReminder(true, e.target.value); else local.set('worry-time', e.target.value) }}
              className="h-11 rounded-full border border-line bg-bg px-4 text-[16px]" aria-label="Worry time" />
            <button type="button" onClick={() => setReminder(!remind)} className={`btn ${remind ? 'btn-accent' : 'btn-ghost'}`}>{remind ? <><Bell size={16} />Reminder on</> : <><BellOff size={16} />Remind me</>}</button>
          </div>
          <AnimatePresence>{note && <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="mt-2 text-[0.9rem] text-muted">{note}</motion.p>}</AnimatePresence>
          <p className="mt-2 text-[0.9rem] text-muted">Not right before bed. Early evening works best for most people.</p>
        </div>
      </div>

      <div className="flex flex-col items-center">
        {/* the jar on its shelf, as on this tool's tile: worries go in as folded notes, and the lamp behind it warms as they do */}
        <div className="relative flex h-[23.5rem] w-full max-w-[21rem] items-end justify-center">
        <svg viewBox="0 0 336 376" preserveAspectRatio="xMidYMax slice" aria-hidden="true" className="absolute inset-0 h-full w-full rounded-t-full rounded-b-[1.5rem]">
          <rect width="336" height="376" fill="#d49a4a" />
          <motion.circle cx="168" cy="196" r="132" fill="#e6bb78" initial={false} animate={{ opacity: 0.55 + Math.min(list.length, 8) * 0.055 }} transition={{ duration: 1.2, ease: EXHALE }} />
          <rect y="336" width="336" height="40" fill="#8a5a2b" /><rect y="336" width="336" height="6" fill="#a8723c" />
          <rect x="14" y="238" width="17" height="98" rx="2" fill="#2f5d50" /><rect x="33" y="216" width="14" height="120" rx="2" fill="#b04a2e" /><rect x="14" y="258" width="17" height="5" fill="#f3ecdf" opacity=".5" />
          <path d="M284 296h40l-6 40h-28z" fill="#b04a2e" /><path d="M304 298C302 262 282 252 268 252C270 276 286 292 304 298C306 258 320 242 334 240C334 268 322 288 304 298Z" fill="#2f5d50" />
        </svg>
        <div ref={jar} className="relative mb-[1.9rem] h-[18.6rem] w-[13.5rem]">
            <svg viewBox="0 0 160 220" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
              <motion.g
                initial={false}
                animate={flying ? { x: 66, y: -12, rotate: 20 } : { x: 0, y: 0, rotate: 0 }}
                transition={{ duration: 0.5, ease: EXHALE }}
              >
                <rect x="38" y="6" width="84" height="18" rx="5" fill="#8f3f27" />
                <rect x="44" y="22" width="72" height="10" rx="3" fill="#b04a2e" />
              </motion.g>
              <path
                d="M44 32 Q20 44 20 80 L20 190 Q20 214 50 214 L110 214 Q140 214 140 190 L140 80 Q140 44 116 32 Z"
                fill="#fff6e4"
                fillOpacity=".5"
                stroke="#fff6e4"
                strokeWidth="3"
              />
              <path d="M32 70 Q30 120 34 180" stroke="#fff" strokeOpacity=".7" strokeWidth="5" strokeLinecap="round" fill="none" />
            </svg>
            <div className="absolute inset-x-[16%] bottom-[5%] top-[28%] flex flex-col-reverse flex-wrap-reverse content-center items-center gap-1 overflow-hidden">
              <AnimatePresence>
                {list
                  .slice(-14)
                  .reverse()
                  .map((w, i) => (
                    <motion.span
                      key={w.id}
                      layout
                      data-worry={w.id}
                      initial={flying?.id === w.id ? false : { opacity: 0, y: -40, scale: 0.6 }}
                      animate={{ opacity: 1, y: 0, scale: 1, rotate: ((i * 37) % 24) - 12 }}
                      exit={{ opacity: 0, y: -160, scale: 0.4, rotate: 40 }}
                      transition={{ type: 'spring', stiffness: 160, damping: 18 }}
                      className="h-6 w-16 rounded-md shadow-sm"
                      style={{ background: HUES[i % HUES.length], visibility: flying?.id === w.id ? 'hidden' : 'visible' }}
                    />
                  ))}
              </AnimatePresence>
            </div>
            {flying?.to && (
              <motion.div
                key={flying.id}
                aria-hidden="true"
                className="pointer-events-none absolute flex items-center justify-center overflow-hidden rounded-md text-[0.8rem] text-[#1d2320] shadow-sm"
                style={{ x: '-50%', y: '-50%', background: flying.color }}
                initial={{ left: flying.to.mid, top: -60, width: 176, height: 80, opacity: 0, rotate: -8 }}
                animate={{
                  left: [flying.to.mid, flying.to.mid, flying.to.mid, flying.to.mid, flying.to.mid, flying.to.x],
                  top: [-60, -34, -34, -14, 62, flying.to.y],
                  width: [176, 176, 176, flying.to.w, flying.to.w, flying.to.w],
                  height: [80, 80, 80, flying.to.h, flying.to.h, flying.to.h],
                  opacity: [0, 1, 1, 1, 1, flying.to.fade ? 0 : 1],
                  rotate: [-8, -3, -2, 4, -3, flying.tilt],
                }}
                transition={{ duration: 1.5, times: [0, 0.18, 0.34, 0.52, 0.68, 1], ease: ['easeOut', 'linear', 'easeInOut', 'easeIn', EXHALE] }}
                onAnimationComplete={() => setFlying((e: any) => (e?.id === flying.id ? null : e))}
              >
                <motion.span
                  data-no-tr
                  className="block shrink-0 text-center"
                  style={{ width: 156 }}
                  initial={{ opacity: 1 }}
                  animate={{ opacity: [1, 1, 1, 0, 0, 0] }}
                  transition={{ duration: 1.5, times: [0, 0.18, 0.34, 0.48, 0.68, 1] }}
                >
                  {flying.text}
                </motion.span>
              </motion.div>
            )}
          {!reduce && list.length > 0 && <motion.span aria-hidden="true" className="absolute inset-x-[20%] bottom-[8%] h-10 rounded-full bg-glow/30 blur-xl" animate={{ opacity: [0.3, 0.7, 0.3] }} transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }} />}
        </div>
        </div>
        <p className="label mt-3">{list.length === 0 ? 'the jar is empty' : `${list.length} parked`}</p>
        {list.length > 0 && <button type="button" onClick={() => { setOpen((o) => !o); buzz('tick') }} className="btn btn-ghost mt-3">{open ? 'Close the jar' : 'It’s worry time: open the jar'}</button>}
      </div>

      <AnimatePresence>
        {open && list.length > 0 && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.5, ease: EXHALE }} className="overflow-hidden lg:col-span-2">
            <p className="text-muted">For each one, ask: is this still a worry? Is there one small thing I can do about it? If not, can I let it go for today?</p>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence>
                {list.map((w, i) => (
                  <motion.li key={w.id} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.8, y: -30, filter: 'blur(6px)' }} transition={{ duration: 0.5, ease: EXHALE }}
                    className="tilt rounded-2xl p-4 text-[#1d2320]" style={{ background: HUES[(list.length - 1 - i) % HUES.length] }}>
                    <p>{w.text}</p>
                    {w.step && <p className="mt-2 text-[0.9rem]"><Footprints size={14} className="mr-1 inline" />{w.step}</p>}
                    {stepFor === w.id ? (
                      <div className="mt-3 flex gap-2">
                        <input autoFocus value={stepText} onChange={(e) => setStepText(e.target.value)} placeholder="One small step" className="h-10 flex-1 rounded-full bg-white/70 px-3 text-[16px]" />
                        <button type="button" aria-label="Save step" onClick={() => { save(list.map((x) => x.id === w.id ? { ...x, step: stepText } : x)); setStepFor(null); setStepText('') }} className="tap grid size-10 place-items-center rounded-full bg-[#1d2320] text-white"><Check size={16} /></button>
                      </div>
                    ) : (
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button type="button" onClick={() => { setStepFor(w.id); setStepText(w.step ?? '') }} className="rounded-full bg-white/60 px-3 py-2 text-[0.85rem]">I can act on this</button>
                        <button type="button" onClick={() => letGo(w.id)} className="inline-flex items-center gap-1 rounded-full bg-[#1d2320] px-3 py-2 text-[0.85rem] text-white"><Wind size={14} />Let it go</button>
                        {w.step && onPlan && <button type="button" onClick={onPlan} className="rounded-full border border-[#1d2320]/25 px-3 py-2 text-[0.85rem]">It needs a bigger plan</button>}
                      </div>
                    )}
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
