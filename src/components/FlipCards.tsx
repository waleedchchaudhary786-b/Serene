import { useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { buzz } from '../native'
import { EXHALE } from '../utils/motion'
import { SourceTag } from './SourceTag'

type Item = [string, string, string[]?]

/** Front and back cards. Tap anywhere on a card to turn it, and anywhere again to turn it back. Defaults to myth / fact. */
export function FlipCards({ items, labels = ['myth', 'fact'], tones = [0, 1, 2, 3] }: { items: Item[]; labels?: [string, string]; tones?: number[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {items.map((it, i) => <Card key={it[0]} it={it} i={i} labels={labels} tone={tones[i % tones.length]} />)}
    </div>
  )
}

/* Each pair is one landscape on both sides: on the front a cloud covers the sun, on the back it has cleared. */
const SIDES = [
  { bg: '#2f5d50', fg: '#f3ecdf', far: '#3f6f60', near: '#26493f', sun: '#f2b47e', cloud: '#6d9384' },
  { bg: '#e6b98f', fg: '#2a1a12', far: '#d59a6b', near: '#b9703f', sun: '#fbeacb', cloud: '#f3d6b4' },
  { bg: '#c9d3c6', fg: '#1d2320', far: '#a9bcab', near: '#7f9c8a', sun: '#f6c792', cloud: '#eef0e6' },
  { bg: '#a5472d', fg: '#fff3e6', far: '#b95b3c', near: '#863621', sun: '#f7cf95', cloud: '#cf8060' },
  { bg: '#33466b', fg: '#f3ecdf', far: '#46597f', near: '#263655', sun: '#fbe6c2', cloud: '#7489ab' },
  { bg: '#dba84f', fg: '#2a1a12', far: '#c58e3b', near: '#9c6a28', sun: '#fdf0cf', cloud: '#f0cd8e' },
]
function Scape({ c, clear }: { c: (typeof SIDES)[number]; clear?: boolean }) {
  return (
    <svg viewBox="0 0 400 150" preserveAspectRatio="xMidYMax slice" aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] w-full rtl:-scale-x-100">
      {!clear && <><circle cx="318" cy="74" r="50" fill={c.sun} opacity=".18" /><circle cx="318" cy="74" r="30" fill={c.sun} /></>}
      <path d="M0 112 C70 84 140 100 210 104 S340 82 400 96 V150 H0Z" fill={c.far} />
      {!clear && <g fill={c.cloud} transform="translate(-28 12)"><g className="fc-cloud"><circle cx="286" cy="82" r="17" /><circle cx="308" cy="72" r="23" /><circle cx="334" cy="78" r="19" /><rect x="268" y="80" width="88" height="20" rx="10" /></g></g>}
      <path d="M0 132 C90 116 170 128 250 126 S350 116 400 122 V150 H0Z" fill={c.near} />
    </svg>
  )
}

function Card({ it: [front, back, ids], i, labels, tone }: { it: Item; i: number; labels: [string, string]; tone: number }) {
  const [f, set] = useState(false)
  const reduce = useReducedMotion(), c = SIDES[tone]
  const quoted = /^[“"]/.test(front) // some lines already carry their own marks
  const turned = useRef(false)
  const setF = (v: boolean) => { turned.current = true; set(v); buzz('tick') }
  // Source links on the back open the source; a tap anywhere else turns the card back over.
  const turnBack = (e: React.MouseEvent) => { if (!(e.target as Element).closest('a')) setF(false) }
  return (
    <motion.div initial={{ opacity: 0, y: 20, rotate: i % 2 ? 1.5 : -1.5 }} whileInView={{ opacity: 1, y: 0, rotate: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08, duration: 0.8, ease: EXHALE }}
      className="tilt relative h-60 cursor-pointer rounded-[1.5rem] [perspective:1200px]" data-cursor={f ? 'back' : 'turn'}>
      <motion.div className="absolute inset-0 [transform-style:preserve-3d]" animate={{ rotateY: f ? 180 : 0, z: turned.current && !reduce ? [0, 70, 0] : 0 }} transition={{ rotateY: { type: 'spring', stiffness: 70, damping: 15 }, z: { duration: 0.8, ease: 'easeInOut' } }}>
        <button type="button" onClick={() => setF(true)} aria-label={`${labels[0]}: ${front}. Tap to turn.`} inert={f}
          style={{ background: c.bg, color: c.fg }} className="group absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[1.5rem] p-5 text-start [backface-visibility:hidden]">
          <Scape c={c} />
          <span className="relative font-mono text-[0.72rem] tracking-[0.16em] uppercase opacity-80">{labels[0]} {i + 1}</span>
          <span className="serif relative mb-auto mt-3 max-w-[22ch] text-[1.4rem] leading-snug">{quoted ? '' : '“'}{front}{quoted ? '' : '”'}</span>
          <span className="relative self-start rounded-full px-3 py-1 font-mono text-[0.72rem]" style={{ background: c.bg }}>tap to turn ↻</span>
        </button>
        <div onClick={turnBack} inert={!f}
          style={{ background: c.bg, color: c.fg }} className="absolute inset-0 flex cursor-pointer flex-col justify-between overflow-hidden rounded-[1.5rem] p-5 [backface-visibility:hidden] [transform:rotateY(180deg)]">
          <span className="absolute inset-0 opacity-45" aria-hidden="true"><Scape c={c} clear /></span>
          <span aria-hidden="true" className="absolute top-4 size-9 rounded-full ltr:right-5 rtl:left-5" style={{ background: c.sun, boxShadow: `0 0 0 9px color-mix(in oklab, ${c.sun} 20%, transparent)` }} />
          <span className="relative font-mono text-[0.72rem] tracking-[0.16em] uppercase opacity-80">{labels[1]}</span>
          <span className="relative text-[1rem] leading-relaxed">{back}</span>
          <span className="relative flex items-center justify-between gap-2">
            {ids ? <SourceTag ids={ids} tone="inherit" /> : <span />}
            {/* kept for keyboard and screen-reader users; a tap anywhere on the card does the same */}
            <button type="button" onClick={() => setF(false)} className="-my-2 inline-flex min-h-[40px] items-center font-mono text-[0.72rem] opacity-80 hover:opacity-100">tap to turn back ↺</button>
          </span>
        </div>
      </motion.div>
    </motion.div>
  )
}
