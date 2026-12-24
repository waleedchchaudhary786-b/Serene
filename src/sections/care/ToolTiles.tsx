import { useRef } from 'react'
import { motion } from 'motion/react'
import { useRest } from '../../utils/loop'
import { LIQUID } from '../../utils/motion'
import { TOOLS, type ToolKey } from '../../data/tools'
import { TOOL_SCENES } from './toolScenes'

/** All six tools, seen at once: three across on a phone, six on a computer. Nothing hides off the side of the screen. */
export function ToolTiles({ value, onPick }: { value: ToolKey; onPick: (t: ToolKey) => void }) {
  const box = useRef<HTMLDivElement>(null)
  useRest(box) // the little scenes rest while the tiles are off screen
  return (
    <div ref={box} role="tablist" aria-label="Tools" className="grid grid-cols-3 gap-2 lg:grid-cols-6 lg:gap-3">
      {TOOLS.map((t, i) => {
        const on = t.key === value
        return (
          <motion.button key={t.key} type="button" role="tab" aria-selected={on} onClick={() => onPick(t.key)} whileTap={{ scale: 0.95 }}
            initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 + i * 0.05, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className={`tool-tile relative flex min-h-[6.6rem] flex-col items-start rounded-[1.4rem] border p-3 text-start transition-colors duration-500 sm:p-4 lg:min-h-[9.5rem] ${on ? 'is-on border-transparent text-on-accent' : 'border-line bg-surface hover:border-accent'}`}>
            {on && <motion.span layoutId="tool-tile" className="absolute inset-0 rounded-[1.4rem] bg-accent" transition={LIQUID} />}
            <span className="tt-view" aria-hidden="true">
              <span className="tt-rim" />
              <span className="tt-scene"><svg viewBox="0 0 210 120" preserveAspectRatio="xMidYMid slice" dangerouslySetInnerHTML={TOOL_SCENES[t.key]} /></span>
            </span>
            <span className="tt-words relative">
              <span className="tt-name serif block">{t.t}</span>
              <span className={`mt-1 hidden text-[0.88rem] leading-snug lg:block ${on ? 'opacity-85' : 'text-muted'}`}>{t.when}</span>
              <span className={`mt-1 block font-mono text-[0.68rem] lg:mt-2 ${on ? 'opacity-80' : 'text-muted'}`}>{t.mins}</span>
            </span>
          </motion.button>
        )
      })}
      {/* on a phone the line about the chosen tool sits under the tiles, so the tiles can stay small */}
      <p className="col-span-3 px-1 pt-1 text-[0.95rem] text-muted lg:hidden" aria-live="polite"><span className="text-ink">Good for:</span> <span key={value}>{TOOLS.find((t) => t.key === value)?.when}</span></p>
    </div>
  )
}

/** Small choices inside one tool. */
export function Ways({ id, ways, value, onPick }: { id: string; ways: [ToolKey, string][]; value: ToolKey; onPick: (t: ToolKey) => void }) {
  return (
    <div role="group" aria-label="Ways to use this tool" className="mb-7 flex flex-wrap gap-2">
      {ways.map(([k, t]) => (
        <button key={k} type="button" aria-pressed={value === k} onClick={() => onPick(k)} className={`tap relative rounded-full border px-4 text-[0.95rem] transition-colors duration-500 ${value === k ? 'border-transparent text-on-accent' : 'border-line bg-surface/70 hover:border-accent'}`}>
          {value === k && <motion.span layoutId={`way-${id}`} className="absolute inset-0 rounded-full bg-accent" transition={LIQUID} />}
          <span className="relative">{t}</span>
        </button>
      ))}
    </div>
  )
}
