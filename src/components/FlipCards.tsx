import { useState } from 'react'
import { motion } from 'motion/react'
import { EXHALE } from '../utils/motion'
import { SourceTag } from './SourceTag'

type Item = [string, string, string[]?]

/** Front and back cards. Tap anywhere on a card to turn it, and anywhere again to turn it back. Defaults to myth / fact. */
export function FlipCards({ items, labels = ['myth', 'fact'] }: { items: Item[]; labels?: [string, string] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {items.map((it, i) => <Card key={it[0]} it={it} i={i} labels={labels} />)}
    </div>
  )
}

function Card({ it: [front, back, ids], i, labels }: { it: Item; i: number; labels: [string, string] }) {
  const [f, setF] = useState(false)
  // Source links on the back open the source; a tap anywhere else turns the card back over.
  const turnBack = (e: React.MouseEvent) => { if (!(e.target as Element).closest('a')) setF(false) }
  return (
    <motion.div initial={{ opacity: 0, y: 20, rotate: i % 2 ? 1.5 : -1.5 }} whileInView={{ opacity: 1, y: 0, rotate: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08, duration: 0.8, ease: EXHALE }}
      className="tilt relative h-60 cursor-pointer rounded-[1.5rem] [perspective:1200px]" data-cursor={f ? 'back' : 'turn'}>
      <motion.div className="absolute inset-0 [transform-style:preserve-3d]" animate={{ rotateY: f ? 180 : 0 }} transition={{ duration: 0.9, ease: EXHALE }}>
        <button type="button" onClick={() => setF(true)} aria-label={`${labels[0]}: ${front}. Tap to turn.`} aria-hidden={f} tabIndex={f ? -1 : 0}
          className="absolute inset-0 flex flex-col justify-between rounded-[1.5rem] border border-line bg-surface p-5 text-left transition-colors duration-500 [backface-visibility:hidden] hover:border-accent">
          <span className="label">{labels[0]} {i + 1}</span>
          <span className="serif text-[1.4rem] leading-snug">“{front}”</span>
          <span className="label text-accent">tap to turn ↻</span>
        </button>
        <div onClick={turnBack} aria-hidden={!f}
          className="absolute inset-0 flex cursor-pointer flex-col justify-between rounded-[1.5rem] bg-accent p-5 text-on-accent [backface-visibility:hidden] [transform:rotateY(180deg)]">
          <span className="font-mono text-[0.72rem] tracking-[0.16em] uppercase opacity-80">{labels[1]}</span>
          <span className="text-[1rem] leading-relaxed">{back}</span>
          <span className="flex items-center justify-between gap-2">
            {ids ? <SourceTag ids={ids} tone="inherit" /> : <span />}
            {/* kept for keyboard and screen-reader users; a tap anywhere on the card does the same */}
            <button type="button" onClick={() => setF(false)} tabIndex={f ? 0 : -1} className="-my-2 inline-flex min-h-[40px] items-center font-mono text-[0.72rem] opacity-80 hover:opacity-100">tap to turn back ↺</button>
          </span>
        </div>
      </motion.div>
    </motion.div>
  )
}
