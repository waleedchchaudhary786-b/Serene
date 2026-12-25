import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Check, Trash2 } from 'lucide-react'
import { LandFoot } from '../../components/LandFoot'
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
    <div className="it-list" role="radiogroup" aria-label={label}>
      {items.map((x, k) => <button key={x} type="button" role="radio" aria-checked={i === k} onClick={() => { set(k); buzz('latch') }}>{x}</button>)}
    </div>
  )
}
const Swap = ({ t, c = '' }: { t: string; c?: string }) => (
  <span className="block overflow-hidden pb-1"><AnimatePresence mode="wait" initial={false}><motion.span key={t} className={`block ${c}`} initial={{ y: '70%', opacity: 0 }} animate={{ y: '0%', opacity: 1 }} exit={{ y: '-60%', opacity: 0 }} transition={{ duration: 0.35, ease: EXHALE }}>{t}</motion.span></AnimatePresence></span>
)

export function IfThen() {
  const [a, setA] = useState(0)
  const [b, setB] = useState(2)
  const [side, setSide] = useState<'a' | 'b'>('a')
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
  const pick = (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div key={side} initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -14, transition: { duration: 0.15 } }} transition={{ duration: 0.4, ease: EXHALE }}>
        <p className="it-h">{side === 'a' ? 'Tie it to something you already do' : 'Then one small thing'}</p>
        {side === 'a' ? <Reel label="when" items={WHEN} i={a} set={(n) => { setA(n); setTimeout(() => setSide('b'), 380) }} /> : <Reel label="then" items={THEN} i={b} set={setB} />}
      </motion.div>
    </AnimatePresence>
  )
  return (
    <section className="mx-auto max-w-[84rem] px-5 py-16" aria-labelledby="ift-h">
      <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <h2 id="ift-h" className="text-[2.4rem] sm:text-[3.2rem]">Give it a <span className="ital text-accent">place to happen</span></h2>
          <p className="mt-3 max-w-[56ch] text-[1.05rem]">“I’ll try to” is easy to forget. Tying one small thing to something you already do works better. Across 94 tests, plans like this clearly helped people follow through. <SourceTag ids={['ifThen']} /></p>
          <div className="mt-8 max-lg:hidden">{pick}</div>
        </div>
        <div className="flex flex-col gap-4">
          <div className="it">
            <LandFoot far="#3f6f60" mid="#356253" near="#26493f" className="h-32" />
            {/* the thing you already do is the lit house, the small act is the next one along, and a path joins them */}
            <svg aria-hidden="true" viewBox="0 0 320 86" className="it-way">
              <motion.path key={`${a}-${b}`} d="M62 66C110 30 150 92 200 58S250 40 262 48" fill="none" stroke="#f7c873" strokeWidth="3" strokeDasharray="1 9" strokeLinecap="round" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.9 }} />
              <g transform="translate(20 30)"><path d="M0 40V18L20 2l20 16v22Z" fill="#c4603f" /><path d="M-4 20L20 0l24 20" fill="none" stroke="#8f3f27" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /><path d="M14 40V28a6 6 0 0 1 12 0v12Z" fill="#f7c873" /></g>
              <g transform="translate(258 12)"><path d="M0 40V18L20 2l20 16v22Z" fill="#d49a4a" /><path d="M-4 20L20 0l24 20" fill="none" stroke="#9a6a28" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /><motion.path key={b} d="M14 40V28a6 6 0 0 1 12 0v12Z" initial={{ fill: '#7a5420' }} animate={{ fill: '#fff0c9' }} transition={{ delay: 0.5, duration: 0.6 }} /></g>
            </svg>
            <div className="it-say" aria-live="polite">
              <button type="button" className="serif" aria-pressed={side === 'a'} onClick={() => { setSide('a'); buzz('tick') }}><Swap t={WHEN[a]} /></button>
              <button type="button" className="serif" aria-pressed={side === 'b'} onClick={() => { setSide('b'); buzz('tick') }}><Swap t={THEN[b]} c="ital" /></button>
            </div>
            <button type="button" onClick={add} disabled={has || plans.length >= 3} className="btn it-add">{has ? 'Saved' : plans.length >= 3 ? 'Three is plenty' : 'Make this my plan'}</button>
          </div>
          <div className="lg:hidden">{pick}</div>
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
