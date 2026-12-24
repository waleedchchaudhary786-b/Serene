import { Ico } from '../Ico'
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { Reveal } from '../../utils/motion'
import { MONTHS, insights, recapToOffer } from '../../services/mirror'
import { inSeason, programById } from '../../data/programs'
import { active, stateOf, usePrograms } from '../../services/programs'

/** Two doors from the progress page: the mirror (with its recap) and programs (with today's step). */
export function MoreToExplore() {
  const all = usePrograms()
  const offer = useMemo(() => recapToOffer(), [])
  const res = useMemo(() => insights(), [])
  const going = active(all)[0]
  const season = inSeason()[0]
  const prog = going ? programById(going)! : season
  const ps = going ? stateOf(going, all) : null
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Reveal>
        <Link to="/mirror" className="card group flex h-full items-center gap-5 p-6 text-ink no-underline sm:p-7">
          <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-[#1d2b45] text-[1.5rem] text-[#f7c27a]" aria-hidden><Ico n="mirror" size={26} /></span>
          <span className="flex-1">
            <span className="label block">your mirror</span>
            <span className="serif mt-1 block text-[1.45rem] leading-snug">{offer ? `Your ${MONTHS[offer.month]} recap is ready` : res.list.length ? `${res.list.length} pattern${res.list.length === 1 ? '' : 's'} in your days` : 'See what your days are showing you'}</span>
          </span>
          <ArrowRight className="shrink-0 transition-transform group-hover:translate-x-1" size={20} />
        </Link>
      </Reveal>
      <Reveal delay={0.06}>
        <Link to={prog ? `/programs/${prog.id}` : '/programs'} className="card group flex h-full items-center gap-5 p-6 text-ink no-underline sm:p-7">
          <span className="grid size-14 shrink-0 place-items-center rounded-2xl text-[1.5rem] text-white" style={{ background: prog?.colour ?? '#2f5d50' }} aria-hidden><Ico n={prog?.glyph ?? 'calendar'} size={26} /></span>
          <span className="flex-1">
            <span className="label block">{going ? 'your program' : season ? 'in season now' : 'programs'}</span>
            <span className="serif mt-1 block text-[1.45rem] leading-snug">
              {going && ps ? (ps.openToday ? `${prog!.title} ${prog!.accent} · today’s step is ready` : `${prog!.title} ${prog!.accent} · next step tomorrow`)
                : season ? `${season.title} ${season.accent}, ${season.short.charAt(0).toLowerCase()}${season.short.slice(1)}` : 'A small step each day, for exams, Ramadan and results'}
            </span>
          </span>
          <ArrowRight className="shrink-0 transition-transform group-hover:translate-x-1" size={20} />
        </Link>
      </Reveal>
    </div>
  )
}
