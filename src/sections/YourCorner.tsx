/* Your corner, on the home page: the little world that grows with you. The garden, the flame, the mirror and the
   program in season, each a door to its page. It reads like an invitation for someone new, and a welcome back for everyone else. */
import { Ico } from '../components/Ico'
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowRight } from 'lucide-react'
import { Reveal, SplitText, EXHALE } from '../utils/motion'
import { gardenFor } from '../services/garden'
import { GardenScene } from '../components/garden/GardenScene'
import { Flame } from '../components/practice/Flame'
import { usePractice } from '../components/practice/usePractice'
import { insights, recapToOffer, MONTHS } from '../services/mirror'
import { PROGRAMS, inSeason, programById } from '../data/programs'
import { active, stateOf, usePrograms } from '../services/programs'
import { ProgramArt } from '../components/programs/ProgramArt'

export function YourCorner() {
  const s = usePractice()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const g = useMemo(() => gardenFor(), [s.total])
  const res = useMemo(() => insights(), [])
  const offer = useMemo(() => recapToOffer(), [])
  const all = usePrograms()
  const going = active(all)[0]
  const prog = going ? programById(going)! : inSeason()[0] ?? PROGRAMS[0]
  const ps = going ? stateOf(going, all) : null
  const tile = 'card group relative flex h-full flex-col overflow-hidden !p-0 text-ink no-underline'
  return (
    <section className="zone py-20 sm:py-28" aria-labelledby="corner-h">
      <div className="mx-auto max-w-[84rem] px-5">
        <p className="label"><Ico n="corner" lead />your corner</p>
        <h2 id="corner-h" className="mt-3 max-w-[16ch] text-[2.6rem] leading-[1.02] sm:text-[3.8rem]">
          <SplitText inView words={['A', 'little', 'world', 'that', ['grows', 'ital text-accent'], ['with', 'ital text-accent'], ['you.', 'ital text-accent']]} />
        </h2>
        <p className="mt-4 max-w-[54ch] text-muted">Every small thing you do here is kept, on your own phone. Your garden grows, your flame stays lit, and over time your days start to show you what helps.</p>

        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          <Reveal className="lg:col-span-2">
            <Link to="/progress" className={tile}>
              <div className="flex items-end justify-between gap-4 p-6 pb-2 sm:p-8 sm:pb-3">
                <div>
                  <p className="label">your garden</p>
                  <p className="serif mt-2 text-[1.9rem] leading-tight">{g.days ? `${g.days} ${g.days === 1 ? 'day' : 'days'} of care, ${g.plants.length} ${g.plants.length === 1 ? 'plant' : 'plants'}` : 'Waiting for its first seed'}</p>
                </div>
                <ArrowRight className="mb-2 shrink-0 transition-transform duration-500 group-hover:translate-x-1" size={20} />
              </div>
              <div className="mt-auto"><GardenScene g={g} /></div>
            </Link>
          </Reveal>
          <div className="grid gap-5 sm:grid-cols-3 lg:grid-cols-1">
          <Reveal delay={0.06}>
            <Link to="/progress" className={`${tile} justify-between`}>
              <div className="flex items-start justify-between p-6 pb-0 sm:p-7 sm:pb-0">
                <div>
                  <p className="label">your flame</p>
                  <p className="serif mt-2 text-[1.6rem] leading-tight">{s.streak ? `${s.streak} ${s.streak === 1 ? 'day' : 'days'} in a row` : 'Light your first flame'}</p>
                  <p className="mt-1 text-[0.9rem] text-muted">{s.litToday ? 'Lit for today.' : 'One small thing lights it.'}</p>
                </div>
                <motion.span initial={{ opacity: 0, transform: 'scale(0.6)' }} whileInView={{ opacity: 1, transform: 'scale(1)' }} viewport={{ once: true }} transition={{ duration: 0.8, ease: EXHALE }}>
                  <Flame size={70} streak={s.streak} lit={s.litToday} pending />
                </motion.span>
              </div>
              <p className="flex items-center gap-2 p-6 pt-4 text-[0.92rem] text-accent sm:p-7 sm:pt-4">Your progress <ArrowRight size={15} className="transition-transform duration-500 group-hover:translate-x-1" /></p>
            </Link>
          </Reveal>
            <Reveal delay={0.12}>
              <Link to="/mirror" className={tile}>
                <div className="flex items-center gap-4 p-6">
                  <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[#1d2b45] text-[1.3rem] text-[#f7c27a]" aria-hidden><Ico n="mirror" size={24} /></span>
                  <div>
                    <p className="label">your mirror</p>
                    <p className="serif mt-1 text-[1.25rem] leading-snug">{offer ? `Your ${MONTHS[offer.month]} recap is ready` : res.list.length ? `${res.list.length} ${res.list.length === 1 ? 'pattern' : 'patterns'} in your days` : 'See what your days show you'}</p>
                  </div>
                </div>
              </Link>
            </Reveal>
            <Reveal delay={0.18}>
              <Link to={`/programs/${prog.id}`} className={tile}>
                <div className="flex items-center gap-4 p-6">
                  <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-2xl" style={{ background: prog.bg }}><ProgramArt id={prog.id} className="size-14" /></span>
                  <div>
                    <p className="label">{going ? 'your program' : 'a program for now'}</p>
                    <p className="serif mt-1 text-[1.25rem] leading-snug">{going && ps ? `${prog.title} ${prog.accent} · ${ps.openToday ? 'today’s step is ready' : 'next step tomorrow'}` : `${prog.title} ${prog.accent}`}</p>
                  </div>
                </div>
              </Link>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}
