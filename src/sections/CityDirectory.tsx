import { useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { comeDownTo } from '../utils/hash'
import { AnimatePresence, motion } from 'motion/react'
import { Phone, MapPin, ExternalLink, Copy, Check, Globe } from 'lucide-react'
import { CITIES, SERVICES, TYPE_LABEL, CITY_COUNT, type Service, type ServiceType } from '../data/services'
import { EXHALE, LIQUID } from '../utils/motion'

const DOT: Record<ServiceType, string> = {
  government: 'bg-accent',
  ngo: 'bg-[var(--disc)]',
  private: 'bg-ink/50',
  online: 'bg-exit-ink',
}

function Copier({ n }: { n: string }) {
  const [ok, setOk] = useState(false)
  return (
    <button type="button" className="btn btn-ghost" aria-label={`Copy ${n}`}
      onClick={async () => { try { await navigator.clipboard.writeText(n); setOk(true); setTimeout(() => setOk(false), 1500) } catch { /* blocked */ } }}>
      {ok ? <><Check size={16} className="pop-in" />Copied</> : <><Copy size={16} />Copy</>}
    </button>
  )
}

function ServiceCard({ s, i }: { s: Service; i: number }) {
  const map = s.address && s.city !== 'Online'
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${s.name.split(' · ')[0]} ${s.address} ${s.city} Pakistan`)}`
    : undefined
  return (
    <motion.article layout
      initial={{ opacity: 0, y: 18, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      exit={{ opacity: 0, y: -10, filter: 'blur(4px)', transition: { duration: 0.2 } }}
      transition={{ duration: 0.6, delay: i * 0.06, ease: EXHALE }}
      className="tilt card relative flex min-w-0 flex-col gap-3 p-5 transition-[border-color,box-shadow] duration-500 hover:border-accent hover:shadow-[0_20px_40px_-28px_rgba(20,25,22,0.5)] sm:p-6">
      <p className="label flex items-center gap-2 !normal-case !tracking-[0.04em]">
        <span className={`inline-block h-2 w-2 rounded-full ${DOT[s.type]}`} aria-hidden="true" />{TYPE_LABEL[s.type]} · {s.cost}
      </p>
      <h3 className="text-[1.2rem] leading-snug text-ink">{s.name}</h3>
      <p className="text-[0.95rem] text-muted">{s.what}</p>
      <dl className="space-y-1 text-[0.92rem]">
        {s.phone && <div className="flex gap-2"><dt className="sr-only">Phone</dt><Phone size={15} className="mt-1 shrink-0 text-accent" aria-hidden="true" /><dd className="font-mono tracking-wide text-ink">{s.phone}</dd></div>}
        {s.address && <div className="flex gap-2"><dt className="sr-only">Address</dt><MapPin size={15} className="mt-1 shrink-0 text-accent" aria-hidden="true" /><dd className="text-ink">{s.address}, {s.city}</dd></div>}
        {s.hours && <div className="flex gap-2"><dt className="sr-only">Hours</dt><span className="w-[15px] shrink-0 text-center text-accent" aria-hidden="true">◷</span><dd className="text-muted">{s.hours}</dd></div>}
      </dl>
      <div className="mt-auto flex flex-wrap gap-2 pt-1">
        {s.tel && <a href={`tel:${s.tel}`} className="btn btn-exit no-underline"><Phone size={16} aria-hidden="true" />Call</a>}
        {s.phone && <Copier n={s.phone} />}
        {map && <a href={map} target="_blank" rel="noopener noreferrer" className="btn btn-ghost no-underline"><MapPin size={16} aria-hidden="true" />Map</a>}
        {s.url && <a href={s.url} target="_blank" rel="noopener noreferrer" className="btn btn-ghost no-underline">{s.type === 'online' ? <Globe size={16} aria-hidden="true" /> : <ExternalLink size={16} aria-hidden="true" />}Website</a>}
      </div>
      <p className="font-mono text-[0.68rem] text-muted">checked Nov 2026 · {s.source}</p>
    </motion.article>
  )
}

/** Pick a city, see public, non-profit, private and online care there. */
export function CityDirectory() {
  const loc = useLocation() as { key: string; state?: { city?: string } }
  const [city, setCity] = useState<string>(loc.state?.city ?? 'Karachi')
  // sent here by search for one city: open it and come down to it
  useEffect(() => { const c = loc.state?.city; if (!c) return; setCity(c); setType('all'); return comeDownTo('cities', 800) }, [loc.key]) // eslint-disable-line react-hooks/exhaustive-deps
  const [type, setType] = useState<ServiceType | 'all'>('all')
  const list = useMemo(() => SERVICES.filter((s) => s.city === city && (type === 'all' || s.type === type)), [city, type])
  const types = useMemo(() => Array.from(new Set(SERVICES.filter((s) => s.city === city).map((s) => s.type))), [city])
  return (
    <section id="cities" aria-labelledby="cities-h" className="scroll-mt-28 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="cities-h" className="label mb-2">Care near you · major cities</h2>
          <p className="serif max-w-[30ch] text-[clamp(1.6rem,3.4vw,2.4rem)] leading-[1.1]">Wherever you are, <span className="ital text-accent">someone is open.</span></p>
        </div>
        <p className="max-w-[44ch] text-[0.92rem] text-muted">Hospitals, non-profits and online services that see people for mental health. Call ahead, because hours and fees change.</p>
      </div>

      <div role="tablist" aria-label="Choose a city" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:none]" data-lenis-prevent>
        {CITIES.map((c) => {
          const on = c === city
          return (
            <button key={c} role="tab" aria-selected={on} type="button" onClick={() => { setCity(c); setType('all') }}
              className={`tap relative shrink-0 rounded-full border px-4 text-[0.95rem] transition-colors ${on ? 'border-transparent text-bg' : 'border-line text-ink hover:border-accent'}`}>
              {on && <motion.span layoutId="city-pill" className="absolute inset-0 rounded-full bg-ink" transition={LIQUID} />}
              <span className="relative z-10 inline-flex items-center gap-2">{c === 'Online' ? <Globe size={14} aria-hidden="true" /> : null}{c}<span className={`font-mono text-[0.7rem] ${on ? 'opacity-70' : 'text-muted'}`}>{CITY_COUNT(c)}</span></span>
            </button>
          )
        })}
      </div>

      {types.length > 1 && (
        <div className="flex flex-wrap gap-2" aria-label="Filter by type">
          {(['all', ...types] as const).map((t) => (
            <button key={t} type="button" onClick={() => setType(t)} aria-pressed={type === t}
              className={`inline-flex min-h-[40px] items-center rounded-full border px-3.5 font-mono text-[0.72rem] uppercase tracking-[0.08em] transition-colors ${type === t ? 'border-accent bg-accent/10 text-ink' : 'border-line text-muted hover:text-ink'}`}>
              {t === 'all' ? 'All' : TYPE_LABEL[t]}
            </button>
          ))}
        </div>
      )}

      <motion.div layout className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {list.map((s, i) => <ServiceCard key={s.id} s={s} i={i} />)}
        </AnimatePresence>
      </motion.div>

      <p className="text-[0.88rem] text-muted">
        Not in one of these cities? Your district headquarters hospital has an emergency department that can see you or refer you on.
        The online services above work from anywhere. Listing here is not an endorsement.
      </p>
    </section>
  )
}
