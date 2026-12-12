import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Sprout, Flower2, Trees, Sparkles } from 'lucide-react'
import { Reveal, EXHALE } from '../../utils/motion'
import { EVERY, MAX_PLANTS, MAX_STAGE, SPECIES, SPECIES_T, gardenFor, type Plant } from '../../services/garden'
import { GROUPS, type Group, type Summary } from '../../services/practice'
import { GardenScene } from './GardenScene'
import { Accented } from '../Accented'

const DOT: Record<Group, string> = { calm: '#8270b8', mood: '#e07b6f', rest: '#b9b3d8', learn: '#4f8a5b' }
const KIND: Record<Group, string> = { calm: 'breathing or a reset', mood: 'journaling or a mood check-in', rest: 'looking after sleep and habits', learn: 'a toolkit exercise or reading' }
const STAGE = ['a seedling', 'growing', 'in bud', 'in full flower', 'fully grown']
const NAME: Record<Plant['species'], string> = { lavender: 'Lavender', tulip: 'A tulip', bell: 'Moon bells', tree: 'A small tree' }
const MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
export const when = (k: string) => { const [, m, d] = k.split('-').map(Number); return `${d} ${MONTH[m - 1]}` }

/** Your garden: grows with every day of practice and never shrinks. `s` is only here so it redraws when practice changes. */
export function GardenCard({ s }: { s: Summary }) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const g = useMemo(() => gardenFor(), [s.total, s.litToday])
  const [pick, setPick] = useState<Plant | null>(null)
  const grown = g.plants.filter((p) => p.stage >= MAX_STAGE(p.species)).length
  const toward = g.days ? EVERY - g.nextPlantIn : 0 // days of care already counted toward the next plant
  const line = !g.days ? 'Every day you practise, your garden grows. It never shrinks, even after a break.'
    : g.grewToday ? 'Today’s care made your garden grow.'
    : g.plants.length >= MAX_PLANTS ? 'Your garden is full. It keeps blooming with every day of care.'
    : g.nextPlantIn === 1 ? 'One more day of care plants something new.'
    : `${g.nextPlantIn} more days of care until the next plant.`
  const caption = pick
    ? `${NAME[pick.species]}, planted on ${when(pick.planted)} after a day of ${KIND[pick.group]}. ${pick.stage >= MAX_STAGE(pick.species) ? 'Fully grown.' : `Now ${STAGE[pick.stage]}.`}`
    : g.plants.length ? 'Hover over or tap a plant to see when it was planted.' : ''
  const reachedN = g.reached.filter((m) => m.on).length

  return (
    <Reveal>
      <section className="card relative overflow-hidden !p-0" aria-labelledby="garden-h">
        <div className="flex flex-wrap items-end justify-between gap-5 p-6 pb-3 sm:p-8 sm:pb-4">
          <div>
            <p className="label flex items-center gap-2"><Sprout size={14} aria-hidden /> your garden</p>
            <h2 id="garden-h" className="mt-2 text-[2.1rem] leading-tight sm:text-[2.6rem]">
              {g.days ? <motion.span key={g.days} initial={{ opacity: 0, transform: 'translateY(8px)' }} animate={{ opacity: 1, transform: 'translateY(0px)' }} transition={{ duration: 0.6, ease: EXHALE }} className="inline-block">
                <Accented text={`${g.days} ${g.days === 1 ? 'day' : 'days'} of`} accent="care" />
              </motion.span> : <Accented text="A garden that" accent="never resets" />}
            </h2>
            <p className="mt-2 max-w-[48ch] text-muted">{line}</p>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            {([[Sprout, g.plants.length, 'planted'], [Flower2, grown, 'fully grown'], [Trees, reachedN, 'milestones']] as const).map(([I, n, t]) => (
              <div key={t} className="min-w-[5.4rem] rounded-2xl bg-bg/60 px-3 py-2.5">
                <I size={15} className="mx-auto text-accent" aria-hidden />
                <span className="serif mt-1 block text-[1.6rem] leading-none">{n}</span>
                <span className="mt-1 block text-[0.72rem] text-muted">{t}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative text-ink">
          <GardenScene g={g} picked={pick?.id ?? null} onPick={setPick} />
          <AnimatePresence>
            {g.grewToday && (
              <motion.span initial={{ opacity: 0, transform: 'translateY(6px)' }} animate={{ opacity: 1, transform: 'translateY(0px)' }} exit={{ opacity: 0 }} transition={{ delay: 1.2 }}
                className="absolute left-4 top-4 flex items-center gap-1.5 rounded-full bg-surface/90 px-3 py-1.5 text-[0.8rem] shadow-sm backdrop-blur"><Sparkles size={13} className="text-[#e7a23a]" aria-hidden />grew today</motion.span>
            )}
          </AnimatePresence>
        </div>

        <div className="space-y-6 p-6 pt-4 sm:p-8 sm:pt-5">
          <p className="min-h-[1.5em] text-[0.92rem] text-muted" aria-live="polite">{caption}</p>

          {/* toward the next plant: a dot for each day of care */}
          {g.plants.length < MAX_PLANTS && g.days > 0 && (
            <div className="flex flex-wrap items-center gap-3 text-[0.86rem] text-muted">
              <span className="flex gap-1.5" aria-hidden>
                {Array.from({ length: EVERY }, (_, k) => (
                  <motion.span key={k} className="h-2 w-9 rounded-full" initial={{ backgroundColor: 'rgba(127,127,127,0.18)' }}
                    whileInView={{ backgroundColor: k < toward ? '#7ab47c' : 'rgba(127,127,127,0.18)' }} viewport={{ once: true }} transition={{ delay: 0.2 + k * 0.15 }} />
                ))}
              </span>
              <span>Toward the next plant</span>
            </div>
          )}

          {/* the milestone trail */}
          <ol className="relative grid grid-cols-5 gap-1" aria-label="Milestones">
            <span aria-hidden className="absolute left-[10%] right-[10%] top-[13px] h-[2px] bg-line" />
            <motion.span aria-hidden className="absolute left-[10%] top-[13px] h-[2px] w-[80%] origin-left bg-accent" initial={{ transform: 'scaleX(0)' }}
              whileInView={{ transform: `scaleX(${Math.max(0, reachedN - 1) / 4})` }} viewport={{ once: true }} transition={{ duration: 1.2, ease: EXHALE }} />
            {g.reached.map((m, k) => (
              <li key={m.f} className="relative flex flex-col items-center text-center">
                <motion.span initial={{ opacity: 0, transform: 'scale(0.6)' }} whileInView={{ opacity: 1, transform: 'scale(1)' }} viewport={{ once: true }} transition={{ delay: 0.2 + k * 0.08 }}
                  className={`grid size-7 place-items-center rounded-full border-2 font-mono text-[0.68rem] ${m.on ? 'border-accent bg-accent text-on-accent' : 'border-line bg-surface text-muted'}`}>{m.on ? '✓' : m.at}</motion.span>
                <span className={`mt-1.5 text-[0.78rem] leading-tight ${m.on ? 'text-ink' : 'text-muted'}`}>{m.t}</span>
                <span className="text-[0.7rem] text-muted">{m.on ? when(m.on) : `at ${m.at} days`}</span>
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
