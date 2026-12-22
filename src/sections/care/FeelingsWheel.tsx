import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, useReducedMotion, useInView } from 'motion/react'
import { motion } from '../../utils/loop'
import { ArrowRight, RotateCcw } from 'lucide-react'
import { SourceTag } from '../../components/SourceTag'
import { EXHALE } from '../../utils/motion'
import { buzz } from '../../native'
import { practise } from '../../services/practice'

/* Putting a feeling into words can turn its volume down.
   Six feelings float like petals. Tap one and it blooms in the middle, opening into the words that sit inside it. */
export type ToolKey = 'breathe' | 'ground' | 'release' | 'unclench' | 'sound' | 'hope' | 'wave' | 'thought' | 'feel' | 'worry' | 'scan' | 'untangle' | 'kind'
const CORE = [
  { k: 'sad', t: 'Sad', g: '◌', c: '#1d2b45', fg: '#eae5d8', words: ['Lonely', 'Hurt', 'Hopeless', 'Disappointed', 'Grieving'], tool: 'hope', why: 'Your hope box holds the people and reasons that matter. Sadness is lighter when it is shared, so think of one person you could message.' },
  { k: 'scared', t: 'Scared', g: '✺', c: '#e9b48c', fg: '#1d2320', words: ['Anxious', 'Panicky', 'Insecure', 'Worried', 'Overwhelmed'], tool: 'breathe', why: 'A long, slow breath out tells your body the danger has passed.' },
  { k: 'angry', t: 'Angry', g: '≈', c: '#b04a2e', fg: '#fff6ec', words: ['Frustrated', 'Irritated', 'Resentful', 'Betrayed', 'Jealous'], tool: 'unclench', why: 'Anger lives in the body. Tensing and letting go burns some of it off safely.' },
  { k: 'ashamed', t: 'Ashamed', g: '○', c: '#c98b6b', fg: '#1d2320', words: ['Guilty', 'Embarrassed', 'Worthless', 'Exposed', 'Regretful'], tool: 'thought', why: 'Shame often comes with a harsh thought about yourself. Check it as you would for a friend.' },
  { k: 'numb', t: 'Numb', g: '·', c: '#c9d3c6', fg: '#1d2320', words: ['Empty', 'Flat', 'Tired', 'Disconnected', 'Bored'], tool: 'ground', why: 'When you feel far away, your senses are the quickest way back into the room.' },
  { k: 'okay', t: 'Okay', g: '✦', c: '#2f5d50', fg: '#f3ecdf', words: ['Calm', 'Relieved', 'Hopeful', 'Grateful', 'Content'], tool: 'hope', why: 'Worth keeping. Save something from this moment for a harder day.' },
] as const
const TOOL_NAME: Record<string, string> = { hope: 'Open your hope box', breathe: 'Breathe it down', unclench: 'Unclench', thought: 'Check the thought', ground: 'Ground yourself' }
const at = (r: number, i: number, n: number, turn = 0) => { const a = (i / n) * Math.PI * 2 - Math.PI / 2 + turn; return { x: Math.cos(a) * r, y: Math.sin(a) * r } }

export function FeelingsWheel({ onTool }: { onTool: (t: ToolKey) => void }) {
  const [core, setCore] = useState<number | null>(null)
  const [word, setWord] = useState<string | null>(null)
  const box = useRef<HTMLDivElement>(null)
  // the wheel's slow breathing and ripples only run while it is on screen
  const inView = useInView(box, { margin: '100px' })
  const reduce = useReducedMotion() || !inView
  const [size, setSize] = useState(420)
  useEffect(() => {
    const el = box.current; if (!el) return
    const ro = new ResizeObserver(([e]) => setSize(e.contentRect.width)); ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const C = core === null ? null : CORE[core]
  const pick = (i: number) => { setCore(i); setWord(null); buzz('in') }
  const reset = () => { setCore(null); setWord(null); buzz('tick') }
  const petal = size * 0.25, R = size * 0.31, Rw = size * 0.37, small = size * 0.12
  const spring = { type: 'spring', stiffness: 120, damping: 16, mass: 0.9 } as const

  return (
    <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
      <div ref={box} className="relative mx-auto aspect-square w-full max-w-[30rem] select-none" role="group" aria-label="Feelings">
        {/* a wash of the chosen colour, breathing */}
        <motion.div aria-hidden="true" className="absolute inset-[6%] rounded-full blur-2xl"
          animate={{ background: `radial-gradient(circle, ${C ? C.c : '#d49a4a'}40, transparent 66%)`, scale: reduce ? 1 : [0.92, 1.06, 0.92] }}
          transition={{ background: { duration: 0.9 }, scale: reduce ? { duration: 0.6 } : { duration: 10, repeat: Infinity, ease: 'easeInOut' } }}
          style={{ willChange: 'transform' }} />
        {/* slow orbit rings */}
        {/* quiet rings, like the breathing tool, with one small marker travelling round */}
        {[0.48, 0.37, 0.2].map((r, k) => (
          <div key={r} aria-hidden="true" className={`absolute rounded-full border ${k === 1 ? 'border-accent/25' : 'border-ink/10'}`} style={{ inset: `${50 - r * 100}%` }} />
        ))}
        {!reduce && (
          <motion.div aria-hidden="true" className="absolute inset-[2%]" animate={{ rotate: 360 }} transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}>
            <span className="absolute top-0 left-1/2 size-2 -translate-x-1/2 rounded-full bg-glow shadow-[0_0_10px_2px_var(--glow)]" />
          </motion.div>
        )}

        {/* threads from the bloom to its words */}
        <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" viewBox={`${-size / 2} ${-size / 2} ${size} ${size}`}>
          <AnimatePresence>
            {C && C.words.map((w, i) => {
              const p = at(Rw, i, C.words.length, 0.25)
              return <motion.path key={`${C.k}-${w}`} d={`M0 0 Q ${p.x * 0.4 + p.y * 0.15} ${p.y * 0.4 - p.x * 0.15} ${p.x} ${p.y}`} fill="none" stroke={word === w ? C.c : 'var(--ink)'} strokeOpacity={word === w ? 1 : 0.35} strokeWidth={word === w ? 2 : 1} strokeDasharray={word === w ? undefined : '2 5'} strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: word && word !== w ? 0.2 : 0.65 }} exit={{ pathLength: 0, opacity: 0 }} transition={{ delay: 0.15 + i * 0.07, duration: 0.6, ease: EXHALE }} />
            })}
          </AnimatePresence>
        </svg>

        {/* the six feelings */}
        {CORE.map((c, i) => {
          const chosen = core === i
          const idle = at(R, i, CORE.length)
          const rim = at(size * 0.43, i, CORE.length, Math.PI / 6) // inside the edge, so nothing is cut off on phones
          const pos = core === null ? idle : chosen ? { x: 0, y: 0 } : rim
          const dim = core === null ? petal : chosen ? size * 0.3 : small
          return (
            <motion.button key={c.k} type="button" onClick={() => (chosen ? reset() : pick(i))} aria-pressed={chosen} aria-label={chosen ? `${c.t}, tap to choose again` : c.t}
              className="absolute top-1/2 left-1/2 z-10 grid place-items-center rounded-full" style={{ color: c.fg }}
              initial={false} animate={{ x: pos.x - dim / 2, y: pos.y - dim / 2, width: dim, height: dim, opacity: core === null || chosen ? 1 : 0.8 }}
              whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.94 }} transition={spring}>
              {/* the petal: softly lit, its outline breathing on its own rhythm */}
              <motion.span aria-hidden="true" className="absolute inset-0"
                style={{ background: c.c, borderRadius: '50%', boxShadow: '0 22px 40px -26px rgba(20,25,22,0.55), inset 0 0 0 1px rgba(0,0,0,0.06)' }}
                animate={reduce ? { scale: 1 } : { scale: [1, 1.04, 1] }}
                transition={reduce ? { duration: 0.4 } : { duration: 10, repeat: Infinity, ease: 'easeInOut', delay: i * 1.6 }} />
              {!reduce && core === null && (
                <motion.span aria-hidden="true" className="absolute inset-0 rounded-full border" style={{ borderColor: c.c }}
                  animate={{ scale: [1, 1.3], opacity: [0.45, 0] }} transition={{ duration: 4, repeat: Infinity, delay: i * 0.7, ease: 'easeOut' }} />
              )}
              {chosen && !reduce && [0, 1].map((k) => (
                <motion.span key={k} aria-hidden="true" className="absolute inset-0 rounded-full border" style={{ borderColor: c.c }}
                  animate={{ scale: [1, 1.7], opacity: [0.6, 0] }} transition={{ duration: 2.8, repeat: Infinity, delay: k * 1.4, ease: 'easeOut' }} />
              ))}
              <AnimatePresence mode="wait">
                <motion.span key={chosen && word ? word : c.t} className="serif relative flex flex-col items-center px-1 text-center leading-none"
                  initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: core !== null && !chosen ? 0 : 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} transition={{ duration: 0.3 }}
                  style={{ fontSize: chosen ? Math.max(15, size * 0.046) : Math.max(13, size * 0.037) }}>
                  <span aria-hidden="true" className="mb-1 font-mono text-[0.6rem] tracking-[0.16em] uppercase opacity-70">{c.g} {String(i + 1).padStart(2, '0')}</span>
                  <span className={chosen && word ? 'ital' : ''}>{chosen && word ? word : c.t}</span>
                </motion.span>
              </AnimatePresence>
            </motion.button>
          )
        })}

        {/* the words open out around the bloom */}
        <AnimatePresence>
          {C && C.words.map((w, i) => {
            const p = at(Rw, i, C.words.length, 0.25)
            const on = word === w
            return (
              <motion.div key={`${C.k}-${w}`} className="absolute top-1/2 left-1/2 z-20 h-0 w-0"
                initial={{ x: 0, y: 0, opacity: 0 }} animate={{ x: p.x, y: p.y, opacity: 1 }} exit={{ x: 0, y: 0, opacity: 0, transition: { duration: 0.3 } }}
                transition={{ type: 'spring', stiffness: 200, damping: 18, delay: 0.12 + i * 0.06 }}>
                <motion.button type="button" onClick={() => { setWord(w); buzz('done'); practise('feelings') }} aria-pressed={on}
                  className="tap absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 rounded-full border px-4 text-[0.92rem] whitespace-nowrap shadow-[0_14px_30px_-22px_rgba(20,25,22,0.6)]"
                  style={{ borderColor: on ? C.c : 'var(--line)' }}
                  initial={{ scale: 0 }} animate={{ scale: on ? 1.1 : word ? 0.92 : 1, opacity: word && !on ? 0.5 : 1, backgroundColor: on ? C.c : 'var(--surface)', color: on ? C.fg : 'var(--ink)' }}
                  whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }} transition={{ type: 'spring', stiffness: 260, damping: 18 }}>
                  {w}
                </motion.button>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>

      <div>
        <p className="label">◎ name it · step {core === null ? 1 : word ? 3 : 2} of 3</p>
        <h3 className="mt-2 text-[2rem]">Name it to <span className="ital text-accent">tame it</span></h3>
        <p className="mt-2 text-[1.08rem]">Putting a feeling into words quietens the brain’s alarm a little. Tap the closest feeling, then the word that fits best. <SourceTag ids={['affectLabel']} /></p>
        <AnimatePresence mode="wait">
          <motion.div key={`${core}-${word}`} initial={{ opacity: 0, y: 10, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.55, ease: EXHALE }} className="mt-6">
            {!C && <p className="serif text-[1.5rem] text-muted">Which one is closest, right now?</p>}
            {C && !word && <p className="serif text-[1.6rem]">Some kind of <span className="ital text-accent">{C.t.toLowerCase()}</span>. Which word fits?</p>}
            {C && word && (
              <div className="card relative overflow-hidden p-5 pl-6">
                <motion.span aria-hidden="true" className="absolute inset-y-0 left-0 w-1.5 origin-top" style={{ background: C.c }} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: 0.8, ease: EXHALE }} />
                <motion.span aria-hidden="true" className="absolute -top-10 -right-10 size-32 rounded-full" style={{ background: `radial-gradient(circle, ${C.c}40, transparent 70%)` }}
                  animate={reduce ? {} : { scale: [1, 1.2, 1] }} transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }} />
                <p className="label relative">say it once, slowly</p>
                <p className="serif relative mt-2 text-[1.9rem]">“I feel <span className="ital text-accent">{word.toLowerCase()}</span>.”</p>
                <p className="relative mt-2 text-muted">Out loud or in your head. That is the whole step. Feelings are information, not instructions.</p>
                <p className="relative mt-4">{C.why}</p>
                <button type="button" onClick={() => onTool(C.tool)} className="btn btn-accent relative mt-4">{TOOL_NAME[C.tool]}<ArrowRight size={16} /></button>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
        {core !== null && <button type="button" onClick={reset} className="mt-4 inline-flex items-center gap-1.5 text-[0.92rem] text-muted underline underline-offset-4"><RotateCcw size={14} />Start again</button>}
      </div>
    </div>
  )
}
