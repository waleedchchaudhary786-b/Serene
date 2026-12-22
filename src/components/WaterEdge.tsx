import { useRef } from 'react'
import { useRest } from '../utils/loop'

// one wave, drawn twice side by side, starting and ending at the same height so the join never shows
const FRONT = 'M0 60 V30 C 200 4 420 6 640 28 S 1060 56 1240 44 S 1400 34 1440 30 S 1880 6 2080 28 S 2500 56 2680 44 S 2840 34 2880 30 V60 Z'
const BACK = 'M0 60 V24 C 240 50 480 48 720 26 S 1200 2 1440 24 S 1920 48 2160 26 S 2640 2 2880 24 V60 Z'

/** A living water line between two colours. `top` hangs it from the upper edge. It rests while off screen. */
export function WaterEdge({ color = 'var(--bg)', top = false, className = 'h-10 sm:h-14' }: { color?: string; top?: boolean; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useRest(ref)
  return (
    <div ref={ref} aria-hidden="true" dir="ltr" className={`water ${top ? 'water-top' : ''} ${className}`}>
      {[BACK, FRONT].map((d) => <svg key={d} viewBox="0 0 2880 60" preserveAspectRatio="none"><path d={d} fill={color} /></svg>)}
    </div>
  )
}
