import { useMemo } from 'react'
import { motion } from 'motion/react'
import { Sprout } from 'lucide-react'
import { Reveal, EXHALE } from '../../utils/motion'
import { EVERY, MAX_PLANTS, SPECIES, SPECIES_T, gardenFor } from '../../services/garden'
import { GROUPS, type Group, type Summary } from '../../services/practice'
import { Accented } from '../Accented'
import { GardenScene } from './GardenScene'

const DOT: Record<Group, string> = { calm: '#8270b8', mood: '#e07b6f', rest: '#b9b3d8', learn: '#4f8a5b' }

/** Your garden: grows with every day of practice and never shrinks. `s` is only here so it redraws when practice changes. */
export function GardenCard({ s }: { s: Summary }) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const g = useMemo(() => gardenFor(), [s.total, s.litToday])
  const line = !g.days ? 'Every day you practise, your garden grows. It never shrinks, even after a break.'
    : g.grewToday ? 'Today’s care made your garden grow.'
    : g.plants.length >= MAX_PLANTS ? 'Your garden is full. It keeps blooming with every day of care.'
    : g.nextPlantIn === 1 ? 'One more day of care plants something new.'
    : `${g.nextPlantIn} more days of care until the next plant.`
  return (
    <Reveal>
      <section className="card relative overflow-hidden p-6 sm:p-8" aria-labelledby="garden-h">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="label flex items-center gap-2"><Sprout size={14} aria-hidden /> your garden</p>
            <h2 id="garden-h" className="mt-2 text-[2rem] leading-tight sm:text-[2.4rem]">
              {g.days ? <><motion.span key={g.days} initial={{ opacity: 0, transform: 'translateY(8px)' }} animate={{ opacity: 1, transform: 'translateY(0px)' }} transition={{ duration: 0.6, ease: EXHALE }} className="inline-block"><Accented text={`${g.days} ${g.days === 1 ? 'day' : 'days'} of`} accent="care" /></motion.span></> : <Accented text="A garden that" accent="never resets" />}
            </h2>
            <p className="mt-2 max-w-[48ch] text-muted">{line}</p>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-[0.9rem] text-muted">
            <span className="text-ink">{`${g.plants.length} ${g.plants.length === 1 ? 'plant' : 'plants'} in your garden`}</span>
            {g.next && <span>{`${g.next.at - g.days} more ${g.next.at - g.days === 1 ? 'day' : 'days'} until ${g.next.t}`}</span>}
          </div>
        </div>
        <div className="-mx-6 mt-4 text-ink sm:-mx-8"><GardenScene g={g} /></div>
        <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-[0.85rem] text-muted" aria-label="What grows from what">
          {(Object.keys(GROUPS) as Group[]).map((gr) => (
            <li key={gr} className="flex items-center gap-2"><span className="size-2.5 rounded-full" style={{ background: DOT[gr] }} />{`${GROUPS[gr]} grow ${SPECIES_T[SPECIES[gr]]}`}</li>
          ))}
        </ul>
        <p className="mt-3 text-[0.85rem] text-muted">{`A new plant every ${EVERY} days of care, and each one grows as you keep going.`}</p>
      </section>
    </Reveal>
  )
}
