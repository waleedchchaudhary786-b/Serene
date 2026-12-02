import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Pause, Play, RotateCcw } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Sheet } from './Sheet'
import { EXHALE } from '../utils/motion'
import { buzz, holdAwake } from '../native'
import { local } from '../services/store'
import { SourceTag } from './SourceTag'

/* One minute, three movements: slow the breath, come back to the room, leave with one kind sentence.
   Built for the moment someone opens the app with their heart racing. */

type Step = { at: number; len: number; kind: 'in' | 'out' | 'see' | 'hear' | 'feel' | 'kind'; text: string }
const STEPS: Step[] = [
  { at: 0, len: 4, kind: 'in', text: 'Breathe in' }, { at: 4, len: 6, kind: 'out', text: 'And out, slowly' },
  { at: 10, len: 4, kind: 'in', text: 'In through your nose' }, { at: 14, len: 6, kind: 'out', text: 'Longer on the way out' },
  { at: 20, len: 4, kind: 'in', text: 'Once more, in' }, { at: 24, len: 6, kind: 'out', text: 'Let your shoulders drop' },
  { at: 30, len: 8, kind: 'see', text: 'Find three things you can see' },
  { at: 38, len: 7, kind: 'hear', text: 'Two things you can hear' },
  { at: 45, len: 6, kind: 'feel', text: 'One thing you can feel. Your feet, a chair, your hands' },
  { at: 51, len: 9, kind: 'kind', text: '' },
]
const TOTAL = 60
const KIND = [
  'This feeling is real, and it is passing, even if slowly.',
  'You do not have to solve everything tonight.',
  'You came here instead of carrying it alone. That counts.',
  'Your breath is still here. So are you.',
  'Small and steady is enough for now.',
  'Being gentle with yourself is not giving up.',
]

export function Reset({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [t, setT] = useState(0)
  const [running, setRunning] = useState(false)
  const [done, setDone] = useState(false)
  const [felt, setFelt] = useState<null | 'lighter' | 'same' | 'heavier'>(null)
  const reduce = useReducedMotion()
  const kind = useMemo(() => KIND[Math.floor(Math.random() * KIND.length)], [open]) // eslint-disable-line react-hooks/exhaustive-deps
  const last = useRef(-1)

  useEffect(() => { if (open) { setT(0); setDone(false); setFelt(null); setRunning(true); last.current = -1 } else setRunning(false) }, [open])

  useEffect(() => {
    if (!running) return
    const start = performance.now() - t * 1000
    let id = 0, shown = -1
    const tick = () => {
      const s = (performance.now() - start) / 1000
      // ~12 updates a second is plenty for a breath; it keeps phones cool.
      if (s - shown < 0.08 && s < TOTAL) { id = requestAnimationFrame(tick); return }
      shown = s
      if (s >= TOTAL) { setT(TOTAL); setRunning(false); setDone(true); buzz('done'); local.set('resets', local.get('resets', 0) + 1); return }
      setT(s); id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [running]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { holdAwake(open && running); return () => { holdAwake(false) } }, [open, running])

  const idx = Math.max(0, STEPS.findIndex((s) => t >= s.at && t < s.at + s.len))
  const step = STEPS[idx]
  useEffect(() => {
    if (!running || idx === last.current) return
    last.current = idx
    if (step.kind === 'in' || step.kind === 'out') buzz(step.kind)
    else buzz('tick')
  }, [idx, running, step.kind])

  const local01 = Math.min(1, (t - step.at) / step.len)
  const breath = step.kind === 'in' ? local01 : step.kind === 'out' ? 1 - local01 : 0.35
  const scale = reduce ? 1 : 0.62 + breath * 0.38
  const R = 118, C = 2 * Math.PI * R
  const phase = t < 30 ? 'Breathe' : t < 51 ? 'Ground' : 'Rest'

  const restart = () => { setT(0); setDone(false); setFelt(null); last.current = -1; setRunning(true) }

  return (
    <Sheet open={open} onClose={onClose} id="reset" tone="night" bare label="◌ One-minute reset" title={done ? <>That was <span className="ital">one minute.</span></> : <>Just <span className="ital">this minute.</span></>}>
      <AnimatePresence mode="wait" initial={false}>
        {!done ? (
          <motion.div key="run" exit={{ opacity: 0 }} className="flex flex-col items-center">
            <div className="relative my-2 grid size-[min(17rem,72vw)] place-items-center" aria-hidden="true">
              <svg viewBox="0 0 260 260" className="absolute inset-0 size-full -rotate-90">
                <circle cx="130" cy="130" r={R} fill="none" stroke="rgba(236,230,210,0.12)" strokeWidth="3" />
                <circle cx="130" cy="130" r={R} fill="none" stroke="#e8955a" strokeWidth="3" strokeLinecap="round"
                  strokeDasharray={C} strokeDashoffset={C * (1 - t / TOTAL)} />
                {[30, 51].map((m) => {
                  const a = (m / TOTAL) * 2 * Math.PI
                  return <circle key={m} cx={130 + R * Math.cos(a)} cy={130 + R * Math.sin(a)} r="3.5" fill={t >= m ? '#e8955a' : 'rgba(236,230,210,0.35)'} />
                })}
              </svg>
              {/* the breath: a soft sun that grows and settles */}
              <div className="absolute size-[68%] rounded-full bg-[radial-gradient(circle,rgba(242,180,126,0.55),rgba(242,180,126,0)_70%)] transition-transform duration-300 ease-linear" style={{ transform: `scale(${scale * 1.25})` }} />
              <div className="absolute size-[46%] rounded-full bg-[radial-gradient(circle_at_40%_35%,#f6c08f,#e8955a_60%,#c96f3c)] shadow-[0_0_60px_rgba(232,149,90,0.45)] transition-transform duration-300 ease-linear" style={{ transform: `scale(${scale})` }} />
              {/* grounding: points of attention drift in, one per thing to notice */}
              {(['see', 'hear', 'feel'] as const).includes(step.kind as 'see') && Array.from({ length: step.kind === 'see' ? 3 : step.kind === 'hear' ? 2 : 1 }, (_, k) => (
                <motion.span key={`${step.kind}${k}`} className="absolute size-2.5 rounded-full bg-[#ece6d2]"
                  initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 0.9, scale: 1, x: Math.cos((k / 3) * 6.28 - 1.57) * 96, y: Math.sin((k / 3) * 6.28 - 1.57) * 96 }}
                  transition={{ delay: k * 1.4, duration: 1.2, ease: EXHALE }} />
              ))}
              <span className="relative font-mono text-[0.72rem] tracking-[0.2em] text-[#2b1a10]/80 uppercase">{phase}</span>
            </div>
            <div className="min-h-[5.5rem] text-center" aria-live="polite">
              <AnimatePresence mode="wait">
                <motion.p key={idx} initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.7, ease: EXHALE }} className="serif mx-auto max-w-[22ch] text-[1.55rem] leading-snug">
                  {step.kind === 'kind' ? kind : step.text}
                </motion.p>
              </AnimatePresence>
              <p className="mt-2 font-mono text-[0.75rem] text-[#ece6d2]/55">{Math.ceil(TOTAL - t)}s</p>
              <AnimatePresence mode="wait">
                <motion.p key={phase} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}
                  className="mx-auto mt-2 max-w-[30ch] text-[0.78rem] text-[#ece6d2]/55">
                  {phase === 'Breathe' && <>Slow breathing with a longer out-breath lowered anxiety in studies. <SourceTag tone="inherit" ids={['slowBreath', 'slowReview']} /></>}
                  {phase === 'Ground' && <>A shorter form of the NHS 5-4-3-2-1 grounding method. <SourceTag tone="inherit" ids={['grounding']} /></>}
                  {phase === 'Rest' && <>Kindness towards yourself goes with less anxiety and low mood. <SourceTag tone="inherit" ids={['selfCompassion', 'selfCompassionRx']} /></>}
                </motion.p>
              </AnimatePresence>
            </div>
            <div className="mt-3 flex gap-2">
              <button type="button" onClick={() => setRunning((r) => !r)} className="btn border border-white/20 text-[#ece6d2]" aria-label={running ? 'Pause' : 'Resume'}>
                {running ? <><Pause size={16} />Pause</> : <><Play size={16} />Resume</>}
              </button>
              <button type="button" onClick={restart} className="btn border border-white/20 text-[#ece6d2]" aria-label="Start again"><RotateCcw size={16} /></button>
            </div>
          </motion.div>
        ) : (
          <motion.div key="done" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EXHALE }} className="space-y-5">
            <p className="text-[#ece6d2]/75">How does your body feel now, compared with a minute ago?</p>
            <div className="grid grid-cols-3 gap-2">
              {(['lighter', 'same', 'heavier'] as const).map((f) => (
                <motion.button key={f} type="button" whileTap={{ scale: 0.95 }} onClick={() => { setFelt(f); buzz('tick') }} aria-pressed={felt === f}
                  className={`tap rounded-2xl border px-2 py-3 text-[0.95rem] capitalize transition-colors ${felt === f ? 'border-[#e8955a] bg-[#e8955a]/15' : 'border-white/15'}`}>
                  {f === 'same' ? 'About the same' : f}
                </motion.button>
              ))}
            </div>
            <AnimatePresence>
              {felt && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} transition={{ duration: 0.5, ease: EXHALE }} className="overflow-hidden">
                  <p className="text-[#ece6d2]/80">
                    {felt === 'lighter' && 'Good. You can come back to this any time, as often as you like.'}
                    {felt === 'same' && 'That is okay. One minute is short. Another round, or a longer breathing or muscle-relaxation tool, may suit you better.'}
                    {felt === 'heavier' && 'Thank you for being honest. You do not have to carry this alone. Talking to someone can help right now.'}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {felt === 'heavier'
                      ? <><Link to="/helplines" onClick={onClose} className="btn btn-alert no-underline">Talk to a helpline</Link><Link to="/companion" onClick={onClose} className="btn border border-white/20 text-[#ece6d2] no-underline">Write it out</Link></>
                      : <><button type="button" onClick={restart} className="btn bg-[#e8955a] text-[#1b120c]">Another minute</button><Link to="/toolkit" onClick={onClose} className="btn border border-white/20 text-[#ece6d2] no-underline">More calm tools</Link></>}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </Sheet>
  )
}
