import { useState } from 'react'
import { motion } from 'motion/react'
import { EXHALE } from '../utils/motion'

/** Myth on the front, fact on the back. Tap to turn. */
export function FlipCards({ items }: { items: [string, string][] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {items.map(([myth, fact], i) => <Card key={myth} myth={myth} fact={fact} i={i} />)}
    </div>
  )
}

function Card({ myth, fact, i }: { myth: string; fact: string; i: number }) {
  const [f, setF] = useState(false)
  return (
    <button onClick={() => setF((x) => !x)} aria-pressed={f} aria-label={f ? `Fact: ${fact}` : `Myth: ${myth}. Tap to see the fact.`}
      className="relative h-56 w-full text-left [perspective:1200px]">
      <motion.span className="absolute inset-0 block [transform-style:preserve-3d]" animate={{ rotateY: f ? 180 : 0 }} transition={{ duration: 0.9, ease: EXHALE }}>
        <span className="absolute inset-0 flex flex-col justify-between rounded-[1.5rem] border border-line bg-surface p-5 [backface-visibility:hidden]">
          <span className="label">myth {i + 1}</span>
          <span className="serif text-[1.45rem] leading-snug">“{myth}”</span>
          <span className="label text-accent">tap to turn ↻</span>
        </span>
        <span className="absolute inset-0 flex flex-col justify-between rounded-[1.5rem] bg-accent p-5 text-on-accent [backface-visibility:hidden] [transform:rotateY(180deg)]">
          <span className="font-mono text-[0.72rem] tracking-[0.16em] uppercase opacity-80">fact</span>
          <span className="text-[1.05rem] leading-relaxed">{fact}</span>
          <span className="font-mono text-[0.72rem] opacity-70">tap to turn back</span>
        </span>
      </motion.span>
    </button>
  )
}
