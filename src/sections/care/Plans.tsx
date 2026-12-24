import { Ico } from '../../components/Ico'
import { useState } from 'react'
import { AnimatePresence, useReducedMotion } from 'motion/react'
import { motion } from '../../utils/loop'
import { Plus, X, Share2, Check } from 'lucide-react'
import { local } from '../../services/store'
import { buzz, shareText } from '../../native'
import { EXHALE } from '../../utils/motion'

/** Reasons for living: short lines you write on a better day, waiting for a harder one.
    They float up on the "I'm not safe" page too. */
export function Reasons() {
  const [list, setList] = useState<string[]>(() => local.get<string[]>('reasons', []))
  const [t, setT] = useState('')
  const reduce = useReducedMotion()
  const save = (n: string[]) => { setList(n); local.set('reasons', n) }
  const add = () => { const v = t.trim(); if (!v) return; save([...list, v].slice(-20)); setT(''); buzz('tick') }
  const IDEAS = ['My little sister', 'Seeing the mountains one day', 'Ammi’s cooking', 'Finishing what I started', 'The people who would miss me', 'Rain on a summer evening']
  return (
    <div className="card relative overflow-hidden p-5 sm:p-7">
      <h3 className="text-[1.6rem]">Reasons for living</h3>
      <p className="mt-1 text-muted">People, plans, small joys. Write them now so they are there on a hard day. Saved only on this phone.</p>
      <ul className="mt-4 flex flex-wrap gap-2">
        <AnimatePresence>
          {list.map((r, i) => (
            <motion.li key={r + i} layout initial={{ opacity: 0, scale: 0.6, y: 10 }} animate={{ opacity: 1, scale: 1, y: reduce ? 0 : [0, -3, 0] }} exit={{ opacity: 0, scale: 0.6 }}
              transition={{ opacity: { duration: 0.4 }, scale: { type: 'spring', stiffness: 300, damping: 18 }, y: { duration: 6 + (i % 3), repeat: Infinity, ease: 'easeInOut', delay: i * 0.4 } }}
              className="inline-flex items-center gap-2 rounded-full bg-glow/20 py-1.5 pr-1.5 pl-4 text-ink">
              <span><Ico n="heart" lead /><span>{r}</span></span>
              <button type="button" aria-label={`Remove ${r}`} onClick={() => save(list.filter((_, k) => k !== i))} className="tap grid size-8 place-items-center rounded-full text-muted hover:text-ink"><X size={14} /></button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      <div className="mt-4 flex gap-2">
        <input value={t} onChange={(e) => setT(e.target.value.slice(0, 80))} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add() } }} placeholder="A reason, however small"
          className="h-12 flex-1 rounded-full border border-line bg-bg px-4 text-[16px] focus:border-accent focus:outline-none" aria-label="Add a reason" />
        <button type="button" onClick={add} disabled={!t.trim()} className="btn btn-accent h-12 disabled:opacity-40"><Plus size={16} />Add</button>
      </div>
      {list.length === 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          <span className="text-[0.85rem] text-muted">ideas:</span>
          {IDEAS.map((x) => <button key={x} type="button" onClick={() => setT(x)} className="min-h-10 rounded-full border border-dashed border-line px-3.5 py-1.5 text-[0.88rem] text-muted hover:text-ink">{x}</button>)}
        </div>
      )}
    </div>
  )
}

/* A staying-well plan: what you are like when you are well, what keeps you there, and what to do when the early signs show. */
const FIELDS = [
  { k: 'well', t: 'When I’m well, I…', h: 'e.g. laugh at my brother’s jokes, go for walks, finish my work' },
  { k: 'daily', t: 'Things that keep me well', h: 'e.g. sleeping by midnight, praying, seeing friends at weekends' },
  { k: 'triggers', t: 'Things that knock me off balance', h: 'e.g. exam results, fights at home, scrolling late at night' },
  { k: 'signs', t: 'Early signs I’m slipping', h: 'e.g. skipping meals, staying in my room, not replying to anyone' },
  { k: 'help', t: 'What helps then', h: 'e.g. tell Ammi, use the worry jar, call Taskeen' },
] as const
type Plan = Record<typeof FIELDS[number]['k'], string>

export function WellnessPlan() {
  const [p, setP] = useState<Plan>(() => local.get<Plan>('wellness-plan', { well: '', daily: '', triggers: '', signs: '', help: '' }))
  const [step, setStep] = useState(0)
  const [shared, setShared] = useState<string | null>(null)
  const set = (k: keyof Plan, v: string) => { const n = { ...p, [k]: v }; setP(n); local.set('wellness-plan', n) }
  const filled = FIELDS.filter((f) => p[f.k].trim()).length
  const share = async () => {
    const text = `My staying-well plan\n\n${FIELDS.map((f) => `${f.t}\n${p[f.k] || '…'}`).join('\n\n')}`
    const r = await shareText('My staying-well plan', text); setShared(r === 'copied' ? 'Copied' : r === 'shared' ? 'Shared' : null); setTimeout(() => setShared(null), 1800)
  }
  return (
    <section className="mx-auto max-w-[84rem] px-5 py-14" aria-labelledby="wp-h">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <div>
          <p className="label"><Ico n="shield" lead />staying-well plan</p>
          <h2 id="wp-h" className="mt-3 text-[2.4rem] sm:text-[3rem]">Know your own <span className="ital text-accent">early signs</span></h2>
          <p className="mt-3 text-muted">Five short answers, written on a good day, so you notice sooner when things start to slip, and know what to do. Share it with someone you trust if you like.</p>
          <div className="mt-6 flex items-center gap-3">
            <div className="relative size-16">
              <svg viewBox="0 0 40 40" className="-rotate-90"><circle cx="20" cy="20" r="17" fill="none" stroke="var(--line)" strokeWidth="3" />
                <motion.circle cx="20" cy="20" r="17" fill="none" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" animate={{ pathLength: filled / FIELDS.length }} transition={{ duration: 0.8, ease: EXHALE }} /></svg>
              <span className="absolute inset-0 grid place-items-center font-mono text-sm">{filled}/5</span>
            </div>
            <button type="button" onClick={share} disabled={filled === 0} className="btn btn-ghost disabled:opacity-40">{shared ? <><Check size={16} />{shared}</> : <><Share2 size={16} />Share or copy</>}</button>
          </div>
        </div>
        <div className="space-y-2">
          {FIELDS.map((f, i) => {
            const open = step === i
            return (
              <motion.div key={f.k} layout className={`overflow-hidden rounded-[1.4rem] border transition-colors duration-500 ${open ? 'border-accent bg-surface' : 'border-line'}`}>
                <button type="button" onClick={() => setStep(i)} aria-expanded={open} className="flex w-full items-center gap-3 p-4 text-left">
                  <span className={`grid size-8 shrink-0 place-items-center rounded-full font-mono text-[0.8rem] transition-colors duration-500 ${p[f.k].trim() ? 'bg-accent text-on-accent' : 'border border-line text-muted'}`}>{p[f.k].trim() ? '✓' : i + 1}</span>
                  <span className="flex-1 font-semibold">{f.t}</span>
                  {!open && p[f.k] && <span className="hidden max-w-[40%] truncate text-[0.88rem] text-muted sm:block">{p[f.k]}</span>}
                </button>
                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.45, ease: EXHALE }}>
                      <div className="px-4 pb-4">
                        <textarea value={p[f.k]} onChange={(e) => set(f.k, e.target.value.slice(0, 300))} rows={3} placeholder={f.h}
                          className="w-full rounded-2xl border border-line bg-bg p-3 text-[16px] focus:border-accent focus:outline-none" />
                        {i < FIELDS.length - 1 && <button type="button" onClick={() => setStep(i + 1)} className="btn btn-ghost mt-2 h-10 text-[0.88rem]">Next</button>}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
