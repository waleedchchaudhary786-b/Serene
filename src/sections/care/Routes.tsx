import { Ico } from '../../components/Ico'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowRight, X } from 'lucide-react'
import { EXHALE, LIQUID } from '../../utils/motion'
import type { ToolKey } from '../../data/tools'

/* Routes: a short chain of tools for a particular moment, one after another, with a pill that shows the way. */
export const ROUTES = {
  panic: { t: 'Panicking', g: 'panic', tools: ['breathe', 'ground'] as ToolKey[] },
  spiral: { t: 'Spiralling', g: 'spiral', tools: ['worry', 'thought'] as ToolKey[] },
  sleep: { t: 'Can’t sleep', g: 'asleep', tools: ['breathe', 'unclench', 'sound'] as ToolKey[] },
  angry: { t: 'Angry', g: 'angry', tools: ['unclench', 'breathe', 'release'] as ToolKey[] },
  numb: { t: 'Numb', g: 'numb', tools: ['ground', 'unclench'] as ToolKey[] },
} as const
export type RouteKey = keyof typeof ROUTES
const NAMES: Record<ToolKey, string> = { breathe: 'Breathe', ground: 'Ground', release: 'Release', unclench: 'Unclench', sound: 'Sounds', thought: 'Thought check', worry: 'Worry jar', untangle: 'Untangle', kind: 'Kinder words' }

/** The moments people arrive with. Each one starts a short chain of tools. */
export function Starts({ active, onStart }: { active: RouteKey | null; onStart: (r: RouteKey | null) => void }) {
  return (
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 text-[0.95rem] text-muted">Right now I’m…</span>
        {(Object.keys(ROUTES) as RouteKey[]).map((k, i) => (
          <motion.button key={k} type="button" onClick={() => onStart(active === k ? null : k)} aria-pressed={active === k}
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.06, duration: 0.5, ease: EXHALE }} whileTap={{ scale: 0.95 }}
            className={`tap relative rounded-full border px-4 text-[0.95rem] transition-colors duration-500 ${active === k ? 'border-transparent text-on-accent' : 'border-line bg-surface/70 hover:border-accent'}`}>
            {active === k && <motion.span layoutId="route-pill" className="absolute inset-0 rounded-full bg-accent" transition={LIQUID} />}
            <span className="relative"><Ico n={ROUTES[k].g} lead />{ROUTES[k].t}</span>
          </motion.button>
        ))}
      </div>
  )
}

/** The pill that shows the way through a chain. It floats above the bottom bar on phones and the page edge on larger screens. */
export function Guide({ active, step, onStart, onStep }: { active: RouteKey | null; step: number; onStart: (r: RouteKey | null) => void; onStep: (n: number) => void }) {
  const reduce = useReducedMotion()
  const R = active ? ROUTES[active] : null
  return (
      <AnimatePresence>
        {R && (
          <motion.div key={active} role="status" aria-live="polite"
            initial={{ opacity: 0, y: reduce ? 0 : 40, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: reduce ? 0 : 40 }} transition={{ type: 'spring', stiffness: 260, damping: 26 }}
            className="fixed inset-x-3 bottom-[calc(6.4rem+env(safe-area-inset-bottom))] z-40 mx-auto flex max-w-xl items-center gap-2 rounded-full border border-line bg-surface/95 p-1.5 pl-4 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.45)] backdrop-blur lg:bottom-6">
            <span className="hidden font-mono text-[0.7rem] uppercase tracking-[0.12em] text-muted sm:inline">{R.t}</span>
            <ol className="flex flex-1 items-center gap-1 overflow-hidden">
              {R.tools.map((t, i) => (
                <li key={t} className="flex min-w-0 items-center gap-1">
                  <button type="button" onClick={() => onStep(i)} className={`relative truncate rounded-full px-2.5 py-1.5 text-[0.85rem] ${i === step ? 'font-semibold text-on-accent' : i < step ? 'text-accent' : 'text-muted'}`}>
                    {i === step && <motion.span layoutId="route-step" className="absolute inset-0 rounded-full bg-accent" transition={LIQUID} />}
                    <span className="relative">{i < step ? '✓ ' : ''}{NAMES[t]}</span>
                  </button>
                  {i < R.tools.length - 1 && <span aria-hidden="true" className="text-muted">·</span>}
                </li>
              ))}
            </ol>
            <button type="button" onClick={() => onStep(step + 1)} className="btn btn-accent h-10 shrink-0 px-4 text-[0.88rem]">{step === R.tools.length - 1 ? 'Done' : 'Next'}<ArrowRight size={15} /></button>
            <button type="button" onClick={() => onStart(null)} aria-label="End this route" className="tap grid size-10 shrink-0 place-items-center rounded-full text-muted"><X size={16} /></button>
          </motion.div>
        )}
      </AnimatePresence>
  )
}
