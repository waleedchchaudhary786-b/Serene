import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Pause, Play, RotateCcw } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Sheet } from './Sheet'
import { EXHALE } from '../utils/motion'
import { buzz, buzzBreath, holdAwake, stopBuzz } from '../native'
import { local } from '../services/store'
import { SourceTag } from './SourceTag'
import { BuddyFace } from './chat/Face'
import type { Expression } from '../services/buddyMood'
import { practise } from '../services/practice'
import { useTheme } from '../theme/ThemeProvider'

/* One minute, three movements: slow the breath, come back to the room, leave with one kind sentence.
   Built for the moment someone opens the app with their heart racing, so there is one line of words at a time and nothing else
   to read. The minute itself is the picture: it starts at night, and by the end it is getting light. */

type Step = { at: number; len: number; kind: 'in' | 'out' | 'see' | 'hear' | 'feel' | 'kind'; text: string }
const STEPS: Step[] = [
  { at: 0, len: 4, kind: 'in', text: 'Breathe in' }, { at: 4, len: 6, kind: 'out', text: 'And out, slowly' },
  { at: 10, len: 4, kind: 'in', text: 'In through your nose' }, { at: 14, len: 6, kind: 'out', text: 'Longer on the way out' },
  { at: 20, len: 4, kind: 'in', text: 'Once more, in' }, { at: 24, len: 6, kind: 'out', text: 'Let your shoulders drop' },
  { at: 30, len: 8, kind: 'see', text: 'Find three things you can see' },
  { at: 38, len: 7, kind: 'hear', text: 'Two things you can hear' },
  { at: 45, len: 6, kind: 'feel', text: 'One thing you can feel, like your feet' },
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
  const [round, setRound] = useState(0) // goes up with every restart, so the clock starts over even when it is already running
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
      if (s >= TOTAL) { setT(TOTAL); setRunning(false); setDone(true); buzz('done'); practise('reset'); local.set('resets', local.get('resets', 0) + 1); return }
      setT(s); id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [running, round]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { holdAwake(open && running); return () => { holdAwake(false) } }, [open, running])

  const idx = Math.max(0, STEPS.findIndex((s) => t >= s.at && t < s.at + s.len))
  const step = STEPS[idx]
  useEffect(() => {
    if (!running || idx === last.current) return
    last.current = idx
    if (step.kind === 'in' || step.kind === 'out') { buzzBreath(step.kind, step.len); return stopBuzz }
    else buzz('tick')
  }, [idx, running, step.kind, round])


  // while grounding, the face looks around with you and winks each time a new thing to notice appears
  const since = t - step.at
  const found = (step.kind === 'see' || step.kind === 'hear' || step.kind === 'feel') && since % 1.4 < 0.55 && since < (step.kind === 'see' ? 3 : step.kind === 'hear' ? 2 : 1) * 1.4
  const look: Expression = step.kind === 'in' ? 'inhale' : step.kind === 'out' ? 'exhale'
    : found ? 'wink' : step.kind === 'see' ? 'curious' : step.kind === 'hear' ? 'listening' : step.kind === 'feel' ? 'calm' : 'happy'
  const restart = () => { setT(0); setDone(false); setFelt(null); last.current = -1; setRound((n) => n + 1); setRunning(true); buzz('tick') }

  const night = useTheme().theme === 'night' // after dark it is Mahtab, the moon, who climbs
  const turn = reduce ? { duration: 0 } : { duration: step.kind === 'in' || step.kind === 'out' ? step.len : 3, ease: 'easeInOut' as const }
  // the whole minute lifts the face from behind the hill; each breath in lifts it a little more, each breath out lets it down
  const climb = done ? 1 : (step.at + step.len) / TOTAL, sunY = done ? -56 : -46 - climb * 10 - (step.kind === 'in' ? 10 : 0)
  const count = step.kind === 'see' ? 3 : 0
  const say = done ? 'That was one minute.' : step.kind === 'kind' ? kind : step.text

  return (
    <Sheet open={open} onClose={onClose} id="reset" tone="night" bare label={<>One-minute reset</>}
      title={<span className="rs-say" aria-live="polite"><AnimatePresence mode="wait" initial={false}><motion.span key={say} className="block" initial={{ opacity: 0, y: reduce ? 0 : 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.45, ease: EXHALE }}>{say}</motion.span></AnimatePresence></span>}
      scene={<div className="rs-sky" data-moon={night || undefined} aria-hidden="true"><i className="rs-s1" style={{ opacity: climb > 0.3 ? 1 : climb * 1.6 }} /><i className="rs-s2" style={{ opacity: climb > 0.62 ? (climb - 0.55) * 2.2 : 0 }} />
        <svg viewBox="0 0 390 200" preserveAspectRatio="xMidYMin slice" style={{ opacity: night ? 1 - climb * 0.6 : Math.max(0, 1 - climb * 1.7) }}><path d="M36 92h.01M74 150h.01M118 118h.01M160 172h.01M214 132h.01M252 96h.01M296 160h.01M338 118h.01M364 176h.01M20 166h.01M190 88h.01" stroke="#f4e3b4" strokeWidth="3" strokeLinecap="round" /></svg></div>}>
      <div className="rs" data-done={done || undefined} data-moon={night || undefined}>
        <div className="rs-air" aria-hidden="true">
          <motion.div className="rs-sun" initial={false} animate={{ y: `${sunY}%` }} transition={turn}>
            <span className="rs-glow" />
            <BuddyFace key={round} size={180} still force={done ? (felt === 'lighter' ? 'joy' : felt === 'heavier' ? 'caring' : felt === 'same' ? 'calm' : 'happy') : look} breath={running && !reduce && (step.kind === 'in' || step.kind === 'out') ? { phase: step.kind, s: step.len } : undefined} />
          </motion.div>
          <Valley lit={t >= 30 || done ? (step.kind === 'see' && !done ? Math.min(count, Math.floor((t - 30) / 1.4) + 1) : 3) : 0} birds={t >= 38 || done ? (step.kind === 'hear' && !done ? Math.min(2, Math.floor((t - 38) / 1.6) + 1) : 2) : 0} still={!!reduce} day={climb > 0.55} />
        </div>
        <div className="rs-ground">
          <svg className="rs-edge" viewBox="0 0 400 36" preserveAspectRatio="none" aria-hidden="true"><path d="M0 22C60 4 130 2 200 14S330 32 400 16V36H0Z" fill="#1f3a33" /></svg>
          {!done ? (
            <>
              <div className="rs-bars" role="progressbar" aria-label="One minute" aria-valuemin={0} aria-valuemax={TOTAL} aria-valuenow={Math.floor(t)}>
                {([[0, 30], [30, 21], [51, 9]] as const).map(([at, len]) => <i key={at}><b style={{ transform: `scaleX(${Math.max(0, Math.min(1, (t - at) / len))})` }} /></i>)}
              </div>
              <div className="mt-5 flex justify-center gap-3">
                <button type="button" onClick={() => setRunning((r) => !r)} className="rs-b">{running ? <><Pause size={16} />Pause</> : <><Play size={16} />Resume</>}</button>
                <button type="button" onClick={restart} className="rs-b !px-4" aria-label="Start again"><motion.span className="inline-flex" initial={false} animate={{ rotate: reduce ? 0 : round * -360 }} transition={{ duration: 0.7, ease: EXHALE }}><RotateCcw size={17} /></motion.span></button>
              </div>
            </>
          ) : (
            <motion.div initial={{ opacity: 0, y: reduce ? 0 : 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EXHALE }}>
              <p className="text-center text-[1.1rem]">How does your body feel now?</p>
              <div className="rs-pick">
                {(['lighter', 'same', 'heavier'] as const).map((f) => (
                  <button key={f} type="button" onClick={() => { setFelt(f); buzz('tick') }} aria-pressed={felt === f}><FeltPane f={f} /><span>{f === 'lighter' ? 'Lighter' : f === 'same' ? 'About the same' : 'Heavier'}</span></button>
                ))}
              </div>
              <AnimatePresence initial={false} mode="wait">
                {felt && (
                  <motion.div key={felt} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} transition={{ duration: 0.45, ease: EXHALE }} className="overflow-hidden">
                    <p className="mx-auto max-w-[36ch] pt-5 text-center">
                      {felt === 'lighter' ? 'Good. Come back to this any time.' : felt === 'same' ? 'That is okay. One minute is short.' : 'Thank you for being honest. Talking to someone can help right now.'}
                    </p>
                    <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                      {felt === 'heavier'
                        ? <><Link to="/helplines" onClick={onClose} className="btn btn-alert h-12 px-5 no-underline">Talk to a helpline</Link><Link to="/companion" onClick={onClose} className="rs-b">Write it out</Link></>
                        : <><button type="button" onClick={restart} className="rs-b !border-transparent !bg-[#f7c873] !text-[#2a1a0a]">Another minute</button><Link to="/toolkit" onClick={onClose} className="rs-b">More calm tools</Link></>}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              <details className="mt-5 text-center text-[0.92rem]">
                <summary className="inline-flex min-h-11 cursor-pointer list-none items-center underline underline-offset-4 opacity-80">Why this works</summary>
                <div className="space-y-2 pt-1 text-start opacity-90">
                  <p>Slow breathing with a longer out-breath lowered anxiety in studies. <SourceTag tone="inherit" ids={['slowBreath', 'slowReview']} /></p>
                  <p>A shorter form of the NHS 5-4-3-2-1 grounding method. <SourceTag tone="inherit" ids={['grounding']} /></p>
                  <p>Kindness towards yourself goes with less anxiety and low mood. <SourceTag tone="inherit" ids={['selfCompassion', 'selfCompassionRx']} /></p>
                </div>
              </details>
            </motion.div>
          )}
        </div>
      </div>
    </Sheet>
  )
}

/** The valley: three houses whose windows light as you find three things to see, and two birds for the two things you hear. */
function Valley({ lit, birds, still, day }: { lit: number; birds: number; still: boolean; day: boolean }) {
  const HOUSE = [[92, 92, 1], [276, 86, 0.86], [330, 104, 1.1]] as const
  return (
    <svg className="rs-far" viewBox="0 0 400 150" preserveAspectRatio="xMidYMax slice">
      <path className="rs-h1" d="M0 78C52 50 112 58 166 74S296 86 340 62 388 50 400 54V150H0Z" fill={day ? '#6f8f80' : '#33465f'} />
      <path className="rs-h2" d="M0 104C60 82 128 92 200 102S336 98 400 84V150H0Z" fill={day ? '#3f6f60' : '#24384a'} />
      <path d="M40 104V84M52 102V76M64 101V86M214 106V84M226 107V90M372 96V72" stroke="#14252a" strokeOpacity=".7" strokeWidth="7" strokeLinecap="round" />
      {HOUSE.map(([x, y, k], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${k})`}>
          <path d="M-13 20V2H13V20Z" fill={day ? '#f3ecdf' : '#46586b'} className="rs-h1" /><path d="M-17 3L0 -11L17 3Z" fill="#b04a2e" />
          <circle cy="11" r="17" fill="#f7c873" opacity={i < lit ? 0.35 : 0} className="transition-opacity duration-700" />
          <path d="M-4.500 20V11a4.500 4.500 0 0 1 9 0V20Z" fill={i < lit ? '#ffdf9f' : '#1b2a3c'} className="transition-[fill] duration-700" />
        </g>
      ))}
      {[[52, 14, -120], [304, 4, 130]].map(([x, y, from], i) => (
        <motion.path key={i} d={`M${x} ${y}q7 -8 12 0q7 -8 12 0`} fill="none" stroke="#fff6e4" strokeWidth="3" strokeLinecap="round" initial={false} animate={i < birds ? { x: 0, y: 0, opacity: 1 } : { x: from, y: -30, opacity: 0 }} transition={still ? { duration: 0 } : { duration: 1.5, ease: EXHALE }} />
      ))}
    </svg>
  )
}

/** Three small mornings: the sun well up, the sun on the hill, the sun behind a cloud. */
function FeltPane({ f }: { f: 'lighter' | 'same' | 'heavier' }) {
  const [sky, sy] = f === 'lighter' ? ['#f6c79a', 30] : f === 'same' ? ['#d98a5a', 58] : ['#5d7686', 34]
  return (
    <span className="rs-pane" aria-hidden="true"><svg viewBox="0 0 80 88"><rect width="80" height="88" fill={sky as string} /><circle cx="40" cy={sy as number} r="16" fill={f === 'heavier' ? '#d9c9a4' : '#fbe3b0'} />
      {f === 'heavier' && <><path d="M14 50a10 10 0 0 1 4 -19a15 15 0 0 1 28 -3a12 12 0 0 1 18 11a8 8 0 0 1 -3 11Z" fill="#e9e2d2" /><path d="M24 56l-3 7M38 56l-3 7M52 56l-3 7" stroke="#dfe8ea" strokeWidth="2.400" strokeLinecap="round" /></>}
      <path d="M0 68C22 56 52 66 80 58V88H0Z" fill={f === 'heavier' ? '#2f4552' : '#4e7565'} /><path d="M0 79C26 71 54 79 80 73V88H0Z" fill={f === 'heavier' ? '#22333e' : '#2f5d50'} /></svg></span>
  )
}
