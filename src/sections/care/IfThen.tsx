import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Check, Trash2 } from 'lucide-react'
import { SourceTag } from '../../components/SourceTag'
import { EXHALE } from '../../utils/motion'
import { buzz } from '../../native'
import { local } from '../../services/store'
import { markShowedUp } from '../../services/care'

/* "When this happens, I will do that." Tying a small act to something that already happens makes it far likelier to happen. */
const WHEN = ['When I wake up', 'After I brush my teeth', 'When I sit down with chai', 'When I get home', 'After dinner', 'When I get into bed']
const THEN = ['I will drink a glass of water', 'I will stand outside for five minutes', 'I will take three slow breaths', 'I will message one person', 'I will write one line in my journal', 'I will put my phone in another room']
type Plan = { id: string; a: string; b: string; days: string[] }
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }

function Reel({ label, items, i, set }: { label: string; items: string[]; i: number; set: (n: number) => void }) {
  return (
    <div>
      <p className="label">{label}</p>
      <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label={label}>
        {items.map((x, k) => (
          <button key={x} type="button" role="radio" aria-checked={i === k} onClick={() => { set(k); buzz('tick') }} className={`tap rounded-full border px-4 py-2 text-[0.93rem] transition-colors duration-300 ${i === k ? 'border-accent bg-accent text-on-accent' : 'border-line bg-surface hover:border-ink/30'}`}>{x}</button>
        ))}
      </div>
    </div>
  )
}
const Swap = ({ t, c = '' }: { t: string; c?: string }) => (
  <span className="block overflow-hidden pb-1"><AnimatePresence mode="wait" initial={false}><motion.span key={t} className={`block ${c}`} initial={{ y: '70%', opacity: 0 }} animate={{ y: '0%', opacity: 1 }} exit={{ y: '-60%', opacity: 0 }} transition={{ duration: 0.35, ease: EXHALE }}>{t}</motion.span></AnimatePresence></span>
)

export function IfThen() {
  const [a, setA] = useState(0)
  const [b, setB] = useState(2)
  const [plans, setPlans] = useState<Plan[]>(() => local.get<Plan[]>('if-then', []))
  const save = (p: Plan[]) => { setPlans(p); local.set('if-then', p) }
  const has = plans.some((p) => p.a === WHEN[a] && p.b === THEN[b])
  const add = () => { if (has || plans.length >= 3) return; save([...plans, { id: crypto.randomUUID?.() ?? String(Date.now()), a: WHEN[a], b: THEN[b], days: [] }]); buzz('done') }
  const tick = (id: string) => {
    const k = today(), was = plans.find((p) => p.id === id)?.days.includes(k)
    save(plans.map((p) => p.id === id ? { ...p, days: was ? p.days.filter((d) => d !== k) : [...p.days, k].slice(-60) } : p))
    if (!was) markShowedUp('habit')
    buzz('tick')
  }
  return (
    <section className="mx-auto max-w-[84rem] px-5 py-16" aria-labelledby="ift-h">
      <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <h2 id="ift-h" className="text-[2.4rem] sm:text-[3.2rem]">Give it a <span className="ital text-accent">place to happen</span></h2>
          <p className="mt-3 max-w-[56ch] text-[1.05rem]">“I’ll try to” is easy to forget. Tying one small thing to something you already do works better. Across 94 tests, plans like this clearly helped people follow through. <SourceTag ids={['ifThen']} /></p>
          <div className="mt-7 space-y-6"><Reel label="when" items={WHEN} i={a} set={setA} /><Reel label="then" items={THEN} i={b} set={setB} /></div>
        </div>
        <div className="flex flex-col gap-4">
          <div className="relative overflow-hidden rounded-[2rem] bg-accent p-7 text-on-accent sm:p-9">
            <svg aria-hidden="true" viewBox="0 0 300 60" className="mb-5 w-full max-w-[15rem]">
              <circle cx="16" cy="30" r="10" fill="currentColor" /><circle cx="284" cy="30" r="10" fill="currentColor" opacity=".45" />
              <motion.path key={`${a}-${b}`} d="M30 30 Q 90 -6 150 30 T 270 30" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.1, ease: EXHALE }} />
            </svg>
            <p className="serif text-[1.9rem] leading-tight sm:text-[2.3rem]" aria-live="polite"><Swap t={WHEN[a]} /><Swap t={THEN[b]} c="ital" /></p>
            <button type="button" onClick={add} disabled={has || plans.length >= 3} className="btn mt-6 bg-on-accent text-accent disabled:opacity-60">{has ? 'Saved' : plans.length >= 3 ? 'Three is plenty' : 'Make this my plan'}</button>
          </div>
          <ul className="space-y-2">
            <AnimatePresence initial={false}>{plans.map((p) => { const on = p.days.includes(today()); return (
              <motion.li key={p.id} layout initial={{ opacity: 0, y: -14, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.94 }} transition={{ type: 'spring', stiffness: 240, damping: 26 }} className="card flex items-center gap-3 p-3">
                <button type="button" onClick={() => tick(p.id)} aria-pressed={on} aria-label="Done today" className={`tap grid size-11 shrink-0 place-items-center rounded-full border-2 transition-colors duration-300 ${on ? 'border-accent bg-accent text-on-accent' : 'border-line'}`}>{on && <Check size={18} className="pop-in" />}</button>
                <p className="min-w-0 flex-1 text-[0.97rem] leading-snug"><span className="block text-muted">{p.a}</span><span className="block font-semibold">{p.b}</span></p>
                <button type="button" onClick={() => save(plans.filter((x) => x.id !== p.id))} aria-label="Remove" className="tap grid place-items-center text-muted hover:text-alert"><Trash2 size={16} /></button>
              </motion.li>
            ) })}</AnimatePresence>
          </ul>
          {!plans.length && <p className="text-[0.95rem] text-muted">Your plans appear here, up to three, saved only on this device.</p>}
        </div>
      </div>
    </section>
  )
}
