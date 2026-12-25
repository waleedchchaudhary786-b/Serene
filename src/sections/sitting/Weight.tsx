import { useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { BuddyFace } from '../../components/chat/Face'
import type { Expression } from '../../services/buddyMood'
import { buzz } from '../../native'

/* How heavy it feels, as a place you can touch. The face sits on a rope between two trees. Pull it down and the rope sags,
   the light goes and the rain comes in; let it up and the sky clears. The slider underneath does the same for anyone who
   would rather not drag. */
const WORD = ['Peaceful', 'Calm', 'Fairly calm', 'Okay', 'Okay-ish', 'Up and down', 'Heavy', 'Heavy', 'Really heavy', 'Very hard', 'Unbearable']
const face = (v: number): Expression => (v >= 8 ? 'sad' : v >= 6 ? 'caring' : v >= 4 ? 'thinking' : v >= 2 ? 'calm' : 'happy')
const pick = (v: number, list: string[]) => list[Math.min(list.length - 1, Math.floor((v / 10.01) * list.length))]
const W = 360, H = 262, ROPE = 96
const sag = (v: number) => 6 + v * 9.2 // how far the middle of the rope hangs below its ends

export function Weight({ v, set, label, was }: { v: number; set: (n: number) => void; label: string; was?: number }) {
  const box = useRef<HTMLDivElement>(null), reduce = useReducedMotion()
  const [held, setHeld] = useState(false), [moved, setMoved] = useState(false)
  const to = (n: number) => { if (n === v) return; set(n); setMoved(true); buzz(n === 0 || n === 10 ? 'snap' : 'tick') }
  const drag = (e: React.PointerEvent) => {
    const r = box.current!.getBoundingClientRect(), y = ((e.clientY - r.top) / r.height) * H
    to(Math.max(0, Math.min(10, Math.round((y - (ROPE - 24)) / 9.2))))
  }
  const spring = reduce ? { duration: 0 } : { type: 'spring' as const, stiffness: 170, damping: 11 }, slow = { duration: reduce ? 0 : 0.9 }
  const far = pick(v, ['#8fae9c', '#7d9c8b', '#5f7f7a', '#48626a', '#35495a']), near = pick(v, ['#4e7565', '#456b5c', '#3a5a55', '#2e464c', '#22333f'])
  return (
    <div className="wt">
      <div ref={box} className="wt-box" data-dim={v >= 5 || undefined}>
        <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
          <motion.rect width={W} height={H} initial={false} animate={{ fill: pick(v, ['#f6cfa2', '#efbf96', '#c79b88', '#7c8a9c', '#46566d']) }} transition={slow} />
          <motion.g initial={false} animate={{ y: v * 9, opacity: 1 - v * 0.075 }} transition={slow}><circle cx="262" cy="72" r="46" fill="#fff0c9" opacity=".35" /><circle cx="262" cy="72" r="27" fill="#f7b955" /></motion.g>
          {/* birds on a light day, rain on a heavy one */}
          <motion.path d="M52 56q8 -9 14 0q8 -9 14 0M92 38q6 -7 11 0q6 -7 11 0" fill="none" stroke="#5a3a2e" strokeWidth="3" strokeLinecap="round" initial={false} animate={{ opacity: v <= 3 ? 1 : 0, x: v <= 3 ? 0 : -50, y: v <= 3 ? 0 : -20 }} transition={slow} />
          <motion.g initial={false} animate={{ x: v >= 6 ? 0 : 190, opacity: v >= 6 ? 1 : 0 }} transition={{ duration: reduce ? 0 : 1.2 }}><path d="M204 78a16 16 0 0 1 6 -31a25 25 0 0 1 47 -5a20 20 0 0 1 31 19a13 13 0 0 1 -5 17Z" fill="#dfe0dc" /></motion.g>
          <motion.g initial={false} animate={{ x: v >= 8 ? 0 : -190, opacity: v >= 8 ? 1 : 0 }} transition={{ duration: reduce ? 0 : 1.2 }}><path d="M62 74a14 14 0 0 1 5 -27a22 22 0 0 1 41 -4a17 17 0 0 1 27 16a11 11 0 0 1 -4 15Z" fill="#c3c9cd" /></motion.g>
          <motion.path className="wt-rain" d="M214 92l-6 16M236 92l-6 16M258 92l-6 16M280 92l-6 16M225 118l-6 16M247 118l-6 16M269 118l-6 16M74 88l-6 16M96 88l-6 16M118 88l-6 16" stroke="#e6eef2" strokeWidth="3" strokeLinecap="round" initial={false} animate={{ opacity: v >= 7 ? 0.8 : 0 }} transition={slow} />
          <motion.path d="M0 176C60 146 128 158 190 172S310 160 360 146V262H0Z" initial={false} animate={{ fill: far }} transition={slow} />
          {/* the two trees that hold the rope */}
          {[36, 324].map((x) => <g key={x}><path d={`M${x} 226V96`} stroke="#5a3a2e" strokeWidth="6" strokeLinecap="round" /><motion.path d={`M${x} 40C${x + 21} 76 ${x + 22} 128 ${x} 150C${x - 22} 128 ${x - 21} 76 ${x} 40Z`} initial={false} animate={{ fill: pick(v, ['#2f5d50', '#2f5d50', '#2a5049', '#243f42', '#1b2f38']) }} transition={slow} /></g>)}
          <motion.path d="M0 214C70 192 140 212 210 206S310 196 360 204V262H0Z" initial={false} animate={{ fill: near }} transition={slow} />
          {was !== undefined && was !== v && <path d={`M36 ${ROPE}Q180 ${ROPE + sag(was) * 2} 324 ${ROPE}`} fill="none" stroke="#fff6e4" strokeWidth="2.500" strokeDasharray="2 9" strokeLinecap="round" opacity=".85" />}
          <motion.path fill="none" stroke="#fff6e4" strokeWidth="5" strokeLinecap="round" initial={false} animate={{ d: `M36 ${ROPE}Q180 ${ROPE + sag(v) * 2} 324 ${ROPE}` }} transition={spring} />
          <circle cx="36" cy={ROPE} r="6" fill="#f7c873" /><circle cx="324" cy={ROPE} r="6" fill="#f7c873" />
        </svg>
        <motion.div className="wt-face" data-held={held || undefined} initial={false} animate={{ top: `${((ROPE + sag(v)) / H) * 100}%` }} transition={spring} aria-hidden="true"
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); setHeld(true); buzz('latch') }} onPointerMove={(e) => held && drag(e)} onPointerUp={() => setHeld(false)} onPointerCancel={() => setHeld(false)} data-noswipe>
          <BuddyFace size={104} still exact force={face(v)} />
        </motion.div>
        <p className="wt-word"><span className="serif">{WORD[v]}</span><span className="wt-n">{`${v} out of 10`}</span></p>
      </div>
      <div className="wt-in">
        <input type="range" min={0} max={10} step={1} value={v} onChange={(e) => to(+e.target.value)} aria-label={label} className="st-range" style={{ '--v': v } as React.CSSProperties} data-noswipe />
        <p className="wt-ends"><span>light</span><span className="wt-hint" data-off={moved || undefined}>Pull the face up or down</span><span>very heavy</span></p>
      </div>
    </div>
  )
}
