/* Your corner, on the home page: the little world that grows with you. The garden, the flame, the mirror and the
   program in season, each a door to its page. It reads like an invitation for someone new, and a welcome back for everyone else. */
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

const TILE = 'font-mono text-[0.72rem] tracking-[0.16em] uppercase opacity-80'
const Go = () => <span className="corner-go" aria-hidden><ArrowRight size={18} className="rtl:rotate-180" /></span>
const Land = ({ far, near }: { far: string; near: string }) => (
  <svg viewBox="0 0 400 120" preserveAspectRatio="none" className="corner-land" aria-hidden><path d="M0 62C70 30 130 44 200 58S330 74 400 26V120H0Z" fill={far} /><path d="M0 92C80 72 150 98 230 88S350 66 400 80V120H0Z" fill={near} /></svg>
)

/** The mirror and the program in season: the same two cards on the home page and on Progress. */
export function TwoDoors() {
  const res = useMemo(() => insights(), []), offer = useMemo(() => recapToOffer(), []), all = usePrograms(), going = active(all)[0]
  const prog: any = going ? programById(going) : inSeason()[0] ?? PROGRAMS[0]!, ps = going ? stateOf(going, all) : null
  return (
    <>
            <Reveal delay={0.12}>
              <Link to="/mirror" className="corner-card corner-mirror group">
                <div className="contents">
                  <Land far="#2a3c5e" near="#141f35" />
                  <span className="corner-art" aria-hidden>
                    <svg viewBox="0 0 150 160" className="absolute inset-0 h-full w-full">
                      <path
                        d="M14 38l1.500 4.500 4.500 1.500-4.500 1.500-1.500 4.500-1.500-4.500-4.500-1.500 4.500-1.500ZM138 62l1.200 3.800 3.800 1.200-3.800 1.200-1.200 3.800-1.200-3.800-3.800-1.200 3.800-1.200Z"
                        fill="#f7e7b6"
                      />
                      <ellipse cx="75" cy="150" rx="50" ry="5" fill="#0b1220" opacity=".5" />
                      <path d="M30 146V66C30 36 52 24 75 8C98 24 120 36 120 66V146Z" fill="#d9a85e" />
                      <path d="M75 8C98 24 120 36 120 66V146H111V66C111 42 94 32 75 18Z" fill="#b57d3a" />
                      <path d="M39 138V67C39 43 57 33 75 20C93 33 111 43 111 67V138Z" fill="#f3cfab" />
                      <circle cx="75" cy="76" r="17" fill="#e8955a" />
                      <path d="M39 92C54 80 66 88 80 92S102 92 111 84V138H39Z" fill="#87a08a" />
                      <path d="M39 112C56 100 74 114 88 110S104 104 111 106V138H39Z" fill="#2f5d50" />
                      <path d="M48 100L70 44M56 106L82 40" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".28" />
                      <path d="M24 142H126V150H24Z" fill="#d9a85e" />
                    </svg>
                  </span>
                  <div className="corner-text">
                    <p className={TILE}>your mirror</p>
                    <p className="serif mt-2 text-[1.5rem] leading-tight">
                      {offer
                        ? `Your ${MONTHS[offer.month]} recap is ready`
                        : res.list.length
                        ? `${res.list.length} ${res.list.length === 1 ? 'pattern' : 'patterns'} in your days`
                        : 'See what your days show you'}
                    </p>
                  </div>
                  <span className="corner-foot"><Go /></span>
                </div>
              </Link>
            </Reveal>
            <Reveal delay={0.18}>
              <Link to={`/programs/${prog.id}`} className="corner-card group" style={{ background: prog.bg, color: prog.fg }}>
                <div className="contents">
                  <span className="corner-art corner-art-round">
                    <ProgramArt id={prog.id} className="h-full w-full" />
                  </span>
                  <div className="corner-text">
                    <p className={TILE}>{going ? 'your program' : 'a program for now'}</p>
                    <p className="serif mt-2 text-[1.5rem] leading-tight">
                      {going && ps ? `${prog.title} ${prog.accent} · ${ps.openToday ? 'today’s step is ready' : 'next step tomorrow'}` : `${prog.title} ${prog.accent}`}
                    </p>
                  </div>
                  <span className="corner-foot"><Go /></span>
                </div>
              </Link>
            </Reveal>
    </>
  )
}

export function YourCorner() {
  let s = usePractice(),
    g = useMemo(() => gardenFor(), [s.total])
  return (
    <section className="zone py-20 sm:py-28" aria-labelledby="corner-h">
      <div className="mx-auto max-w-[84rem] px-5">
        <div className="corner-head">
          <div>
            <p className="label">your corner</p>
            <h2 id="corner-h" className="mt-3 max-w-[16ch] text-[2.6rem] leading-[1.02] sm:text-[3.8rem]">
              <SplitText inView words={['A', 'little', 'world', 'that', ['grows', 'ital text-accent'], ['with', 'ital text-accent'], ['you.', 'ital text-accent']]} />
            </h2>
          </div>
          <p className="max-w-[54ch] text-muted">
            Every small thing you do here is kept, on your own phone. Your garden grows, your flame stays lit, and over time your days start to show you what helps.
          </p>
        </div>
        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          <Reveal className="lg:col-span-2">
            <Link to="/progress" className="corner-world group">
              <div className="corner-cap">
                <svg viewBox="0 0 1200 24" preserveAspectRatio="none" className="corner-edge" aria-hidden>
                  <path d="M0 14C160 2 330 4 520 13S870 22 1010 11S1150 5 1200 9V24H0Z" fill="currentColor" />
                </svg>
                <div className="relative">
                  <p className={TILE}>your garden</p>
                  <p className="serif mt-2 text-[1.9rem] leading-tight">
                    {g.days ? `${g.days} ${g.days === 1 ? 'day' : 'days'} of care, ${g.plants.length} ${g.plants.length === 1 ? 'plant' : 'plants'}` : 'Waiting for its first seed'}
                  </p>
                </div>
                <Go />
              </div>
              <div className="corner-scene">
                <GardenScene g={g} />
              </div>
            </Link>
          </Reveal>
          <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
            <Reveal delay={0.06}>
              <Link to="/progress" className="corner-card corner-flame group">
                <Land far="#a5442b" near="#6f2c1a" />
                <div className="contents">
                  <div className="corner-text">
                    <p className={TILE}>your flame</p>
                    <p className="serif mt-2 text-[1.6rem] leading-tight">{s.streak ? `${s.streak} ${s.streak === 1 ? 'day' : 'days'} in a row` : 'Light your first flame'}</p>
                    <p className="mt-1.5 text-[0.9rem] opacity-85">{s.litToday ? 'Lit for today.' : 'One small thing lights it.'}</p>
                  </div>
                  <span className="corner-art">
                    <svg viewBox="0 0 150 160" className="absolute inset-0 h-full w-full" aria-hidden>
                      <circle cx="75" cy="74" r="62" fill="#f7c27a" opacity=".14" />
                      <circle cx="75" cy="74" r="44" fill="#f7c27a" opacity=".16" />
                      <ellipse cx="75" cy="148" rx="46" ry="5" fill="#3d160c" opacity=".45" />
                      <path d="M24 112C28 138 50 148 75 148S122 138 126 112Z" fill="#d98a4c" />
                      <path d="M75 148C100 148 122 138 126 112H88C92 128 88 140 75 148Z" fill="#b9682f" />
                      <ellipse cx="75" cy="112" rx="51" ry="8" fill="#f0c08f" />
                      <ellipse cx="75" cy="113" rx="40" ry="5" fill="#7a3a1c" />
                      <path d="M44 128l5-5 5 5-5 5ZM70 134l5-5 5 5-5 5ZM96 128l5-5 5 5-5 5Z" fill="#f7e0bd" />
                    </svg>
                    <span className="corner-wick">
                      <motion.span
                        initial={{ opacity: 0, transform: 'scale(0.6)' }}
                        whileInView={{ opacity: 1, transform: 'scale(1)' }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8, ease: EXHALE }}
                      >
                        <Flame size={70} streak={s.streak} lit={s.litToday} pending />
                      </motion.span>
                    </span>
                  </span>
                </div>
                <p className="corner-foot">
                  {'Your progress '}
                  <Go />
                </p>
              </Link>
            </Reveal>
            <TwoDoors />
          </div>
        </div>
      </div>
    </section>
  )
}
