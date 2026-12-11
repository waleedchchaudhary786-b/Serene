/* "Your November": a short story of a month, five cards you tap through, ending with a card you can share.
   The shared picture shows only counts (days, practices, the longest run, the favourite practice), never moods or words. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ChevronLeft, ChevronRight, Download, Share2, X } from 'lucide-react'
import { KINDS } from '../../services/practice'
import { MONTHS, SHIFT_T, lightWord, recap, type Recap as R } from '../../services/mirror'
import { gardenFor } from '../../services/garden'
import { GardenScene } from '../garden/GardenScene'
import { buzz } from '../../native'
import { EXHALE } from '../../utils/motion'

const SLIDE_MS = 7000
const BG = ['#1d2b45', '#2f5d50', '#7a4a2e', '#24364f', '#2f4a3c', '#1d2320']

export function RecapStory({ year, month, onClose }: { year: number; month: number; onClose: () => void }) {
  const r = useMemo(() => recap(year, month), [year, month])
  const reduce = useReducedMotion()
  const slides = useMemo(() => buildSlides(r), [r])
  const [i, setI] = useState(0)
  const [held, setHeld] = useState(false)
  const go = useCallback((d: number) => { setI((x) => { const n = x + d; if (n >= slides.length) { onClose(); return x } return Math.max(0, n) }); buzz('tick') }, [slides.length, onClose])

  // advances on its own, unless held, on the last card, or with reduced motion
  const [p, setP] = useState(0)
  const pRef = useRef(0)
  useEffect(() => { pRef.current = 0; setP(0) }, [i])
  useEffect(() => {
    if (reduce || held || i === slides.length - 1) return
    let raf = 0, last = performance.now()
    const tick = (t: number) => {
      const dt = t - last; last = t
      pRef.current = Math.min(1, pRef.current + dt / SLIDE_MS); setP(pRef.current)
      if (pRef.current >= 1) { go(1); return }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [i, held, reduce, go, slides.length])
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1) }
    addEventListener('keydown', k); const o = document.body.style.overflow; document.body.style.overflow = 'hidden'
    return () => { removeEventListener('keydown', k); document.body.style.overflow = o }
  }, [go, onClose])

  return createPortal(
    <motion.div role="dialog" aria-modal="true" aria-label={`Your ${r.name}`} className="fixed inset-0 z-[90] grid place-items-center bg-[#0d1210]/80 p-0 backdrop-blur-md sm:p-6"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
      <motion.div className="relative h-full w-full overflow-hidden text-[#fbf6ee] sm:h-[min(92vh,46rem)] sm:max-w-[28rem] sm:rounded-[2rem]"
        initial={{ transform: 'translateY(30px) scale(0.96)', backgroundColor: BG[0] }} animate={{ transform: 'translateY(0px) scale(1)', backgroundColor: BG[i % BG.length] }}
        transition={{ duration: 0.9, ease: EXHALE }}
        onPointerDown={() => setHeld(true)} onPointerUp={() => setHeld(false)} onPointerCancel={() => setHeld(false)} onPointerLeave={() => setHeld(false)}>
        {/* soft light that drifts between cards */}
        <motion.div aria-hidden className="pointer-events-none absolute -inset-1/4 rounded-full blur-3xl" animate={{ x: `${(i % 3) * 18 - 18}%`, y: `${(i % 2) * 20 - 10}%`, opacity: 0.45 }}
          transition={{ duration: 1.6, ease: EXHALE }} style={{ background: 'radial-gradient(closest-side, rgba(247,170,80,0.35), transparent)' }} />

        {/* progress */}
        <div className="absolute inset-x-4 top-[calc(0.9rem+env(safe-area-inset-top))] z-20 flex gap-1.5" aria-hidden>
          {slides.map((_, k) => (
            <span key={k} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/25">
              <span className="block h-full origin-left rounded-full bg-white" style={{ transform: `scaleX(${k < i ? 1 : k > i ? 0 : reduce || i === slides.length - 1 ? 1 : p})` }} />
            </span>
          ))}
        </div>
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-3 top-[calc(1.8rem+env(safe-area-inset-top))] z-30 grid size-10 place-items-center rounded-full bg-white/10 text-white backdrop-blur"><X size={18} /></button>

        {/* tap the left or right side to move, like a story */}
        <button type="button" aria-label="Previous" onClick={() => go(-1)} className="absolute inset-y-0 left-0 z-10 w-1/3 cursor-w-resize" />
        <button type="button" aria-label="Next" onClick={() => go(1)} className="absolute inset-y-0 right-0 z-10 w-2/3 cursor-e-resize" />

        <AnimatePresence mode="wait">
          <motion.div key={i} className="pointer-events-none absolute inset-0 z-[15] flex flex-col justify-center px-7 pb-24 pt-20 sm:px-9"
            initial={{ opacity: 0, transform: reduce ? 'none' : 'translateY(24px)' }} animate={{ opacity: 1, transform: 'translateY(0px)' }}
            exit={{ opacity: 0, transform: reduce ? 'none' : 'translateY(-16px)' }} transition={{ duration: 0.55, ease: EXHALE }}>
            {slides[i]}
          </motion.div>
        </AnimatePresence>

        <div className="absolute inset-x-0 bottom-[calc(1.2rem+env(safe-area-inset-bottom))] z-20 flex items-center justify-between px-5">
          <button type="button" onClick={() => go(-1)} disabled={i === 0} aria-label="Previous card" className="grid size-11 place-items-center rounded-full bg-white/10 disabled:opacity-0"><ChevronLeft size={20} /></button>
          {i === slides.length - 1 ? <ShareButtons r={r} /> : <span className="font-mono text-[0.72rem] tracking-[0.2em] text-white/60">{i + 1} / {slides.length}</span>}
          <button type="button" onClick={() => go(1)} aria-label={i === slides.length - 1 ? 'Close' : 'Next card'} className="grid size-11 place-items-center rounded-full bg-white/10"><ChevronRight size={20} /></button>
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  )
}

/* ── the cards ─────────────────────────────────────────── */
const Big = ({ children }: { children: React.ReactNode }) => <p className="serif text-[4.4rem] leading-[0.95] sm:text-[5rem]">{children}</p>
const Small = ({ children }: { children: React.ReactNode }) => <p className="mt-4 max-w-[26ch] text-[1.12rem] leading-snug text-white/85">{children}</p>
const Kicker = ({ children }: { children: React.ReactNode }) => <p className="mb-5 font-mono text-[0.74rem] uppercase tracking-[0.24em] text-white/60">{children}</p>
const Rise = ({ d = 0, children }: { d?: number; children: React.ReactNode }) => (
  <motion.div initial={{ opacity: 0, transform: 'translateY(16px)' }} animate={{ opacity: 1, transform: 'translateY(0px)' }} transition={{ delay: d, duration: 0.7, ease: EXHALE }}>{children}</motion.div>
)

function buildSlides(r: R) {
  const next = MONTHS[(r.month + 1) % 12]
  const s: React.ReactNode[] = []
  s.push(
    <div key="open">
      <Kicker>{r.complete ? 'your month on Serene' : 'your month so far'}</Kicker>
      <Rise><p className="serif text-[3.2rem] leading-none">Your</p></Rise>
      <Rise d={0.15}><p className="serif ital text-[5.4rem] leading-[0.9] text-[#f7c27a] sm:text-[6rem]">{r.name}</p></Rise>
      <Rise d={0.45}><Small>{r.showedUp === 0 ? 'A quiet month here. That is allowed too.' : `You showed up on ${r.showedUp} ${r.showedUp === 1 ? 'day' : 'days'}. Let’s look back at them together.`}</Small></Rise>
    </div>,
  )
  if (r.checkIns >= 3) s.push(
    <div key="shape">
      <Kicker>how it felt</Kicker>
      <Rise><p className="serif text-[2.6rem] leading-tight"><span>{`Your ${r.name} felt`}</span> <span className="ital text-[#f7c27a]">{lightWord(r.lightAvg!)}</span></p></Rise>
      <Rise d={0.2}><MoodLine r={r} /></Rise>
      <Rise d={0.5}><Small>{r.firstHalf !== null && r.secondHalf !== null && Math.abs(r.secondHalf - r.firstHalf) >= 1
        ? (r.secondHalf > r.firstHalf ? 'The second half of the month felt lighter than the first.' : 'The second half got heavier. That is worth being gentle about.')
        : r.lightestWeek !== null ? `Week ${r.lightestWeek + 1} was your lightest.` : `From ${r.checkIns} check-ins.`}</Small></Rise>
    </div>,
  )
  if (r.topKinds.length) s.push(
    <div key="did">
      <Kicker>what you did</Kicker>
      <Rise><Big>{r.points.toLocaleString('en')}</Big></Rise>
      <Rise d={0.1}><p className="mt-1 text-white/70">points from small practices</p></Rise>
      <ol className="mt-7 space-y-3">
        {r.topKinds.map((k, n) => (
          <motion.li key={k.kind} initial={{ opacity: 0, transform: 'translateX(-14px)' }} animate={{ opacity: 1, transform: 'translateX(0px)' }} transition={{ delay: 0.35 + n * 0.15, duration: 0.6, ease: EXHALE }}
            className="flex items-baseline gap-3 text-[1.15rem]">
            <span className="font-mono text-[0.8rem] text-white/55">0{n + 1}</span><span className="flex-1">{KINDS[k.kind].label}</span><span className="font-mono text-white/70">{k.n}×</span>
          </motion.li>
        ))}
      </ol>
      {r.bestRun >= 2 && <Rise d={0.9}><Small>{`Your longest run was ${r.bestRun} days in a row.`}</Small></Rise>}
    </div>,
  )
  if (r.nights >= 3 || r.shifts >= 3) s.push(
    <div key="rest">
      <Kicker>looking after yourself</Kicker>
      {r.nights >= 3 && <Rise><Big>{r.sleepAvg}<span className="text-[2rem]"> h</span></Big><p className="mt-1 text-white/70">{`average sleep across ${r.nights} nights you logged`}</p></Rise>}
      {r.shifts >= 3 && <Rise d={0.3}><Small>{`You made ${r.shifts} small shifts.`}{r.topShift && SHIFT_T[r.topShift] ? <><br />{`Most often, ${SHIFT_T[r.topShift]}.`}</> : null}</Small></Rise>}
    </div>,
  )
  const g = gardenFor(new Date(r.year, r.month + 1, 0))
  const before = gardenFor(new Date(r.year, r.month, 0))
  if (g.plants.length > before.plants.length || g.days > 0) s.push(
    <div key="garden">
      <Kicker>your garden</Kicker>
      <Rise><p className="serif text-[2.4rem] leading-tight">{g.plants.length > before.plants.length ? `It grew ${g.plants.length - before.plants.length} new ${g.plants.length - before.plants.length === 1 ? 'plant' : 'plants'}` : 'It kept growing'}</p></Rise>
      <Rise d={0.25}><div className="mt-6 overflow-hidden rounded-3xl bg-black/15"><GardenScene g={g} compact /></div></Rise>
    </div>,
  )
  s.push(
    <div key="close">
      <Kicker>{`into ${next}`}</Kicker>
      <Rise><p className="serif text-[2.8rem] leading-tight">Every one of those days <span className="ital text-[#f7c27a]">counted.</span></p></Rise>
      <Rise d={0.3}><Small>{`Not because of the numbers, but because you kept making a little room for yourself. Bring that into ${next}.`}</Small></Rise>
      <Rise d={0.55}><p className="mt-6 text-[0.9rem] text-white/60">Sharing shows only your counts, never your moods or anything you wrote.</p></Rise>
    </div>,
  )
  return s
}

/** The month's shape as a soft line, one point per day that was logged. */
function MoodLine({ r }: { r: R }) {
  const W = 320, H = 130, n = r.days.length || 1
  const pts = r.days.map((d, i) => (d.light === null ? null : [((i + 0.5) / n) * W, H - 12 - (d.light / 10) * (H - 24)] as const)).filter(Boolean) as (readonly [number, number])[]
  if (pts.length < 2) return null
  // a smooth line through the points
  let d = `M${pts[0][0]} ${pts[0][1]}`
  for (let k = 1; k < pts.length; k++) { const [x0, y0] = pts[k - 1], [x1, y1] = pts[k], mx = (x0 + x1) / 2; d += ` C${mx} ${y0} ${mx} ${y1} ${x1} ${y1}` }
  const area = `${d} L${pts[pts.length - 1][0]} ${H} L${pts[0][0]} ${H} Z`
  return (
    <svg viewBox={`0 0 ${W} ${H + 18}`} className="mt-6 w-full" role="img" aria-label="How light each day felt across the month">
      <defs><linearGradient id="recapfill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#f7c27a" stopOpacity=".45" /><stop offset="1" stopColor="#f7c27a" stopOpacity="0" /></linearGradient></defs>
      <text x="0" y="10" fill="rgba(255,255,255,.5)" fontSize="9" fontFamily="var(--font-mono, monospace)">feels lighter</text>
      <text x="0" y={H} fill="rgba(255,255,255,.5)" fontSize="9" fontFamily="var(--font-mono, monospace)">feels heavier</text>
      <motion.path d={area} fill="url(#recapfill)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9, duration: 0.8 }} />
      <motion.path d={d} fill="none" stroke="#f7c27a" strokeWidth="3" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.6, ease: EXHALE }} />
      {pts.map(([x, y], k) => <motion.circle key={k} cx={x} cy={y} r="3" fill="#fff" initial={{ opacity: 0 }} animate={{ opacity: 0.9 }} transition={{ delay: 0.4 + (k / pts.length) * 1.2 }} />)}
      <text x={W} y={H + 16} textAnchor="end" fill="rgba(255,255,255,.5)" fontSize="9" fontFamily="var(--font-mono, monospace)">{`days 1 to ${r.days.length}`}</text>
    </svg>
  )
}

/* ── the picture to share ─────────────────────────────── */
function ShareButtons({ r }: { r: R }) {
  const [busy, setBusy] = useState(false)
  const act = async () => {
    setBusy(true); buzz('tick')
    try {
      const blob = await drawCard(r)
      const file = new File([blob], `serene-${r.name.toLowerCase()}-${r.year}.png`, { type: 'image/png' })
      if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], title: `My ${r.name} on Serene` }).catch(() => {})
      else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000) }
    } finally { setBusy(false) }
  }
  const canShare = typeof navigator !== 'undefined' && 'share' in navigator
  return (
    <button type="button" onClick={act} disabled={busy} className="relative z-30 flex h-11 items-center gap-2 rounded-full bg-[#fbf6ee] px-5 font-medium text-[#1d2320] disabled:opacity-60">
      {canShare ? <Share2 size={17} /> : <Download size={17} />}{canShare ? 'Share my month' : 'Save picture'}
    </button>
  )
}

async function drawCard(r: R): Promise<Blob> {
  await document.fonts?.ready
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1350
  const x = c.getContext('2d')!
  const g = x.createLinearGradient(0, 0, 1080, 1350); g.addColorStop(0, '#1d2b45'); g.addColorStop(1, '#2f5d50')
  x.fillStyle = g; x.fillRect(0, 0, 1080, 1350)
  const glow = x.createRadialGradient(820, 260, 20, 820, 260, 520); glow.addColorStop(0, 'rgba(247,170,80,.38)'); glow.addColorStop(1, 'rgba(247,170,80,0)')
  x.fillStyle = glow; x.fillRect(0, 0, 1080, 1350)
  // a small sun, Kiran's colours
  x.fillStyle = '#f9b52e'; x.beginPath(); x.arc(890, 230, 70, 0, Math.PI * 2); x.fill()
  x.strokeStyle = '#f8a92c'; x.lineWidth = 10; x.lineCap = 'round'
  for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; x.beginPath(); x.moveTo(890 + Math.cos(a) * 95, 230 + Math.sin(a) * 95); x.lineTo(890 + Math.cos(a) * (k % 2 ? 115 : 128), 230 + Math.sin(a) * (k % 2 ? 115 : 128)); x.stroke() }
  const serif = '"Fraunces", Georgia, serif', mono = '"JetBrains Mono", monospace', sans = '"Plus Jakarta Sans", system-ui, sans-serif'
  x.fillStyle = 'rgba(255,255,255,.65)'; x.font = `500 30px ${mono}`; x.fillText(`MY ${r.name.toUpperCase()} ${r.year}`, 90, 170)
  x.fillStyle = '#fbf6ee'; x.font = `400 128px ${serif}`; x.fillText('Small steps,', 90, 340)
  x.fillStyle = '#f7c27a'; x.font = `italic 400 128px ${serif}`; x.fillText('kept.', 90, 470)
  const stats: [string, string][] = [
    [String(r.showedUp), `day${r.showedUp === 1 ? '' : 's'} I showed up`],
    [r.points.toLocaleString('en'), 'points from small practices'],
    [String(r.bestRun), `day${r.bestRun === 1 ? '' : 's'} in a row, my longest run`],
  ]
  stats.forEach(([n, t], k) => {
    const y = 680 + k * 165
    x.fillStyle = '#fbf6ee'; x.font = `400 110px ${serif}`; x.fillText(n, 90, y)
    const w = x.measureText(n).width
    x.fillStyle = 'rgba(255,255,255,.78)'; x.font = `500 36px ${sans}`; x.fillText(t, 90 + w + 30, y - 18)
  })
  if (r.topKinds[0]) { x.fillStyle = 'rgba(255,255,255,.78)'; x.font = `500 36px ${sans}`; x.fillText(`Favourite practice · ${KINDS[r.topKinds[0].kind].label}`, 90, 1150) }
  x.fillStyle = 'rgba(255,255,255,.55)'; x.font = `500 28px ${mono}`; x.fillText('SERENE · A QUIETER PLACE TO LAND', 90, 1265)
  return await new Promise((ok) => c.toBlob((b) => ok(b!), 'image/png'))
}
