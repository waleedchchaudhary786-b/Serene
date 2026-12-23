import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import { LIQUID } from '../../utils/motion'
import { TOOLS, type ToolKey } from '../../data/tools'

/* Each tool's own small drawing. The one you are using moves the way the tool does: rings widen, a hand lets go, sound rises. */
const ICON: Record<string, ReactNode> = {
  breathe: <><circle className="ti-ring" cx="16" cy="16" r="5" /><circle className="ti-ring ti-2" cx="16" cy="16" r="9" /><circle className="ti-ring ti-3" cx="16" cy="16" r="13" /></>,
  ground: <><path d="M4 26h24" /><path className="ti-grow" d="M16 26V12" /><path className="ti-grow" d="M16 17c-1-6-6-7-9-6 0 5 4 8 9 6ZM16 14c0-6 5-8 9-7 1 5-4 9-9 7Z" /></>,
  thought: <><path d="M6 6h20a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H15l-6 5v-5H6a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3Z" /><path className="ti-draw" pathLength="1" d="m10.5 14 4 4 7-8" /></>,
  worry: <><path d="M10 4h12M11 4v4c-4 2-5 5-5 8v8a4 4 0 0 0 4 4h12a4 4 0 0 0 4-4v-8c0-3-1-6-5-8V4" /><path className="ti-drop" d="M12 23h4M17 20h4" /></>,
  unclench: <><circle cx="16" cy="6.5" r="3.5" /><path className="ti-drop" d="M6 17c1-4 4-6 10-6s9 2 10 6" /><path d="M11 14v14M21 14v14" /></>,
  sound: <><path className="ti-bar" d="M5 13v6" /><path className="ti-bar ti-2" d="M10.5 9v14" /><path className="ti-bar ti-3" d="M16 5v22" /><path className="ti-bar ti-2" d="M21.5 9v14" /><path className="ti-bar" d="M27 13v6" /></>,
}

/** All six tools, seen at once: three across on a phone, six on a computer. Nothing hides off the side of the screen. */
export function ToolTiles({ value, onPick }: { value: ToolKey; onPick: (t: ToolKey) => void }) {
  return (
    <div role="tablist" aria-label="Tools" className="grid grid-cols-3 gap-2 lg:grid-cols-6 lg:gap-3">
      {TOOLS.map((t, i) => {
        const on = t.key === value
        return (
          <motion.button key={t.key} type="button" role="tab" aria-selected={on} onClick={() => onPick(t.key)} whileTap={{ scale: 0.95 }}
            initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 + i * 0.05, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className={`tool-tile relative flex min-h-[6.6rem] flex-col items-start justify-between rounded-[1.4rem] border p-3 text-left transition-colors duration-500 sm:p-4 lg:min-h-[9.5rem] ${on ? 'is-on border-transparent text-on-accent' : 'border-line bg-surface hover:border-accent'}`}>
            {on && <motion.span layoutId="tool-tile" className="absolute inset-0 rounded-[1.4rem] bg-accent" transition={LIQUID} />}
            <svg viewBox="0 0 32 32" className="relative size-7 lg:size-9" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICON[t.key]}</svg>
            <span className="relative">
              <span className="block text-[0.95rem] font-semibold leading-tight lg:text-[1.05rem]">{t.t}</span>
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
