import { Ico } from '../Ico'
import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Sprout, Flower2, Trees, Play, Square, Eye, Droplets } from 'lucide-react'
import { Reveal, EXHALE } from '../../utils/motion'
import { EVERY, MAX_PLANTS, MAX_STAGE, SPECIES, SPECIES_T, exampleGarden, gardenFor, gardenSteps, type Feature, type Plant } from '../../services/garden'
import { GROUPS, type Group, type Summary } from '../../services/practice'
import { useHelp } from '../HelpContext'
import { buzz } from '../../native'
import { GardenScene } from './GardenScene'
import { Accented } from '../Accented'

const DOT: Record<Group, string> = { calm: '#8f80b0', mood: '#b04a2e', rest: '#e6d3ae', learn: '#d49a4a' }
const KIND: Record<Group, string> = { calm: 'breathing or a reset', mood: 'journaling or a mood check-in', rest: 'looking after sleep and habits', learn: 'a toolkit exercise or reading' }
const STAGE = ['a seedling', 'growing', 'in bud', 'in full flower', 'fully grown']
const NAME: Record<Plant['species'], string> = { lavender: 'Lavender', tulip: 'A tulip', bell: 'Moon bells', tree: 'A small tree' }
const MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
export const when = (k: string) => { const [, m, d] = k.split('-').map(Number); return `${d} ${MONTH[m - 1]}` }

/** A small drawing for each milestone, so the trail shows what is coming instead of only naming it. */
function Gift({ f }: { f: Feature }) {
  const c = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
  return (
    <svg viewBox="0 0 28 28" className="size-7" aria-hidden {...c}>
      {f === 'butterflies' ? <><path d="M14 9v11M14 12C12 5 5 4 4.500 8.500 4.200 12.500 9 14 14 14M14 12c2-7 9-8 9.500-3.500.3 4-4.500 5.500-9.500 5.500M14 14c-5 0-7.500 3-6 6s5 1 6-3M14 14c5 0 7.500 3 6 6s-5 1-6-3" /></>
        : f === 'pond' ? <><ellipse cx="14" cy="18" rx="11" ry="5.500" /><path d="M8 18.500q2-1.300 4 0t4 0 4 0M20 12V5M23.500 13V8" /></>
        : f === 'path' ? <><ellipse cx="9" cy="22.500" rx="6" ry="2.600" /><ellipse cx="17.500" cy="16.500" rx="5" ry="2.200" /><ellipse cx="11.500" cy="11.300" rx="3.800" ry="1.700" /><ellipse cx="17" cy="7" rx="2.700" ry="1.200" /></>
        : f === 'oak' ? <><path d="M14 25v-9M14 19l4-3.500M9.500 16.500a5 5 0 0 1-2-9 6.500 6.500 0 0 1 12.500-.500 5 5 0 0 1-1 9.500zM10 25h8" /></>
        : <><path d="M14 3v4M10.500 7h7M10.500 7C6 11 6 17 10.500 21h7c4.500-4 4.500-10 0-14M10.500 21h7M14 21v4.500M14 7v14" /></>}
    </svg>
  )
}

/** Your garden: grows with every day of practice and never shrinks. `s` is only here so it redraws when practice changes. */
export function GardenCard({ s }: { s: Summary }) {
  const { reset } = useHelp()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const g = useMemo(() => gardenFor(), [s.total, s.litToday])
  const [pick, setPick] = useState<Plant | null>(null)
  // watching it grow: the garden is worked out for one day after another, from the first day of care to today
  const steps = useMemo(() => gardenSteps(), [g]) // eslint-disable-line react-hooks/exhaustive-deps
  const [step, setStep] = useState<number | null>(null)
  const playing = step !== null
  useEffect(() => {
    if (step === null) return
    const t = setTimeout(() => setStep(step + 1 < steps.length ? step + 1 : null), step === steps.length - 1 ? 1200 : Math.max(150, 5200 / steps.length))
    return () => clearTimeout(t)
  }, [step, steps])
  // someone new can look at a grown garden before planting their own
  const [example, setExample] = useState(false)
  const shown = playing ? gardenFor(steps[step]) : example && !g.days ? exampleGarden() : g
  const grown = g.plants.filter((p) => p.stage >= MAX_STAGE(p.species)).length
  const toward = g.days ? EVERY - g.nextPlantIn : 0 // days of care already counted toward the next plant
  const line = !g.days ? 'Every day you practise, your garden grows. It never shrinks, even after a break.'
    : g.grewToday ? 'Today’s care made your garden grow.'
    : g.plants.length >= MAX_PLANTS ? 'Your garden is full. It keeps blooming with every day of care.'
    : g.nextPlantIn === 1 ? 'One more day of care plants something new.'
    : `${g.nextPlantIn} more days of care until the next plant.`
  const caption = playing ? '' : example && !g.days ? 'An example, after 160 days of care.'
    : pick ? `${NAME[pick.species]}, planted on ${when(pick.planted)} after a day of ${KIND[pick.group]}. ${pick.stage >= MAX_STAGE(pick.species) ? 'Fully grown.' : `Now ${STAGE[pick.stage]}.`}`
    : g.plants.length ? 'Hover over or tap a plant to see when it was planted.' : ''
  const reachedN = g.reached.filter((m) => m.on).length
  const choose = (p: Plant | null) => { if (playing || (example && !g.days)) return; if (p && p.id !== pick?.id) buzz('tick'); setPick(p) }
  const pill = 'inline-flex min-h-[2.6rem] items-center gap-2 rounded-full border border-line bg-surface/95 px-4 text-[0.86rem] font-semibold text-ink shadow-[0_10px_26px_-14px_rgba(20,25,22,.55)] transition-transform duration-300 hover:-translate-y-0.5'

  return (
    <Reveal>
      <section className="card relative overflow-hidden !p-0" aria-labelledby="garden-h">
        <div className="flex flex-wrap items-end justify-between gap-5 p-6 pb-5 sm:p-8 sm:pb-6">
          <div>
            <p className="label flex items-center gap-2"><Ico n="pot" size={16} /> your garden</p>
            <h2 id="garden-h" className="mt-2 text-[2.1rem] leading-tight sm:text-[2.6rem]">
              {g.days ? <motion.span key={g.days} initial={{ opacity: 0, transform: 'translateY(8px)' }} animate={{ opacity: 1, transform: 'translateY(0px)' }} transition={{ duration: 0.6, ease: EXHALE }} className="inline-block">
                <Accented text={`${g.days} ${g.days === 1 ? 'day' : 'days'} of`} accent="care" />
              </motion.span> : <Accented text="A garden that" accent="never resets" />}
            </h2>
            <p className="mt-2 max-w-[48ch] text-muted">{line}</p>
          </div>
          <div className="grid w-full grid-cols-3 gap-2 text-center sm:w-auto">
            {([[Sprout, g.plants.length, 'planted'], [Flower2, grown, 'fully grown'], [Trees, reachedN, 'milestones']] as const).map(([I, n, t]) => (
              <div key={t} className="min-w-[5.4rem] rounded-2xl bg-bg/60 px-3 py-2.5">
                <I size={15} className="mx-auto text-accent" aria-hidden />
                <span className="serif mt-1 block text-[1.6rem] leading-none">{n}</span>
                <span className="mt-1 block text-[0.72rem] text-muted">{t}</span>
              </div>
            ))}
          </div>
        </div>

        <div className={`relative text-ink${playing ? ' g-playing' : ''}`}>
          <GardenScene g={shown} picked={playing ? null : pick?.id ?? null} onPick={choose} tag={pick && (
            <motion.div key={pick.id} initial={{ opacity: 0, transform: 'translateY(8px) scale(0.92)' }} animate={{ opacity: 1, transform: 'translateY(0px) scale(1)' }} transition={{ duration: 0.35, ease: EXHALE }}
              className="mb-2 w-max max-w-[12rem] rounded-2xl border border-line bg-surface px-3.5 py-2 text-center shadow-[0_18px_40px_-18px_rgba(20,25,22,.7)]">
              <span className="serif block text-[1.05rem] leading-tight">{NAME[pick.species]}</span>
              <span className="mt-0.5 block text-[0.78rem] text-muted">{when(pick.planted)}</span>
              <span className="mt-1.5 flex justify-center gap-1" aria-hidden>{Array.from({ length: MAX_STAGE(pick.species) + 1 }, (_, k) => <i key={k} className="h-1.5 w-3.5 rounded-full" style={{ background: k <= pick.stage ? DOT[pick.group] : 'var(--line)' }} />)}</span>
            </motion.div>
          )} />
          <AnimatePresence>
            {g.grewToday && !playing && (
              <motion.span initial={{ opacity: 0, transform: 'translateY(6px)' }} animate={{ opacity: 1, transform: 'translateY(0px)' }} exit={{ opacity: 0 }} transition={{ delay: 1.2 }}
                className="absolute left-4 top-4 flex items-center gap-1.5 rounded-full bg-surface/95 px-3 py-1.5 text-[0.8rem] shadow-sm"><Sprout size={14} className="text-accent" aria-hidden />grew today</motion.span>
            )}
          </AnimatePresence>
          <AnimatePresence>
            {playing && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="pointer-events-none absolute inset-x-4 top-4 flex items-center gap-3">
                <span className="rounded-full bg-surface/95 px-3.5 py-1.5 text-[0.86rem] font-semibold shadow-sm">{`Day ${shown.days}`}</span>
                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface/50"><span className="block h-full origin-left rounded-full bg-surface transition-transform duration-200 ease-linear rtl:origin-right" style={{ transform: `scaleX(${(step + 1) / steps.length})` }} /></span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="space-y-6 p-6 pt-4 sm:p-8 sm:pt-5">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <p className="min-h-[1.5em] flex-1 basis-[16rem] text-[0.92rem] text-muted" aria-live="polite">{playing ? <span>From your first seed to today.</span> : caption}</p>
            <div className="flex flex-wrap gap-2">
              {!g.days && <button type="button" onClick={() => setExample((v) => !v)} aria-pressed={example} className={pill}><Eye size={15} aria-hidden />{example ? 'Back to my garden' : 'See a grown garden'}</button>}
              {g.days > 0 && !s.litToday && <button type="button" onClick={reset} className={`${pill} !border-accent !bg-accent !text-on-accent`}><Droplets size={15} aria-hidden />Water it with one minute</button>}
              {g.plants.length > 1 && <button type="button" onClick={() => { setPick(null); setStep(playing ? null : 0) }} className={pill}>{playing ? <><Square size={13} fill="currentColor" aria-hidden />Stop</> : <><Play size={14} fill="currentColor" aria-hidden />Watch it grow</>}</button>}
            </div>
          </div>

          {/* toward the next plant: a dot for each day of care */}
          {g.plants.length < MAX_PLANTS && g.days > 0 && (
            <div className="flex flex-wrap items-center gap-3 text-[0.86rem] text-muted">
              <span className="flex gap-1.5" aria-hidden>
                {Array.from({ length: EVERY }, (_, k) => (
                  <motion.span key={k} className="h-2 w-9 rounded-full" initial={{ backgroundColor: 'rgba(127,127,127,0.18)' }}
                    whileInView={{ backgroundColor: k < toward ? '#87a08a' : 'rgba(127,127,127,0.18)' }} viewport={{ once: true }} transition={{ delay: 0.2 + k * 0.15 }} />
                ))}
              </span>
              <span>Toward the next plant</span>
            </div>
          )}

          {/* the milestone trail: down the page on a phone, across it on a bigger screen */}
          <ol className="relative grid gap-3 sm:grid-cols-5 sm:gap-1" aria-label="Milestones">
            <span aria-hidden className="absolute bottom-6 start-[1.45rem] top-6 w-[2px] bg-line sm:bottom-auto sm:end-[10%] sm:start-[10%] sm:top-[1.45rem] sm:h-[2px] sm:w-auto" />
            <motion.span aria-hidden className="absolute start-[10%] top-[1.45rem] hidden h-[2px] w-[80%] origin-left bg-accent rtl:origin-right sm:block" initial={{ transform: 'scaleX(0)' }}
              whileInView={{ transform: `scaleX(${Math.max(0, reachedN - 1) / 4})` }} viewport={{ once: true }} transition={{ duration: 1.2, ease: EXHALE }} />
            {g.reached.map((m, k) => (
              <li key={m.f} className="relative flex items-center gap-4 sm:flex-col sm:gap-0 sm:text-center">
                <motion.span initial={{ opacity: 0, transform: 'scale(0.6)' }} whileInView={{ opacity: 1, transform: 'scale(1)' }} viewport={{ once: true }} transition={{ delay: 0.2 + k * 0.08 }}
                  className={`relative grid size-12 shrink-0 place-items-center rounded-full border-2 ${m.on ? 'border-accent bg-accent text-on-accent' : 'border-line bg-surface text-muted'}`}><Gift f={m.f} />
                  {m.on && <i className="absolute -bottom-1 -end-1 grid size-5 place-items-center rounded-full border-2 border-surface bg-[#d49a4a] font-mono text-[0.6rem] not-italic text-[#2a1a08]">✓</i>}</motion.span>
                <span className="sm:mt-2">
                  <span className={`block text-[0.98rem] leading-tight sm:text-[0.86rem] ${m.on ? 'text-ink' : 'text-muted'}`}>{m.t}</span>
                  <span className="mt-0.5 block text-[0.82rem] text-muted sm:text-[0.76rem]">{m.on ? when(m.on) : `at ${m.at} days`}</span>
                </span>
              </li>
            ))}
          </ol>

          <ul className="flex flex-wrap gap-x-5 gap-y-2 border-t border-line pt-4 text-[0.85rem] text-muted" aria-label="What grows from what">
            {(Object.keys(GROUPS) as Group[]).map((gr) => (
              <li key={gr} className="flex items-center gap-2"><span className="size-2.5 rounded-full" style={{ background: DOT[gr] }} />{`${GROUPS[gr]} grow ${SPECIES_T[SPECIES[gr]]}`}</li>
            ))}
          </ul>
          <p className="-mt-2 text-[0.85rem] text-muted">{`A new plant every ${EVERY} days of care, and each one grows as you keep going.`}</p>
        </div>
      </section>
    </Reveal>
  )
}
