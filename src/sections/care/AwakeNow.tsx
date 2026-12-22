import { useEffect, useState } from 'react'
import { motion } from '../../utils/loop'
import { Phone } from 'lucide-react'
import type { Helpline } from '../../data/helplines'
import { openStatus } from '../../services/care'
import { EXHALE, useLive } from '../../utils/motion'

/* Who would pick up at this minute? Works the hours out in Pakistan time and checks again every minute. */
export function AwakeNow({ list }: { list: Helpline[] }) {
  const [, tick] = useState(0)
  useEffect(() => { const id = setInterval(() => tick((x) => x + 1), 60000); return () => clearInterval(id) }, [])
  const [ref, live] = useLive<HTMLElement>()
  const open = list.filter((h) => h.tel && h.kind !== 'emergency').map((h) => ({ h, st: openStatus(h.id) })).filter((x) => x.st?.open)
  if (!open.length) return null
  return (
    <section ref={ref} aria-labelledby="awake-h" className="relative overflow-hidden rounded-[2rem] bg-[#16211f] p-6 text-[#efe8da] sm:p-9">
      <motion.div aria-hidden="true" className="absolute -top-24 -right-16 size-80 rounded-full bg-[radial-gradient(circle,#e9b48c55,transparent_65%)]" animate={live ? { opacity: [0.6, 1, 0.6], scale: [1, 1.08, 1] } : {}} transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }} />
      <div className="relative grid gap-6 lg:grid-cols-[1fr_1.6fr] lg:items-center">
        <div>
          <h2 id="awake-h" className="text-[2.1rem] sm:text-[2.8rem]">Answering <span className="ital text-[#e9b48c]">at this hour.</span></h2>
          <p className="mt-3 max-w-[38ch] opacity-80">By their published hours, someone should pick up at this minute. You can simply say “I’m not feeling okay”.</p>
        </div>
        <ul className={`grid gap-3 ${open.length > 1 ? 'sm:grid-cols-2' : ''} ${open.length > 2 ? 'xl:grid-cols-3' : ''}`}>
          {open.map(({ h, st }, i) => (
            <motion.li key={h.id} initial={{ opacity: 0, transform: 'translateY(16px)' }} whileInView={{ opacity: 1, transform: 'translateY(0px)' }} viewport={{ once: true }} transition={{ delay: 0.1 + i * 0.09, duration: 0.8, ease: EXHALE }}>
              <a href={`tel:${h.tel}`} className="group flex h-full items-center gap-4 rounded-[1.4rem] bg-white/[0.07] p-4 text-inherit no-underline transition-colors duration-500 hover:bg-white/[0.13]">
                <span className="relative grid size-11 shrink-0 place-items-center rounded-full bg-[#e9b48c] text-[#1b120c]">
                  {live && <motion.span aria-hidden="true" className="absolute inset-0 rounded-full border border-[#e9b48c]" animate={{ scale: [1, 1.7], opacity: [0.7, 0] }} transition={{ duration: 2.6, repeat: Infinity, delay: i * 0.5, ease: 'easeOut' }} />}
                  <Phone size={17} aria-hidden="true" className="transition-transform duration-500 group-hover:rotate-12" />
                </span>
                <span className="min-w-0">
                  <span className="block font-mono text-[1.15rem]">{h.phone}</span>
                  <span className="block text-[0.92rem]">{h.name}</span>
                  <span className="block text-[0.82rem] opacity-70">{st!.text}</span>
                </span>
              </a>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  )
}
