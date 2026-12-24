/* The main admin's traffic overview in the staff room. Reads anonymous tallies from traffic_overview()
   (see schema.sql, "Traffic"); the database refuses anyone but the main admin. */
import { useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { ArrowDownRight, ArrowUpRight, Minus, RefreshCw } from 'lucide-react'
import { supabase } from '../../services/supabase'

type KV = { k: string; n: number }
type Day = { day: string; visitors: number; visits: number; views: number }
type Overview = {
  days: number; from: string; to: string
  now: { visitors: number; visits: number; views: number; new: number; back: number; app: number }
  before: { visitors: number; visits: number; views: number }
  today: { visitors: number; visits: number; views: number }
  daily: Day[]; pages: KV[]; devices: KV[]; langs: KV[]; sources: KV[]; hours: number[]
  community: { posts: number; replies: number; wall: number; held: number; reports: number; pushes: number; board: number }
}

const RANGES = [{ d: 7, t: '7 days' }, { d: 30, t: '30 days' }, { d: 90, t: '3 months' }, { d: 365, t: 'A year' }]

const PAGES: Record<string, string> = {
  '/': 'Home', '/understand': 'Understand', '/loop': 'The loop', '/toolkit': 'Toolkit', '/lifestyle': 'Lifestyle',
  '/community': 'Community', '/companion': 'Companion', '/helplines': 'Helplines', '/safe': 'I’m not safe',
  '/someone': 'Worried about someone', '/check': 'Check in', '/family': 'For families', '/about': 'About',
  '/privacy': 'Privacy', '/evidence': 'Evidence', '/progress': 'Progress', '/mirror': 'Mirror', '/programs': 'Programs',
  '/other': 'Other pages',
}
const pageName = (p: string) => PAGES[p] ?? (p.startsWith('/programs/') ? `Program · ${p.slice(10)}` : p)
const NAMES: Record<string, string> = {
  phone: 'Phone', tablet: 'Tablet', computer: 'Computer', en: 'English', ur: 'Urdu',
  direct: 'Typed in or saved', search: 'Search engines', social: 'Social media', link: 'Links on other sites',
}

const fmt = (n: number) => n.toLocaleString('en-US')
const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0)
const dayLabel = (iso: string, long = false) => new Date(iso + 'T12:00:00').toLocaleDateString('en-GB', long ? { weekday: 'short', day: 'numeric', month: 'short' } : { day: 'numeric', month: 'short' })
const hourLabel = (h: number) => (h === 0 ? '12am' : h < 12 ? `${h}am` : h === 12 ? '12pm' : `${h - 12}pm`)

/** A plain-words reading of the numbers, a few sentences at most. */
function reading(o: Overview): string[] {
  const out: string[] = []
  const { now, before } = o
  if (!now.visits) return ['No visits were counted in this period yet. Counting starts as soon as this version of the site is live.']
  const span = o.days === 7 ? 'week' : o.days === 365 ? 'year' : `${o.days} days`
  const perDay = now.visitors / o.days
  out.push(`About ${perDay >= 10 ? fmt(Math.round(perDay)) : perDay.toFixed(1)} people a day visited Serene over the last ${span}.`)
  if (before.visitors >= 5) {
    const ch = Math.round(((now.visitors - before.visitors) / before.visitors) * 100)
    out.push(Math.abs(ch) < 5 ? 'That is about the same as the period before.' : ch > 0 ? `That is ${ch}% more than the period before.` : `That is ${-ch}% fewer than the period before.`)
  }
  const dev = o.devices[0]
  if (dev) out.push(`Most visits come from a ${NAMES[dev.k]?.toLowerCase() ?? dev.k} (${pct(dev.n, now.visits)}%).`)
  const peak = o.hours.indexOf(Math.max(...o.hours))
  if (Math.max(...o.hours) > 0) out.push(`The busiest time is around ${hourLabel(peak)}, Pakistan time.`)
  const top = o.pages.find((p) => p.k !== '/')
  if (top) out.push(`After the home page, ${pageName(top.k)} is read the most.`)
  if (now.visitors) out.push(`${pct(now.back, now.visitors)}% of daily visitors had been here before.`)
  const ur = o.langs.find((l) => l.k === 'ur')
  if (ur && ur.n) out.push(`${pct(ur.n, now.visits)}% of visits use Urdu.`)
  return out
}

export function Traffic() {
  const [days, setDays] = useState(30)
  const [o, setO] = useState<Overview | null>(null)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  const load = async (d = days) => {
    if (!supabase) return
    setBusy(true); setErr('')
    const { data, error } = await supabase.rpc('traffic_overview', { p_days: d })
    setBusy(false)
    if (error) setErr(error.message.includes('main_admin_only') ? 'Only the main admin can see traffic.' : 'Couldn’t load traffic. Run the latest schema.sql in Supabase, then refresh.')
    else setO(data as Overview)
  }
  useEffect(() => { void load(days) }, [days]) // eslint-disable-line react-hooks/exhaustive-deps

  const lines = useMemo(() => (o ? reading(o) : []), [o])

  return (
    <div className="space-y-6" data-no-tr>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="radiogroup" aria-label="Period" className="flex gap-1 rounded-full border border-line bg-surface p-1">
          {RANGES.map((r) => (
            <button key={r.d} type="button" role="radio" aria-checked={days === r.d} onClick={() => setDays(r.d)}
              className={`rounded-full px-3.5 py-1.5 text-[0.85rem] ${days === r.d ? 'bg-ink text-bg' : 'text-muted hover:text-ink'}`}>{r.t}</button>
          ))}
        </div>
        <button type="button" onClick={() => void load()} className="btn btn-ghost inline-flex h-9 min-h-0 items-center gap-2 px-3.5 text-[0.85rem]">
          <RefreshCw size={14} className={busy ? 'animate-spin' : ''} aria-hidden /> Update
        </button>
      </div>

      {err && <p className="rounded-2xl border border-alert/30 bg-alert/5 p-4 text-[0.92rem]">{err}</p>}
      {!o && !err && <p className="text-muted">Counting…</p>}

      {o && (
        <motion.div key={o.days} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: [0.22, 0.9, 0.24, 1] }} className="space-y-6">
          <section className="rounded-3xl border border-line bg-surface p-5 sm:p-6">
            <p className="label">In short</p>
            <p className="serif mt-2 text-[1.15rem] leading-relaxed sm:text-[1.25rem]">{lines.join(' ')}</p>
            <p className="mt-3 font-mono text-[0.72rem] text-muted">{dayLabel(o.from)} to {dayLabel(o.to)} · today so far {fmt(o.today.visitors)} {o.today.visitors === 1 ? 'visitor' : 'visitors'}, {fmt(o.today.views)} page views</p>
          </section>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Tile t="Visitors" v={o.now.visitors} prev={o.before.visitors} sub={`about ${(o.now.visitors / o.days).toFixed(o.now.visitors / o.days >= 10 ? 0 : 1)} a day`} />
            <Tile t="Visits" v={o.now.visits} prev={o.before.visits} sub={o.now.app ? `${pct(o.now.app, o.now.visits)}% in the app` : 'browsing sessions'} />
            <Tile t="Page views" v={o.now.views} prev={o.before.views} sub={o.now.visits ? `${(o.now.views / o.now.visits).toFixed(1)} pages a visit` : 'pages opened'} />
            <Tile t="Came back" v={pct(o.now.back, o.now.visitors)} unit="%" sub={`${fmt(o.now.new)} new, ${fmt(o.now.back)} returning`} />
          </div>

          <section className="rounded-3xl border border-line bg-surface p-5 sm:p-6">
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="serif text-[1.3rem]">Visitors each day</h3>
              <p className="font-mono text-[0.72rem] text-muted">tap or hover a day</p>
            </div>
            <Daily rows={o.daily} />
          </section>

          <div className="grid gap-6 lg:grid-cols-2">
            <section className="rounded-3xl border border-line bg-surface p-5 sm:p-6">
              <h3 className="serif text-[1.3rem]">Most read pages</h3>
              <Bars rows={o.pages.map((p) => ({ k: pageName(p.k), n: p.n }))} empty="No page views yet." />
            </section>
            <section className="rounded-3xl border border-line bg-surface p-5 sm:p-6">
              <h3 className="serif text-[1.3rem]">When people visit</h3>
              <p className="mt-1 text-[0.85rem] text-muted">Visits by hour of the day, Pakistan time.</p>
              <Hours hours={o.hours} />
            </section>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <Split t="Device" rows={o.devices} total={o.now.visits} />
            <Split t="Language" rows={o.langs} total={o.now.visits} />
            <Split t="How they found Serene" rows={o.sources} total={o.now.visits} />
          </div>

          <section className="rounded-3xl border border-line bg-surface p-5 sm:p-6">
            <h3 className="serif text-[1.3rem]">Community in this period</h3>
            <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-4">
              <Small t="New posts" v={o.community.posts} />
              <Small t="Replies" v={o.community.replies} />
              <Small t="Wall notes" v={o.community.wall} />
              <Small t="Held for crisis language" v={o.community.held} alert={o.community.held > 0} />
              <Small t="Reports" v={o.community.reports} />
              <Small t="Notification subscribers" v={o.community.pushes} note="right now" />
              <Small t="On the practice board" v={o.community.board} note="right now" />
            </div>
          </section>

          <p className="text-[0.82rem] leading-relaxed text-muted">
            These are counts only. Serene keeps no IP addresses, cookies or IDs for this, so no single person can be picked out or followed.
            A visitor is one device on one day, so someone who visits on three days counts three times. Browsers set to not be tracked aren’t counted, and the staff room never is.
          </p>
        </motion.div>
      )}
    </div>
  )
}

function Change({ v, prev }: { v: number; prev: number }) {
  if (prev < 5) return <span className="text-muted">no earlier figure</span>
  const ch = Math.round(((v - prev) / prev) * 100)
  const Icon = Math.abs(ch) < 5 ? Minus : ch > 0 ? ArrowUpRight : ArrowDownRight
  return <span className="inline-flex items-center gap-1"><Icon size={13} aria-hidden />{Math.abs(ch) < 5 ? 'steady' : `${ch > 0 ? '+' : ''}${ch}% on before`}</span>
}

function Tile({ t, v, prev, sub, unit }: { t: string; v: number; prev?: number; sub: string; unit?: string }) {
  return (
    <div className="rounded-3xl border border-line bg-surface p-4 sm:p-5">
      <p className="label">{t}</p>
      <p className="serif mt-2 text-[clamp(1.9rem,5vw,2.5rem)] leading-none tabular-nums">{fmt(v)}{unit && <span className="text-[0.6em] text-muted">{unit}</span>}</p>
      <p className="mt-2 text-[0.8rem] text-muted">{sub}</p>
      {prev !== undefined && <p className="mt-1 font-mono text-[0.72rem] text-muted"><Change v={v} prev={prev} /></p>}
    </div>
  )
}

function Small({ t, v, note, alert }: { t: string; v: number; note?: string; alert?: boolean }) {
  return (
    <div>
      <p className={`serif text-[1.7rem] leading-none tabular-nums ${alert ? 'text-alert' : ''}`}>{fmt(v)}</p>
      <p className="mt-1.5 text-[0.82rem] text-muted">{t}{note && <span className="opacity-70"> · {note}</span>}</p>
    </div>
  )
}

/** The drawing's real width in pixels, so labels stay readable on a phone instead of shrinking with the chart. */
function useWidth(fallback: number) {
  const ref = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(fallback)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setW(Math.max(200, Math.round(e.contentRect.width))))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, w] as const
}

/** One bar per day, rounded at the top, with a tooltip. Axis labels only at the ends and the middle. */
function Daily({ rows }: { rows: Day[] }) {
  const [hover, setHover] = useState<number | null>(null)
  const max = Math.max(1, ...rows.map((r) => r.visitors))
  const [box, W] = useWidth(720)
  const H = W < 480 ? 150 : 190, top = 14
  const gap = W / rows.length > 8 ? 2 : W / rows.length > 3 ? 1 : 0
  const bw = W / rows.length
  const step = max <= 4 ? 1 : Math.ceil(max / 4 / (10 ** Math.floor(Math.log10(max / 4)))) * 10 ** Math.floor(Math.log10(max / 4))
  const ticks = Array.from({ length: Math.floor(max / step) + 1 }, (_, i) => i * step)
  const h = hover === null ? null : rows[hover]
  return (
    <div ref={box} className="relative mt-4">
      <svg width={W} height={H + 22} viewBox={`0 0 ${W} ${H + 22}`} className="block w-full overflow-visible" role="img" aria-label="Visitors each day" onMouseLeave={() => setHover(null)}>
        {ticks.map((t) => {
          const y = top + (1 - t / max) * (H - top)
          return <line key={t} x1={0} x2={W} y1={y} y2={y} stroke="var(--line)" strokeWidth={1} />
        })}
        {rows.map((r, i) => {
          const bh = (r.visitors / max) * (H - top)
          const x = i * bw + gap / 2, w = Math.max(0.5, bw - gap)
          const rr = Math.min(4, w / 2, bh)
          return (
            <g key={r.day} onMouseEnter={() => setHover(i)} onClick={() => setHover(i)}>
              <rect x={i * bw} y={0} width={bw} height={H} fill="transparent" />
              {bh > 0 && <path d={`M${x},${H} V${H - bh + rr} Q${x},${H - bh} ${x + rr},${H - bh} H${x + w - rr} Q${x + w},${H - bh} ${x + w},${H - bh + rr} V${H} Z`}
                fill="var(--accent)" opacity={hover === null || hover === i ? 1 : 0.45} />}
            </g>
          )
        })}
        <line x1={0} x2={W} y1={H} y2={H} stroke="var(--muted)" strokeWidth={1} opacity={0.5} />
        {ticks.filter((t) => t > 0).map((t) => (
          <text key={t} x={2} y={top + (1 - t / max) * (H - top) - 4} fontSize={11} fill="var(--muted)" stroke="var(--surface)" strokeWidth={3} paintOrder="stroke" className="pointer-events-none">{fmt(t)}</text>
        ))}
        {[0, Math.floor(rows.length / 2), rows.length - 1].map((i, j) => rows[i] && (
          <text key={j} x={i * bw + bw / 2} y={H + 16} fontSize={11} fill="var(--muted)" textAnchor={j === 0 ? 'start' : j === 2 ? 'end' : 'middle'}>{dayLabel(rows[i].day)}</text>
        ))}
      </svg>
      {h && hover !== null && (
        <div className="pointer-events-none absolute top-0 z-10 rounded-xl border border-line bg-bg px-3 py-2 text-[0.8rem] shadow-lg"
          style={{ left: `clamp(0px, calc(${((hover + 0.5) / rows.length) * 100}% - 70px), calc(100% - 150px))` }}>
          <p className="font-medium">{dayLabel(h.day, true)}</p>
          <p className="text-muted"><b className="text-ink tabular-nums">{fmt(h.visitors)}</b> visitors</p>
          <p className="text-muted"><b className="text-ink tabular-nums">{fmt(h.visits)}</b> visits · <b className="text-ink tabular-nums">{fmt(h.views)}</b> views</p>
        </div>
      )}
      <details className="mt-3 text-[0.82rem] text-muted">
        <summary className="cursor-pointer">Show as a table</summary>
        <table className="mt-2 w-full text-start tabular-nums">
          <thead><tr><th className="py-1 font-normal">Day</th><th className="font-normal">Visitors</th><th className="font-normal">Visits</th><th className="font-normal">Views</th></tr></thead>
          <tbody>{[...rows].reverse().map((r) => <tr key={r.day} className="border-t border-line"><td className="py-1">{dayLabel(r.day, true)}</td><td>{r.visitors}</td><td>{r.visits}</td><td>{r.views}</td></tr>)}</tbody>
        </table>
      </details>
    </div>
  )
}

function Hours({ hours }: { hours: number[] }) {
  const [hover, setHover] = useState<number | null>(null)
  const max = Math.max(1, ...hours)
  const [box, W] = useWidth(480)
  const H = 120
  const bw = W / 24
  return (
    <div ref={box} className="mt-4">
      <svg width={W} height={H + 20} viewBox={`0 0 ${W} ${H + 20}`} className="block w-full overflow-visible" role="img" aria-label="Visits by hour" onMouseLeave={() => setHover(null)}>
        {hours.map((v, i) => {
          const bh = (v / max) * H, x = i * bw + 1, w = bw - 2, rr = Math.min(4, w / 2, bh)
          return (
            <g key={i} onMouseEnter={() => setHover(i)} onClick={() => setHover(i)}>
              <rect x={i * bw} y={0} width={bw} height={H} fill="transparent" />
              {bh > 0 && <path d={`M${x},${H} V${H - bh + rr} Q${x},${H - bh} ${x + rr},${H - bh} H${x + w - rr} Q${x + w},${H - bh} ${x + w},${H - bh + rr} V${H} Z`}
                fill="var(--accent)" opacity={hover === null || hover === i ? 1 : 0.45} />}
            </g>
          )
        })}
        <line x1={0} x2={W} y1={H} y2={H} stroke="var(--muted)" strokeWidth={1} opacity={0.5} />
        {[0, 6, 12, 18].map((h) => <text key={h} x={h * bw + bw / 2} y={H + 15} fontSize={11} fill="var(--muted)" textAnchor="middle">{hourLabel(h)}</text>)}
      </svg>
      <p className="mt-1 h-5 font-mono text-[0.75rem] text-muted">{hover !== null ? `${hourLabel(hover)} to ${hourLabel((hover + 1) % 24)} · ${fmt(hours[hover])} visits` : ''}</p>
    </div>
  )
}

function Bars({ rows, empty }: { rows: KV[]; empty: string }) {
  if (!rows.length) return <p className="mt-4 text-muted">{empty}</p>
  const max = Math.max(...rows.map((r) => r.n))
  return (
    <ul className="mt-4 space-y-2.5">
      {rows.map((r) => (
        <li key={r.k}>
          <div className="flex items-baseline justify-between gap-3 text-[0.9rem]"><span className="truncate">{r.k}</span><span className="tabular-nums text-muted">{fmt(r.n)}</span></div>
          <div className="mt-1 h-1.5 rounded-full bg-line/60"><div className="h-full rounded-full bg-accent" style={{ width: `${Math.max(2, (r.n / max) * 100)}%` }} /></div>
        </li>
      ))}
    </ul>
  )
}

function Split({ t, rows, total }: { t: string; rows: KV[]; total: number }) {
  return (
    <section className="rounded-3xl border border-line bg-surface p-5">
      <h3 className="serif text-[1.15rem]">{t}</h3>
      {!rows.length ? <p className="mt-3 text-muted">Nothing yet.</p> : (
        <ul className="mt-3 space-y-2.5">
          {rows.map((r) => (
            <li key={r.k}>
              <div className="flex items-baseline justify-between gap-3 text-[0.88rem]"><span>{NAMES[r.k] ?? r.k}</span><span className="tabular-nums text-muted">{pct(r.n, total)}%</span></div>
              <div className="mt-1 h-1.5 rounded-full bg-line/60"><div className="h-full rounded-full bg-accent" style={{ width: `${Math.max(2, pct(r.n, total))}%` }} /></div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
