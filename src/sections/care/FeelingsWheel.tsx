import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowRight } from 'lucide-react'
import { SourceTag } from '../../components/SourceTag'
import { EXHALE } from '../../utils/motion'
import { buzz } from '../../native'

/* Putting a feeling into words can turn its volume down. Pick the closest core feeling, then the closest word. */
export type ToolKey = 'breathe' | 'ground' | 'release' | 'unclench' | 'sound' | 'hope' | 'wave' | 'thought' | 'feel' | 'worry' | 'scan'
const CORE = [
  { k: 'sad', t: 'Sad', c: '#6f8fae', words: ['Lonely', 'Hurt', 'Hopeless', 'Disappointed', 'Grieving'], tool: 'hope', why: 'Your hope box holds the people and reasons that matter. Sadness is lighter when it is shared, so think of one person you could message.' },
  { k: 'scared', t: 'Scared', c: '#d49a4a', words: ['Anxious', 'Panicky', 'Insecure', 'Worried', 'Overwhelmed'], tool: 'breathe', why: 'A long, slow breath out tells your body the danger has passed.' },
  { k: 'angry', t: 'Angry', c: '#b0533f', words: ['Frustrated', 'Irritated', 'Resentful', 'Betrayed', 'Jealous'], tool: 'unclench', why: 'Anger lives in the body. Tensing and letting go burns some of it off safely.' },
  { k: 'ashamed', t: 'Ashamed', c: '#a77fa0', words: ['Guilty', 'Embarrassed', 'Worthless', 'Exposed', 'Regretful'], tool: 'thought', why: 'Shame often comes with a harsh thought about yourself. Check it as you would for a friend.' },
  { k: 'numb', t: 'Numb', c: '#87a08a', words: ['Empty', 'Flat', 'Tired', 'Disconnected', 'Bored'], tool: 'ground', why: 'When you feel far away, your senses are the quickest way back into the room.' },
  { k: 'okay', t: 'Okay', c: '#7fb5a3', words: ['Calm', 'Relieved', 'Hopeful', 'Grateful', 'Content'], tool: 'hope', why: 'Worth keeping. Save something from this moment for a harder day.' },
] as const
const TOOL_NAME: Record<string, string> = { hope: 'Open your hope box', breathe: 'Breathe it down', unclench: 'Unclench', thought: 'Check the thought', ground: 'Ground yourself' }

const SPRING = { type: 'spring', stiffness: 60, damping: 16 } as const
const R1 = 92, R2 = 150, CX = 160, CY = 160
const polar = (r: number, a: number) => [CX + r * Math.sin(a), CY - r * Math.cos(a)]
function arc(r0: number, r1: number, a0: number, a1: number) {
  const [x0, y0] = polar(r1, a0), [x1, y1] = polar(r1, a1), [x2, y2] = polar(r0, a1), [x3, y3] = polar(r0, a0)
  const big = a1 - a0 > Math.PI ? 1 : 0
  return `M${x0} ${y0} A${r1} ${r1} 0 ${big} 1 ${x1} ${y1} L${x2} ${y2} A${r0} ${r0} 0 ${big} 0 ${x3} ${y3} Z`
}

export function FeelingsWheel({ onTool }: { onTool: (t: ToolKey) => void }) {
  const [core, setCore] = useState<number | null>(null)
  const [word, setWord] = useState<string | null>(null)
  const reduce = useReducedMotion()
  const n = CORE.length, step = (Math.PI * 2) / n
  const rot = core === null ? 0 : -(core * step + step / 2) * (180 / Math.PI) // brings the chosen slice to the top
  const C = core === null ? null : CORE[core]

  return (
    <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
      <div className="relative mx-auto w-full max-w-[30rem]">
        <motion.svg viewBox="0 0 320 320" className="w-full overflow-visible" animate={{ rotate: reduce ? 0 : rot }} transition={SPRING} role="group" aria-label="Feelings wheel">
          {CORE.map((c, i) => {
            const a0 = i * step, a1 = a0 + step, mid = a0 + step / 2
            const [lx, ly] = polar((R1 + 24) / 2 + 8, mid)
            const on = core === i
            return (
              <g key={c.k}>
                <motion.path d={arc(24, R1, a0 + 0.01, a1 - 0.01)} fill={c.c} role="button" tabIndex={0} aria-label={c.t} aria-pressed={on}
                  onClick={() => { setCore(i); setWord(null); buzz('tick') }} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setCore(i); setWord(null) } }}
                  animate={{ opacity: core === null || on ? 1 : 0.45, scale: on ? 1.04 : 1 }} style={{ transformOrigin: `${CX}px ${CY}px`, cursor: 'pointer' }}
                  whileHover={{ scale: 1.05 }} transition={{ duration: 0.4, ease: EXHALE }} />
                <motion.text x={lx} y={ly} textAnchor="middle" dominantBaseline="middle" fontSize="13" fontWeight="600" fill="#1d2320" pointerEvents="none"
                  animate={{ rotate: reduce ? 0 : -rot }} transition={SPRING}>{c.t}</motion.text>
                {c.words.map((w, j) => {
                  const s = step / c.words.length, b0 = a0 + j * s, b1 = b0 + s, bm = b0 + s / 2
                  const [wx, wy] = polar((R1 + R2) / 2 + 4, bm)
                  const picked = word === w
                  return (
                    <g key={w}>
                      <motion.path d={arc(R1 + 4, R2, b0 + 0.008, b1 - 0.008)} fill={c.c} role="button" tabIndex={on ? 0 : -1} aria-label={w} aria-pressed={picked}
                        onClick={() => { setCore(i); setWord(w); buzz('in') }} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setCore(i); setWord(w) } }}
                        initial={false} animate={{ opacity: on ? (picked ? 1 : 0.6) : core === null ? 0.32 : 0.12 }} whileHover={{ opacity: 1 }}
                        style={{ cursor: 'pointer' }} transition={{ duration: 0.5 }} />
                      <motion.text x={wx} y={wy} textAnchor="middle" dominantBaseline="middle" fontSize="9.5" fill="#1d2320" pointerEvents="none"
                        initial={false} animate={{ rotate: reduce ? 0 : -rot, opacity: on ? 1 : 0 }} transition={SPRING}>{w}</motion.text>
                    </g>
                  )
                })}
              </g>
            )
          })}
          <circle cx={CX} cy={CY} r="22" fill="var(--surface)" stroke="var(--line)" />
        </motion.svg>
        {!reduce && <motion.span aria-hidden="true" className="pointer-events-none absolute inset-[18%] -z-10 rounded-full bg-[radial-gradient(circle,var(--glow),transparent_70%)] opacity-30" animate={{ scale: [0.9, 1.08, 0.9] }} transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }} />}
      </div>

      <div>
        <h3 className="text-[2rem]">Name it to tame it</h3>
        <p className="mt-2 text-[1.08rem]">Putting a feeling into words quietens the brain’s alarm a little. Tap the closest feeling on the wheel, then the closest word. <SourceTag ids={['affectLabel']} /></p>
        <AnimatePresence mode="wait">
          <motion.div key={`${core}-${word}`} initial={{ opacity: 0, y: 10, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.55, ease: EXHALE }} className="mt-6">
            {!C && <p className="serif text-[1.5rem] text-muted">Which is closest, right now?</p>}
            {C && !word && (
              <div>
                <p className="serif text-[1.6rem]">Some kind of <span style={{ color: C.c }} className="ital">{C.t.toLowerCase()}</span>.</p>
                <div className="mt-3 flex flex-wrap gap-2">{C.words.map((w) => <button key={w} type="button" onClick={() => { setWord(w); buzz('in') }} className="tap rounded-full border border-line px-4">{w}</button>)}</div>
              </div>
            )}
            {C && word && (
              <div className="card p-5" style={{ borderColor: C.c }}>
                <p className="serif text-[1.9rem]">“I feel <span className="ital" style={{ color: C.c }}>{word.toLowerCase()}</span>.”</p>
                <p className="mt-2 text-muted">Say it once, slowly, out loud or in your head. That is the whole step. Feelings are information, not instructions.</p>
                <p className="mt-4">{C.why}</p>
                <button type="button" onClick={() => onTool(C.tool)} className="btn btn-accent mt-4">{TOOL_NAME[C.tool]}<ArrowRight size={16} /></button>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
        {core !== null && <button type="button" onClick={() => { setCore(null); setWord(null) }} className="mt-4 text-[0.92rem] text-muted underline underline-offset-4">Start again</button>}
      </div>
    </div>
  )
}
