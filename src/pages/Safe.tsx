import { Ico } from '../components/Ico'
import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useReducedMotion, type Variants } from 'motion/react'
import { motion } from '../utils/loop'
import { Phone, ArrowRight } from 'lucide-react'
import { EMERGENCY, TALK } from '../data/helplines'
import { MyPeople, SayIt } from '../components/People'
import { PLAN } from '../sections/understand/Parts'
import { local } from '../services/store'
import { HopeCards } from '../sections/HopeBox'
import { openStatus, markShowedUp } from '../services/care'
import { useHelp } from '../components/HelpContext'
import { EXHALE } from '../utils/motion'
import { buzz, holdAwake } from '../native'

/* "I'm not safe right now": everything needed to get through the next few minutes, on one calm page.
   Built to be readable at a glance: numbers first, then people, then words, then the plan already made. */
export default function Safe() {
  const reduce = useReducedMotion()
  const { reset, chai } = useHelp()
  const plan = local.get<Record<string, string>>('safety-plan', {})
  const reasons = local.get<string[]>('reasons', [])
  const filled = PLAN.filter(([k]) => plan[k]?.trim())
  useEffect(() => { buzz('in'); markShowedUp(); holdAwake(true); return () => { holdAwake(false) } }, [])
  const item: Variants = { hidden: { opacity: 0, y: reduce ? 0 : 22 }, show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EXHALE } } }
  const card = 'rounded-[1.75rem] border border-white/12 bg-white/[0.04] p-5 sm:p-7'

  return (
    <div data-tone="dark" className="relative min-h-full overflow-hidden bg-[#0f1514] text-[#ece6d2]">
      {/* a low sun that breathes at the pace of a slow breath */}
      <motion.div aria-hidden className="pointer-events-none absolute top-24 left-1/2 size-[46rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(232,149,90,0.22),transparent_62%)]"
        animate={reduce ? {} : { scale: [0.9, 1.08, 0.9], opacity: [0.7, 1, 0.7] }} transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }} />
      <motion.div className="relative mx-auto max-w-3xl px-5 pt-32 pb-24 sm:pt-40" initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.12 } } }}>
        <motion.p variants={item} className="label !text-[#ece6d2]/60">Right now</motion.p>
        <motion.h1 variants={item} className="mt-4 text-[2.8rem] leading-[1.02] sm:text-[4.2rem]">You don’t have to get through this <span className="ital text-[#f6c08f]">alone.</span></motion.h1>
        <motion.p variants={item} className="mt-5 max-w-[46ch] text-[1.1rem] text-[#ece6d2]/75">Stay on this page as long as you need. If you might act on thoughts of ending your life, call one of these now. You can just say <q>I need help</q>.</motion.p>

        <motion.div variants={item} className="mt-8 grid grid-cols-3 gap-2 sm:gap-3">
          {EMERGENCY.map((h, i) => (
            <motion.a key={h.id} href={`tel:${h.tel}`} whileTap={{ scale: 0.94 }} onClick={() => buzz('tick')}
              initial={{ opacity: 0, scale: reduce ? 1 : 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.35 + i * 0.1, type: 'spring', stiffness: 300, damping: 20 }}
              className="btn btn-alert h-auto flex-col gap-0 rounded-[1.4rem] px-1 py-4 text-center no-underline max-[379px]:[&_svg]:hidden">
              <span className="flex items-center gap-2 font-mono text-[1.6rem] leading-tight">
                <motion.span className="inline-flex" animate={reduce ? {} : { rotate: [0, -14, 12, -8, 0] }} transition={{ delay: 1 + i * 0.15, duration: 0.7, repeat: Infinity, repeatDelay: 3.5 }}><Phone size={17} aria-hidden="true" /></motion.span>{h.phone}
              </span>
              <span className="text-[0.8rem] font-medium opacity-90">{h.name.replace(' Ambulance', '')}</span>
            </motion.a>
          ))}
        </motion.div>

        <motion.section variants={item} className={`${card} mt-6`} aria-labelledby="safe-talk">
          <h2 id="safe-talk" className="text-[1.5rem]">Talk to someone trained to listen</h2>
          <ul className="mt-4 space-y-2">
            {TALK.filter((h) => h.tel).map((h) => {
              const st = openStatus(h.id)
              return (
                <li key={h.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-white/[0.04] p-3">
                  <span className="min-w-[9.5rem] flex-1">
                    <span className="block font-semibold">{h.name}</span>
                    <span className="flex items-start gap-2 text-[0.85rem] leading-snug text-[#ece6d2]/65">
                      {st && <span className={`mt-1.5 inline-block size-2 shrink-0 rounded-full ${st.open ? 'bg-[#7fd1a5] shadow-[0_0_10px_#7fd1a5]' : 'bg-[#ece6d2]/35'}`} aria-hidden="true" />}
                      {st ? st.text : h.hours}
                    </span>
                  </span>
                  <a href={`tel:${h.tel}`} className="btn bg-[#e8955a] text-[#1b120c] no-underline"><Phone size={16} />{h.phone}</a>
                </li>
              )
            })}
          </ul>
        </motion.section>

        <motion.section variants={item} className={`${card} mt-4`} aria-labelledby="safe-people">
          <h2 id="safe-people" className="text-[1.5rem]">Your people</h2>
          <p className="mt-1 mb-4 text-[0.95rem] text-[#ece6d2]/65">Someone who cares about you would want to know.</p>
          <MyPeople tone="night" />
        </motion.section>

        <motion.section variants={item} className={`${card} mt-4`} aria-labelledby="safe-say">
          <h2 id="safe-say" className="text-[1.5rem]">When the words won’t come</h2>
          <p className="mt-1 mb-4 text-[0.95rem] text-[#ece6d2]/65">Pick one, change anything, send it your way. Nothing is sent unless you tap.</p>
          <SayIt tone="night" initial="unsafe" />
        </motion.section>

        <motion.section variants={item} className={`${card} mt-4`} aria-labelledby="safe-plan">
          <h2 id="safe-plan" className="text-[1.5rem]">Your plan for moments like this</h2>
          {filled.length ? (
            <ol className="mt-4 space-y-3">
              {filled.map(([k, t], i) => (
                <motion.li key={k} initial={{ opacity: 0, transform: reduce ? 'none' : 'translateX(-14px)' }} whileInView={{ opacity: 1, transform: 'none' }} viewport={{ once: true }} transition={{ delay: i * 0.08, duration: 0.6, ease: EXHALE }} className="flex gap-3">
                  <span className="mt-1 grid size-7 shrink-0 place-items-center rounded-full bg-[#e8955a]/20 font-mono text-[0.8rem] text-[#f6c08f]">{i + 1}</span>
                  <span><span className="block text-[0.85rem] text-[#ece6d2]/60">{t}</span><span className="whitespace-pre-line">{plan[k]}</span></span>
                </motion.li>
              ))}
            </ol>
          ) : (
            <p className="mt-2 text-[#ece6d2]/70">You haven’t written one yet. When you feel a little steadier, a safety plan takes about ten minutes. <Link to="/understand" className="text-[#f6c08f] underline">Make one →</Link></p>
          )}
          {reasons.length > 0 && (
            <div className="mt-6">
              <p className="text-[0.85rem] text-[#ece6d2]/60">Reasons you wrote down for staying</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {reasons.map((r, i) => (
                  <motion.span key={r} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: reduce ? 0 : [0, -3, 0] }} transition={{ opacity: { delay: 0.2 + i * 0.1 }, y: { duration: 6, repeat: Infinity, delay: i * 0.7, ease: 'easeInOut' } }}
                    className="rounded-full border border-[#e8955a]/40 bg-[#e8955a]/10 px-4 py-2 text-[0.95rem]">{r}</motion.span>
                ))}
              </div>
            </div>
          )}
        </motion.section>

        <HopeCards className={`${card} mt-4`} variants={item} />

        <motion.div variants={item} className="mt-6 flex flex-wrap gap-2">
          <button type="button" onClick={reset} className="btn bg-[#e8955a] text-[#1b120c]"><Ico n="wind" size={17} />Breathe with me for a minute</button>
          <button type="button" onClick={chai} className="btn border border-white/20 text-[#ece6d2]">Stay with me for ten</button>
          <Link to="/toolkit" state={{ tool: 'ground' }} className="btn border border-white/20 text-[#ece6d2] no-underline">Come back to the room <ArrowRight size={16} /></Link>
        </motion.div>
      </motion.div>
    </div>
  )
}
