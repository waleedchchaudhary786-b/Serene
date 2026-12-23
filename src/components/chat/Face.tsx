import { memo, useEffect, useId, useRef, useState, type RefObject } from 'react'
import { AnimatePresence, cubicBezier, useReducedMotion, useSpring, useTransform, type MotionValue } from 'motion/react'
import { motion, watch } from '../../utils/loop'
import { HANDS, CRATERS, DUST, FAR, GRAIN, INK, LIGHT, SUN_RAY, SUN_GOLD, MARIA, MOONLIGHT, STARS, sparkle, useFaceState, type FaceProps, type Look } from './faceModel'

/* The companion's face: Kiran, Serene's own sun rising over still water, who becomes Mahtab, the moon, in dark mode.
   - By day it is always golden, with straight beams of light standing a little apart from the disc, and it greets each room with its own face.
   - At night (dark mode) it becomes a pale moon with craters, and its rays turn into twinkling stars.
   - Its disc deepens with how heavy things feel (gold when light, amber in the middle, deep orange when heavy).
   - It has eleven faces: happy, calm, sad, thinking, curious, sleepy (late at night), caring, joy (when you finish a tool),
     surprised (when a reply arrives), a wink (when you hover) and listening (while you type).
   - The eyes have lids that lower, slant and blink, and they follow your pointer. Small signs float beside the bigger
     faces: z's when sleepy, a heart when caring, sparkles for joy, dots while thinking, sound arcs while listening.
   - It is built in layers that slide past each other as it looks around: a far crown of light, the ball, the face on
     the front of it, a shine that slips the other way, and two mitten hands in front of everything. */

const SPRING = { type: 'spring', stiffness: 230, damping: 20 } as const

/** Sixteen soft petals in one path, so the far crown costs a single shape. */
const BACK_CROWN = Array.from({ length: 16 }, (_, i) => {
  const at = (deg: number, q: number) => { const a = (deg * Math.PI) / 180; return `${(Math.cos(a) * q).toFixed(1)} ${(Math.sin(a) * q).toFixed(1)}` }, d = i * 22.5
  return `M${at(d - 8, 39)} Q${at(d - 5, 50)} ${at(d, 51.5)} Q${at(d + 5, 50)} ${at(d + 8, 39)} Z`
}).join('')

type FaceState = ReturnType<typeof useFaceState>
type Drawn = { size: number; breath: FaceProps['breath']; state: FaceState }
/** Two states that draw the same picture. The mood store changes often; most faces on a page do not change with it. */
const samePicture = (a: Drawn, b: Drawn) => a.size === b.size && a.breath?.phase === b.breath?.phase && a.breath?.s === b.breath?.s
  && (['night', 'arriving', 'expr', 'full', 'reach', 'disc', 'mid', 'rim', 'glow'] as const).every((k) => a.state[k] === b.state[k])
  && (!b.state.arriving || a.state.mood.arrived === b.state.mood.arrived)

export function BuddyFace(props: FaceProps) {
  const state = useFaceState(props)
  return <DrawnFace size={props.size ?? 56} breath={props.breath} state={state} />
}

/** Runs `start` while the element is on (or near) the screen and its clean-up when it leaves, without re-rendering anything. */
function useWhileSeen(ref: RefObject<Element | null>, off: boolean, start: () => () => void) {
  const go = useRef(start)
  useEffect(() => {
    const el = ref.current; if (off || !el) return
    let stop: (() => void) | undefined
    const un = watch(el, (on) => { if (on === !!stop) return; if (on) stop = go.current(); else { stop?.(); stop = undefined } })
    return () => { un(); stop?.() }
  }, [ref, off])
}

/** A faint swirl of plasma whose line slowly grows and shrinks. It moves about three pixels a second, so it is redrawn
    twenty times a second: every step is a fraction of a pixel, and the rest of the page keeps the frames in between. */
const easeInOut = cubicBezier(0.42, 0, 0.58, 1)
function Swirl({ d, o, w, from, to, s, still }: { d: string; o: number; w: number; from: number; to: number; s: number; still: boolean }) {
  const ref = useRef<SVGPathElement>(null)
  useWhileSeen(ref, still, () => {
    const t0 = performance.now()
    const id = setInterval(() => {
      if (document.hidden) return
      const p = ((performance.now() - t0) / 1000 / s) % 1, k = p < 0.5 ? easeInOut(p * 2) : 1 - easeInOut(p * 2 - 1)
      ref.current?.setAttribute('stroke-dasharray', `${(from + (to - from) * k).toFixed(4)} 1`)
    }, 50)
    return () => clearInterval(id)
  })
  return <path ref={ref} d={d} pathLength={1} strokeDasharray={still ? undefined : `${from} 1`} fill="none" stroke="#fff1da" strokeOpacity={o} strokeWidth={w} strokeLinecap="round" />
}

/** Two mitten hands, in front of everything else. A springy arrival, a slow bob at rest, a wave when it winks or cheers. */
function Hands({ id, expr, night, still, x, y, breath, full, bob }: { id: string; expr: FaceState['expr']; night: boolean; still: boolean; x: MotionValue<number>; y: MotionValue<number>; breath: FaceState['bt']; full: boolean | null; bob: boolean }) {
  const at = HANDS[expr], line = night ? '#5a6784' : '#b4581c'
  const waves = expr === 'joy' || expr === 'wink'
  // breathing with someone, the hands lift on the way in and sink on the way out, so the rhythm can be followed from them alone
  const lift = full === null ? 0 : full ? -5 : 4
  return (
    <motion.g style={{ x, y }} pointerEvents="none">
      <motion.g animate={breath ? { y: lift } : still || waves || !bob ? { y: 0 } : { y: [0, 1.8, 0] }} transition={breath ?? { duration: 4.6, repeat: still || waves || !bob ? 0 : Infinity, ease: 'easeInOut' }}>
        {at.map(([hx, hy, turn], k) => {
          const s = k ? 1 : -1, wave = !still && (expr === 'joy' || (expr === 'wink' && k === 1))
          return (
            <motion.g key={k} initial={false} animate={{ x: hx, y: hy, rotate: turn }} transition={breath ?? { type: 'spring', stiffness: 170, damping: 15, delay: k * 0.05 }}>
              <motion.g animate={wave ? { rotate: [0, s * 20, s * -8, s * 18, 0] } : { rotate: 0 }} transition={wave ? { duration: 1.1, repeat: Infinity, repeatDelay: expr === 'wink' ? 0.5 : 0, ease: 'easeInOut' } : { duration: 0.3 }}>
                <ellipse cx=".6" cy="1.8" rx="7.6" ry="8" fill={night ? '#0c1424' : '#7a3210'} fillOpacity=".2" />
                {/* the thumb, tucked to the inside, and the mitten */}
                <ellipse cx={s * -5.6} cy="-1.2" rx="2.9" ry="4.1" transform={`rotate(${s * 34} ${s * -5.6} -1.2)`} fill={`url(#${id}ha)`} stroke={line} strokeOpacity=".5" strokeWidth=".9" />
                <path d="M-6.6 1.2 C-7 -5 -3.6 -7.8 0 -7.8 C3.6 -7.8 7 -5 6.6 1.2 C6.4 5.8 3.6 7.6 0 7.6 C-3.6 7.6 -6.4 5.8 -6.6 1.2 Z" fill={`url(#${id}ha)`} stroke={line} strokeOpacity=".5" strokeWidth=".9" />
                <path d="M-1.9 6.4 v-3.6 M2 6.4 v-3.6" stroke={line} strokeOpacity=".45" strokeWidth="1" strokeLinecap="round" /><ellipse cx="-2.2" cy="-4" rx="2.3" ry="1.4" fill="#fff" fillOpacity=".6" transform="rotate(-28 -2.2 -4)" />
              </motion.g>
            </motion.g>
          )
        })}
        {/* on heavy days, something warm to hold on to */}
        {expr === 'caring' && <motion.path d="M0 40 C-11 32 -8 23 0 28.5 C8 23 11 32 0 40 Z" fill="#e2674f" stroke="#fff" strokeOpacity=".5" strokeWidth=".8" initial={{ scale: 0 }} animate={still ? { scale: 1 } : { scale: [1, 1.12, 1, 1.08, 1] }} transition={still ? { duration: 0 } : { duration: 1.7, repeat: Infinity, times: [0, 0.14, 0.3, 0.42, 0.62] }} />}
      </motion.g>
    </motion.g>
  )
}

const DrawnFace = memo(function DrawnFace({ size, breath, state }: Drawn) {
  const id = useId().replace(/:/g, '')
  const { mood, night, arriving, expr, L, full, bt, reach, disc, mid, rim, glow } = state
  const reduce = useReducedMotion()
  const ref = useRef<SVGSVGElement>(null)
  // off screen, the loops inside pause by themselves (utils/loop) and the timers below stop. Neither re-renders the face:
  // it used to be rebuilt every time it scrolled in or out, and a row of seven faces made the scroll catch
  const calm = !!reduce
  const detail = size >= 48
  // the finest grain (granulation, crater pits, far stars) only where it can be seen; it is hundreds of nodes otherwise
  const rich = size >= 100
  // pointer following
  const ex = useSpring(0, { stiffness: 170, damping: 17 }), ey = useSpring(0, { stiffness: 170, damping: 17 })
  const lean = useTransform(ex, (v) => v * 1.5)
  // the whole face turns a little towards your pointer, in depth, like a ball rolling to look at you
  const turnY = useTransform(ex, (v) => v * 3.2), turnX = useTransform(ey, (v) => -v * 3.2)
  const faceX = useTransform(ex, (v) => v * 0.95), faceY = useTransform(ey, (v) => v * 0.8)
  // nearer things move more and farther things move against them, which is what makes a flat picture read as a round one
  const backX = useTransform(ex, (v) => v * -0.7), backY = useTransform(ey, (v) => v * -0.7)
  const shineX = useTransform(ex, (v) => v * -1.1), shineY = useTransform(ey, (v) => v * -0.9)
  const handX = useTransform(ex, (v) => v * 1.25), handY = useTransform(ey, (v) => v * 0.8)
  const noseX = useTransform(ex, (v) => v * 0.55), noseY = useTransform(ey, (v) => v * 0.5)
  const [blink, setBlink] = useState(false)
  useWhileSeen(ref, calm, () => {
    let raf = 0, px = innerWidth / 2, py = innerHeight / 2
    const look = () => {
      raf = 0
      const r = ref.current?.getBoundingClientRect(); if (!r || !r.width) return
      const dx = px - (r.left + r.width / 2), dy = py - (r.top + r.height / 2), d = Math.hypot(dx, dy) || 1
      const reach = Math.min(1, d / 240) * 5
      ex.set((dx / d) * reach); ey.set((dy / d) * reach)
    }
    // eyes follow a mouse as it moves; on touch they glance at taps only, so a swipe never makes every face re-measure itself each frame
    const mv = (e: PointerEvent) => { if (e.type === 'pointermove' && e.pointerType !== 'mouse') return; px = e.clientX; py = e.clientY; if (!raf) raf = requestAnimationFrame(look) }
    addEventListener('pointermove', mv, { passive: true }); addEventListener('pointerdown', mv, { passive: true })
    const wander = setInterval(() => { if (document.documentElement.classList.contains('touch')) { px = Math.random() * innerWidth; py = Math.random() * innerHeight * 0.8; look() } }, 3600)
    return () => { removeEventListener('pointermove', mv); removeEventListener('pointerdown', mv); clearInterval(wander); if (raf) cancelAnimationFrame(raf) }
  })
  useWhileSeen(ref, calm, () => {
    let t: ReturnType<typeof setTimeout>, u: ReturnType<typeof setTimeout>
    const next = () => { t = setTimeout(() => { setBlink(true); u = setTimeout(() => setBlink(false), 130); next() }, 2400 + Math.random() * 4000) }
    next(); return () => { clearTimeout(t); clearTimeout(u); setBlink(false) }
  })

  const shown = (m: Look['mouth']) => (L.mouth === m ? 1 : 0)
  return (
    <motion.svg ref={ref} viewBox={detail ? '-62 -62 124 124' : '-47 -47 94 94'} width={size} height={size} aria-hidden="true"
      className="block shrink-0 overflow-visible" style={{ rotate: lean, rotateY: turnY, rotateX: turnX, transformPerspective: 420 }} data-expr={expr}>
      <defs>
        <radialGradient id={`${id}d`} cx="38%" cy="30%" r="78%">
          <motion.stop offset="0" initial={false} animate={{ stopColor: night ? MOONLIGHT : LIGHT }} transition={{ duration: 0.9 }} />
          <motion.stop offset="0.42" initial={false} animate={{ stopColor: mid }} transition={{ duration: 0.9 }} />
          <motion.stop offset="0.86" initial={false} animate={{ stopColor: disc }} transition={{ duration: 0.9 }} />
          <motion.stop offset="1" initial={false} animate={{ stopColor: rim }} transition={{ duration: 0.9 }} />
        </radialGradient>
        {/* the halo: the sun's corona by day, moonglow at night */}
        <radialGradient id={`${id}h`}>
          <motion.stop offset="0.55" initial={false} animate={{ stopColor: glow }} stopOpacity={night ? 0.45 : 0.36} transition={{ duration: 0.9 }} />
          <motion.stop offset="1" initial={false} animate={{ stopColor: glow }} stopOpacity="0" transition={{ duration: 0.9 }} />
        </radialGradient>
        {/* a star's soft glow, the shadow that makes the moon round, a shooting star's tail */}
        <radialGradient id={`${id}s`}><stop offset="0" stopColor="#ffffff" stopOpacity=".95" /><stop offset=".35" stopColor="#dfe9ff" stopOpacity=".45" /><stop offset="1" stopColor="#dfe9ff" stopOpacity="0" /></radialGradient>
        <linearGradient id={`${id}t`} x1="0" x2="1" y1="0.2" y2="0.8"><stop offset=".5" stopColor="#2c3548" stopOpacity="0" /><stop offset="1" stopColor="#2c3548" stopOpacity=".42" /></linearGradient>
        <linearGradient id={`${id}m`} gradientUnits="userSpaceOnUse" x1="-22" y1="-8" x2="0" y2="0"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#fff" stopOpacity=".95" /></linearGradient>
        <clipPath id={`${id}c`}><circle r="40" /></clipPath>
        {/* the sun's own textures: a streamer of corona, a hot glowing core, a warm glow for floating motes */}
        <linearGradient id={`${id}ry`} gradientUnits="userSpaceOnUse" x1="0" y1="-44" x2="0" y2="-57">
          <stop offset="0" stopColor={SUN_RAY} />
          <stop offset="1" stopColor={SUN_GOLD} stopOpacity=".8" />
        </linearGradient>
        <radialGradient id={`${id}hc`} cx="42%" cy="40%" r="55%"><stop offset="0" stopColor="#fff6e2" stopOpacity=".75" /><stop offset=".6" stopColor="#ffe2b8" stopOpacity=".18" /><stop offset="1" stopColor="#ffe2b8" stopOpacity="0" /></radialGradient>
        <radialGradient id={`${id}w`}><stop offset="0" stopColor="#fff4dc" stopOpacity=".95" /><stop offset=".35" stopColor="#ffd9a8" stopOpacity=".45" /><stop offset="1" stopColor="#ffd9a8" stopOpacity="0" /></radialGradient>
        <radialGradient id={`${id}u`}><stop offset="0" stopColor="#5a2a12" stopOpacity=".55" /><stop offset=".45" stopColor="#5a2a12" stopOpacity=".38" /><stop offset=".55" stopColor="#7a3a18" stopOpacity=".16" /><stop offset="1" stopColor="#7a3a18" stopOpacity="0" /></radialGradient>
        <radialGradient id={`${id}cl`}><stop offset="0" stopColor="#c9d3e6" stopOpacity=".5" /><stop offset="1" stopColor="#c9d3e6" stopOpacity="0" /></radialGradient>
        {/* sculpting: shade that turns the disc into a ball, a glossy highlight, glassy eyes, soft blush, and a lift off the page */}
        <radialGradient id={`${id}v`} cx="36%" cy="30%" r="80%">
          <stop offset="0" stopColor="#ffffff" stopOpacity=".18" /><stop offset=".45" stopColor="#ffffff" stopOpacity="0" />
          <stop offset=".8" stopColor={night ? '#1b2233' : '#3a1d0c'} stopOpacity=".16" /><stop offset="1" stopColor={night ? '#1b2233' : '#3a1d0c'} stopOpacity=".38" />
        </radialGradient>
        <radialGradient id={`${id}g`}><stop offset="0" stopColor="#ffffff" stopOpacity=".95" /><stop offset=".5" stopColor="#ffffff" stopOpacity=".35" /><stop offset="1" stopColor="#ffffff" stopOpacity="0" /></radialGradient>
        <radialGradient id={`${id}e`} cx="35%" cy="28%" r="75%"><stop offset="0" stopColor="#56625c" /><stop offset=".55" stopColor={INK} /><stop offset="1" stopColor="#0b0f0d" /></radialGradient>
        <radialGradient id={`${id}ir`} cx=".5" cy=".85" r=".75"><stop offset="0" stopColor={night ? '#7f9fd6' : '#c9762f'} /><stop offset=".55" stopColor={night ? '#3f5a92' : '#7a3b17'} stopOpacity=".75" /><stop offset="1" stopColor={INK} stopOpacity="0" /></radialGradient>
        {detail && <radialGradient id={`${id}ha`} cx=".36" cy=".28" r=".85"><stop offset="0" stopColor={night ? '#ffffff' : '#ffefb4'} /><stop offset=".5" stopColor={mid} /><stop offset="1" stopColor={rim} /></radialGradient>}
        <radialGradient id={`${id}k`}><stop offset="0" stopColor={night ? '#d99aae' : '#e8806a'} /><stop offset=".6" stopColor={night ? '#d99aae' : '#e8806a'} stopOpacity=".55" /><stop offset="1" stopColor={night ? '#d99aae' : '#e8806a'} stopOpacity="0" /></radialGradient>
        <radialGradient id={`${id}f`}><stop offset=".72" stopColor={night ? '#000000' : '#5a2e12'} stopOpacity={night ? 0.4 : 0.2} /><stop offset="1" stopColor={night ? '#000000' : '#5a2e12'} stopOpacity="0" /></radialGradient>
        {[-1, 1].map((s) => (
          <clipPath key={s} id={`${id}l${s}`}>
            {/* the eyelid: everything below this edge shows, so lowering it closes the eye */}
            <motion.rect x="-9" width="18" height="24" initial={false}
              animate={{ y: blink ? 7 : L.lid, rotate: L.slant * s }} transition={blink ? { duration: 0.06 } : SPRING} />
          </clipPath>
        ))}
      </defs>

      <motion.g initial={false} animate={{ rotate: L.tilt }} transition={SPRING}>
        {/* the room's ring and its travelling light (moonlight at night) */}
        {detail && (
          <>
            <motion.circle r="57" fill="none" strokeWidth="1.2" strokeDasharray="1 5" strokeLinecap="round" initial={false} animate={{ stroke: night ? '#c8d6f2' : SUN_RAY, opacity: night ? 0.3 : 0.45 }} transition={{ duration: 0.9 }} />
            {!calm && (
              <motion.g animate={{ rotate: -360 }} transition={{ duration: expr === 'thinking' ? 4 : 20, repeat: Infinity, ease: 'linear' }}>
                <circle r="57" fill="none" stroke="none" />
                <motion.circle cx="0" cy="-57" r={night ? 7.5 : 6.5} initial={false} animate={{ fill: night ? '#dfe9ff' : SUN_GOLD, opacity: night ? 0.35 : 0.3 }} />
                <motion.circle cx="0" cy="-57" r={night ? 2.4 : 3} initial={false} animate={{ fill: night ? '#ffffff' : SUN_RAY }} />
              </motion.g>
            )}
          </>
        )}
        {/* arriving in a new room: a ripple in its colour */}
        <AnimatePresence>
          {arriving && !calm && (
            <motion.circle key={mood.arrived} r="40" fill="none" strokeWidth="2.5" stroke={night ? '#cfe0ff' : SUN_RAY}
              initial={{ scale: 1, opacity: 0.8 }} animate={{ scale: 1.5, opacity: 0 }} exit={{ opacity: 0 }} transition={{ duration: 1.2, ease: 'easeOut' }} />
          )}
        </AnimatePresence>

        {/* a soft halo, breathing */}
        {bt ? (
          <motion.circle r="60" fill={`url(#${id}h)`} pointerEvents="none" initial={false} animate={{ scale: full ? 1.3 : 0.85, opacity: full ? 1 : 0.6 }} transition={bt} />
        ) : (
          <motion.circle r="60" fill={`url(#${id}h)`} pointerEvents="none" animate={calm || !detail ? {} : { scale: [1, 1.07, 1] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }} />
        )}

        {/* by day: soft rounded rays, long and short, that glow from the sun's colour out to warm light.
            The whole crown turns slowly and breathes as one, so it costs a single transform instead of one loop per ray. */}
        <motion.g initial={false} animate={{ scale: night ? 0.7 : bt ? (full ? 1.12 : 0.88) : 1, opacity: night ? 0 : expr === 'sad' ? 0.4 : 1 }} transition={{ ...(bt ?? SPRING), opacity: { duration: 0.7 } }} pointerEvents="none">
          {/* a second, softer crown further back, filling the gaps between the beams */}
          {detail && <motion.g style={{ x: backX, y: backY }}><path d={BACK_CROWN} transform="rotate(11.25)" fill={SUN_GOLD} fillOpacity=".55" /></motion.g>}
          <motion.g animate={calm || !detail ? {} : { rotate: 360 }} transition={{ duration: arriving ? 10 : 80, repeat: Infinity, ease: 'linear' }}>
            {/* sixteen straight beams, long and short in turn, standing a little off the disc the way a child draws the sun.
                They only grow longer or shorter with the mood; the breath is carried by the whole crown scaling with the sun. */}
            <g>
              {Array.from({ length: 16 }, (_, i) => {
                const long = i % 2 === 0, w = (long ? 3.3 : 2.5) * (detail ? 1 : 1.35)
                const base = 45, tip = base + (long ? (detail ? 11 : 8) : (detail ? 6.5 : 5)) * Math.max(0.4, L.rays)
                return (
                  <motion.path key={i} transform={`rotate(${i * 22.5})`} fill={`url(#${id}ry)`} stroke={`url(#${id}ry)`} strokeWidth="1.4" strokeLinejoin="round"
                    initial={false} transition={SPRING}
                    animate={{ d: `M${-w} ${-base} L0 ${-tip} L${w} ${-base} Q0 ${-base + 1.2} ${-w} ${-base} Z` }} />
                )
              })}
            </g>
          </motion.g>
        </motion.g>

        {/* at night the rays give way to white stars that glow and twinkle, with specks of stardust */}
        <motion.g initial={false} animate={{ opacity: night ? 1 : 0, scale: night ? L.rays * reach : 0.6 }} transition={{ ...(bt ?? SPRING), opacity: { duration: 0.7 } }} pointerEvents="none">
          {night && STARS.map(([deg, r, k], i) => {
            const a = (deg * Math.PI) / 180, z = (detail ? 5.4 : 7.5) * k
            return (
              <g key={i} transform={`translate(${Math.cos(a) * r} ${Math.sin(a) * r})`}>
                <motion.g animate={calm || !night ? {} : { opacity: [0.45, 1, 0.45], scale: [0.75, 1.15, 0.75] }}
                  transition={{ duration: 2.2 + (i % 4) * 0.7, repeat: Infinity, ease: 'easeInOut', delay: i * 0.31 }}>
                  <circle r={z * 1.8} fill={`url(#${id}s)`} />
                  <path d={sparkle(z)} fill="#ffffff" />
                </motion.g>
              </g>
            )
          })}
          {rich && night && FAR.map(([x, y], i) => <circle key={`far${i}`} cx={x} cy={y} r=".55" fill="#dfe8ff" opacity={0.35 + (i % 3) * 0.15} />)}
          {detail && night && DUST.map(([x, y], i) => (
            <motion.circle key={`d${i}`} cx={x} cy={y} r=".9" fill="#eef3ff" animate={calm || !night ? {} : { opacity: [0.2, 0.9, 0.2] }} transition={{ duration: 3 + (i % 3), repeat: Infinity, delay: i * 0.5 }} />
          ))}
        </motion.g>

        {/* a thin night cloud drifts slowly past behind the moon */}
        {detail && night && !calm && (
          <motion.g initial={{ x: -90, opacity: 0 }} animate={{ x: [-90, 90], opacity: [0, 0.9, 0.9, 0] }} transition={{ duration: 38, repeat: Infinity, ease: 'linear', times: [0, 0.15, 0.85, 1] }} pointerEvents="none">
            <ellipse cx="0" cy="34" rx="22" ry="5" fill={`url(#${id}cl)`} /><ellipse cx="9" cy="30" rx="12" ry="4.5" fill={`url(#${id}cl)`} /><ellipse cx="-10" cy="31" rx="9" ry="3.5" fill={`url(#${id}cl)`} />
          </motion.g>
        )}
        {/* now and then a shooting star slips behind the moon */}
        {detail && night && !calm && (
          <motion.g initial={{ x: -62, y: -50, opacity: 0 }} animate={{ x: [-62, -10], y: [-50, -30], opacity: [0, 1, 0] }}
            transition={{ duration: 1.1, repeat: Infinity, repeatDelay: 7, ease: 'easeOut', delay: 2 }}>
            <line x1="-22" y1="-8" x2="0" y2="0" stroke={`url(#${id}m)`} strokeWidth="1.6" strokeLinecap="round" />
            <circle r="1.6" fill="#ffffff" />
          </motion.g>
        )}

        {/* the disc, breathing slowly */}
        <motion.g initial={false} animate={bt ? { scale: full ? 1.12 : 0.88 } : calm ? {} : { scale: expr === 'joy' ? [1, 1.07, 1] : [1, 1.03, 1] }}
          transition={bt ?? { duration: expr === 'joy' ? 0.9 : expr === 'thinking' ? 1.8 : 10, repeat: Infinity, ease: 'easeInOut' }}>
          {detail && <circle cy="3.5" r="45" fill={`url(#${id}f)`} />}
          <circle r="40" fill={`url(#${id}d)`} />
          <g clipPath={`url(#${id}c)`}>
            {/* by day: a simmering surface. Granulation, a hot bright core, two sunspots with dark centres,
                bright faculae near the edge and faint swirls of plasma, the same kind of detail the moon has in its seas and craters */}
            {!night && <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }}>
              <circle cx="-6" cy="-6" r="34" fill={`url(#${id}hc)`} />
              {rich && GRAIN.map(([x, y, r], i) => <circle key={`g${i}`} cx={x} cy={y} r={r} fill={i % 3 ? LIGHT : '#b8602e'} fillOpacity={i % 3 ? 0.1 : 0.05} />)}
              {detail && (
                <>
                  <circle cx="-22" cy="-25" r="4.2" fill={`url(#${id}u)`} /><circle cx="-22" cy="-25" r="1.6" fill="#4a210e" fillOpacity=".32" />
                  <circle cx="25" cy="-21" r="3" fill={`url(#${id}u)`} /><circle cx="25" cy="-21" r="1.1" fill="#4a210e" fillOpacity=".3" />
                  <circle cx="28.5" cy="-17.5" r="1.8" fill={`url(#${id}u)`} />
                  {[['M-33 14 q3 5 8 7', 0.55], ['M30 20 q-2 5 -7 8', 0.45], ['M-28 25 q4 3 9 4', 0.4]].map(([d, o], k) => (
                    <motion.path key={`fa${k}`} d={d as string} fill="none" stroke={LIGHT} strokeWidth="1.4" strokeLinecap="round"
                      animate={calm ? { opacity: o as number } : { opacity: [(o as number) * 0.5, o as number, (o as number) * 0.5] }} transition={calm ? { duration: 0 } : { duration: 4 + k, repeat: Infinity, ease: 'easeInOut' }} />
                  ))}
                  <Swirl d="M-30 -6 C-20 -16 -6 -14 2 -24" o={0.2} w={2.2} from={0.6} to={1} s={9} still={calm} />
                  <Swirl d="M10 30 C18 24 30 22 34 10" o={0.16} w={2} from={1} to={0.6} s={11} still={calm} />
                </>
              )}
              {/* a little limb darkening, the edge of a ball of fire */}
              <circle r="38.5" fill="none" stroke="#b5562a" strokeOpacity=".16" strokeWidth="3" />
            </motion.g>}
            {/* by night: a silver moon with dark seas, craters with lit rims, and a shadow on one side that makes it round */}
            {night && <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }}>
              {(detail ? MARIA.big : MARIA.small).map(([x, y, rx, ry, rot]) => (
                <ellipse key={`${x}${y}`} cx={x} cy={y} rx={rx} ry={ry} transform={`rotate(${rot} ${x} ${y})`} fill="#6f7a90" fillOpacity=".2" />
              ))}
              {(detail ? CRATERS.big : CRATERS.small).map(([x, y, r]) => (
                <g key={`${x}${y}`}>
                  <circle cx={x} cy={y} r={r} fill="#55607a" fillOpacity=".16" />
                  <path d={`M${x - r * 0.85} ${y - r * 0.2} A${r} ${r} 0 0 1 ${x + r * 0.85} ${y - r * 0.2}`} fill="none" stroke="#3d475c" strokeOpacity=".28" strokeWidth="1" strokeLinecap="round" />
                  <path d={`M${x - r * 0.8} ${y + r * 0.35} A${r} ${r} 0 0 0 ${x + r * 0.8} ${y + r * 0.35}`} fill="none" stroke={MOONLIGHT} strokeOpacity=".85" strokeWidth="1" strokeLinecap="round" />
                </g>
              ))}
              {rich && (
                <>
                  {/* bright rays thrown out by one young crater, and a scatter of tiny pits */}
                  {[[-20, 2, 30], [6, 12, 95], [10, -6, 160], [-8, -18, 230], [18, 6, 300]].map(([len, off, deg], k) => (
                    <path key={`ray${k}`} d={`M0 0 L${len} ${off}`} transform={`translate(19 25) rotate(${deg})`} stroke={MOONLIGHT} strokeOpacity=".16" strokeWidth=".8" strokeLinecap="round" />
                  ))}
                  {[[-4, -30], [12, -28], [-33, 12], [32, -4], [-14, 30], [6, 34], [-26, -14], [28, 28], [-6, 22], [36, 12]].map(([x, y], k) => (
                    <circle key={`pit${k}`} cx={x} cy={y} r={0.7 + (k % 3) * 0.35} fill="#4a5470" fillOpacity=".22" />
                  ))}
                </>
              )}
              <rect x="-40" y="-40" width="80" height="80" fill={`url(#${id}t)`} />
            </motion.g>}
          </g>
          {/* the ball: shade towards the lower right, a back-light along the bottom edge, and a soft glossy highlight */}
          <circle r="40" fill={`url(#${id}v)`} pointerEvents="none" />
          {detail && <path d="M31.4 21.6 A38.1 38.1 0 0 1 -3.8 37.9" fill="none" stroke={night ? '#cfe0ff' : LIGHT} strokeOpacity={night ? 0.45 : 0.5} strokeWidth="1.5" strokeLinecap="round" />}
          <motion.g style={{ x: shineX, y: shineY }} pointerEvents="none"><ellipse cx="-15" cy="-22" rx={detail ? 10 : 12} ry={detail ? 5.5 : 7} transform="rotate(-32 -15 -22)" fill={`url(#${id}g)`} opacity={night ? 0.7 : 0.8} />
            {detail && <circle cx="-26" cy="-11" r="2.2" fill="#fff" fillOpacity=".5" />}</motion.g>
          {/* warm light bounced back up from below */}
          {detail && <ellipse cx="5" cy="30" rx="25" ry="8.5" fill={`url(#${id}g)`} opacity=".22" pointerEvents="none" />}
          {detail && <motion.path d="M-27 -26 A36 36 0 0 1 -4 -36" fill="none" initial={false} animate={{ stroke: night ? MOONLIGHT : LIGHT }} strokeOpacity=".55" strokeWidth="3" strokeLinecap="round" />}
          <circle r="40" fill="none" stroke={INK} strokeOpacity=".09" />

          {/* bedtime: a soft nightcap that slips down over one side, its bobble swinging */}
          <AnimatePresence>{detail && expr === 'sleepy' && (
            <motion.g key="cap" initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={SPRING} pointerEvents="none">
              <motion.g animate={calm ? {} : { rotate: [-3, 4, -3] }} transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }} style={{ originX: '60%', originY: '90%' }}>
                <path d="M27 -31 Q16 -61 -14 -62 Q-42 -60 -50 -34 Q-38 -46 -25 -35 Z" fill={night ? '#5a6fa8' : '#2f6b5c'} /><path d="M27 -31 Q14 -52 -12 -55 Q-34 -54 -46 -38 Q-38 -46 -25 -35 Z" fill="#000" fillOpacity=".13" />
                {[[-2, -52], [-22, -51], [12, -44]].map(([x, y], k) => <path key={k} d={sparkle(3)} transform={`translate(${x} ${y})`} fill="#ffe7a8" />)}
                <circle cx="-50" cy="-31" r="5.4" fill="#f0b04a" /><circle cx="-51.6" cy="-32.6" r="2" fill="#ffe2a6" />
              </motion.g>
              <path d="M-28 -29.5 Q0 -46 29 -28.5" fill="none" stroke={night ? '#3c4d80' : '#1d4a3f'} strokeWidth="9" strokeLinecap="round" /><path d="M-28 -31 Q0 -47.5 29 -30" fill="none" stroke={night ? '#7f94d1' : '#4f957f'} strokeWidth="5.4" strokeLinecap="round" />
            </motion.g>
          )}</AnimatePresence>

          {/* the face */}
          <motion.g style={{ x: faceX, y: faceY }}>
            {[-1, 1].map((s) => (
              <motion.ellipse key={`c${s}`} cx={s * 22} cy="6" rx="8" ry="4.8" fill={`url(#${id}k)`} initial={false} animate={{ opacity: Math.min(1, (night ? L.cheek * 0.8 : L.cheek) * 1.5) }} transition={{ duration: 0.5 }} />
            ))}
            {/* freckles on the sun's cheeks */}
            {detail && !night && [-1, 1].map((s) => (
              <motion.g key={`f${s}`} initial={false} animate={{ opacity: night ? 0 : 0.5 }} transition={{ duration: 0.6 }}>
                {[[-2.6, -0.6], [0.6, -1.8], [1.2, 1.6]].map(([x, y], k) => <circle key={k} cx={s * (22 + x)} cy={6 + y} r=".85" fill="#9c4f2c" />)}
              </motion.g>
            ))}
            {[-1, 1].map((s, k) => (
              <motion.path key={`b${s}`} d={detail ? `M${s * 8} -16.4 Q${s * 13} -20.4 ${s * 18.6} -16.2 Q${s * 13} -18 ${s * 8} -16.4 Z` : `M${s * 8.5} -17 H${s * 18}`} fill={INK} stroke={INK} strokeWidth={detail ? 1.5 : 3} strokeLinecap="round" strokeLinejoin="round" initial={false}
                animate={{ rotate: L.brow[k * 2], y: L.brow[k * 2 + 1], opacity: 0.72 }} transition={SPRING} />
            ))}
            {/* eyes: open with lids and a catchlight, or closed in a smile; one closes for a wink */}
            <motion.g style={{ x: ex, y: ey }}>
              <motion.g initial={false} animate={{ y: L.up }} transition={SPRING}>
                {[-1, 1].map((s) => {
                  const closed = L.arc === 2 || (L.arc === 1 && s === -1)
                  return (
                    <g key={s} transform={`translate(${s * 13} -5)`}>
                      <motion.g initial={false} animate={{ scale: L.eye, opacity: closed ? 0 : 1 }} transition={SPRING}>
                        <g clipPath={`url(#${id}l${s})`}>
                          <ellipse rx={detail ? 5.2 : 4.6} ry={detail ? 6.6 : 5.8} fill={`url(#${id}e)`} />
                          {detail && <ellipse rx="4.5" ry="5.8" fill={`url(#${id}ir)`} />}
                          <circle cx="1.8" cy="-2.6" r={detail ? 2 : 1.6} fill="#fffaf0" />
                          {detail && <><circle cx="-1.9" cy="2.7" r="1" fill="#fffaf0" opacity=".8" /><path d="M-2.8 3.8 Q0 6 2.8 3.8" fill="none" stroke={night ? '#bcd0ff' : '#ffcf8a'} strokeOpacity=".65" strokeWidth=".9" strokeLinecap="round" /></>}
                        </g>
                      </motion.g>
                      <motion.path d="M-5.2 1.2 Q0 -5.2 5.2 1.2" fill="none" stroke={INK} strokeWidth={detail ? 2.6 : 3.2} strokeLinecap="round" initial={false} animate={{ opacity: closed ? 1 : 0 }} transition={{ duration: 0.2 }} />
                    </g>
                  )
                })}
              </motion.g>
            </motion.g>
            {/* a button nose: a soft shadow under it and a dot of light on it, moving with the front of the ball */}
            {detail && <motion.g style={{ x: noseX, y: noseY }}><ellipse cx=".5" cy="5.6" rx="3.3" ry="2.1" fill={night ? '#6c7690' : '#c4622a'} fillOpacity=".4" /><ellipse cy="4" rx="3" ry="2.3" fill={night ? '#eef2f9' : '#ffcf5e'} /><circle cx="-1" cy="3.1" r=".9" fill="#fff" fillOpacity=".85" /></motion.g>}
            {/* mouths: a line that bends, an open laugh, a round 'o' */}
            <motion.path fill="none" stroke={INK} strokeOpacity=".78" strokeWidth={detail ? 2.6 : 3.2} strokeLinecap="round" initial={false}
              animate={{ d: `M-8 ${L.m[0]} Q0 ${L.m[1]} 8 ${L.m[0]}`, opacity: shown('line') }} transition={SPRING} />
            <motion.g initial={false} animate={{ opacity: shown('open'), scale: L.mouth === 'open' ? 1 : 0.6 }} transition={SPRING}>
              <path d="M-10 9 Q0 25 10 9 Z" fill={INK} />
              <ellipse cx="0" cy="17.6" rx="4.8" ry="2.7" fill="#e8806a" /><path d="M-7.6 9.7 H7.6 Q7 12 5.6 12 H-5.6 Q-7 12 -7.6 9.7 Z" fill="#fffaf0" />
            </motion.g>
            <motion.ellipse cx="0" cy="14" fill={INK} initial={false}
              animate={{ rx: L.mouth === 'o' ? 4.6 : 2.8, ry: L.mouth === 'o' ? 5.8 : 3.4, opacity: L.mouth === 'o' || L.mouth === 'small-o' ? 1 : 0 }} transition={SPRING} />
          </motion.g>
        </motion.g>

        {detail && <Hands id={id} expr={expr} night={night} still={calm} x={handX} y={handY} breath={bt} full={full} bob={size >= 100} />}

        {/* on the out-breath, soft wisps of air leave the mouth and drift away */}
        <AnimatePresence>
          {detail && breath?.phase === 'out' && !calm && [0, 1, 2].map((k) => (
            <motion.path key={`air${k}`} d={`M${-6 + k * 6} 22 q${-4 + k * 4} 8 ${-2 + k * 2} 16 q${2 - k} 6 ${-1 + k} 12`} fill="none" stroke={night ? '#e8f0ff' : 'var(--ink)'} strokeOpacity=".35" strokeWidth="1.6" strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0, y: 0 }} animate={{ pathLength: [0, 1, 1], opacity: [0, 0.9, 0], y: [0, 8, 22] }} exit={{ opacity: 0 }}
              transition={{ duration: Math.max(2, breath.s * 0.8), delay: k * 0.35, ease: 'easeOut' }} />
          ))}
        </AnimatePresence>

        {/* small signs beside the bigger faces */}
        {detail && !calm && (
          <AnimatePresence>
            {expr === 'sleepy' && [0, 1].map((k) => (
              <motion.text key={`z${k}`} x={30 + k * 9} y={-28 - k * 10} fontSize={11 - k * 2} fontFamily="var(--font-serif)" fontStyle="italic" fill="var(--ink)"
                initial={{ opacity: 0 }} animate={{ opacity: [0, 0.8, 0], y: [0, -10] }} exit={{ opacity: 0 }} transition={{ duration: 2.6, repeat: Infinity, delay: k * 1.1 }}>z</motion.text>
            ))}
            {expr === 'caring' && (
              <motion.g key="heart" transform="translate(40 -30)">
                <motion.path d="M0 3 C-6 -2 -3 -8 0 -4.5 C3 -8 6 -2 0 3 Z" fill="#e8806a"
                  initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: [0, 1, 0], scale: [0.6, 1.1, 0.9], y: [0, -12] }} exit={{ opacity: 0 }} transition={{ duration: 2.4, repeat: Infinity }} />
              </motion.g>
            )}
            {expr === 'joy' && [[-44, -36], [44, -32], [-48, 20], [46, 26]].map(([x, y], k) => (
              <g key={`s${k}`} transform={`translate(${x} ${y})`}>
                <motion.path d="M0 -5 L1.3 -1.3 L5 0 L1.3 1.3 L0 5 L-1.3 1.3 L-5 0 L-1.3 -1.3 Z" fill={night ? '#ffffff' : SUN_RAY}
                  initial={{ scale: 0 }} animate={{ scale: [0, 1.2, 0], rotate: [0, 90] }} exit={{ scale: 0 }} transition={{ duration: 1.1, repeat: Infinity, delay: k * 0.2 }} />
              </g>
            ))}
            {expr === 'thinking' && [0, 1, 2].map((k) => (
              <motion.circle key={`t${k}`} cx={30 + k * 7} cy={-30 - k * 7} r={1.8 + k * 0.9} fill="var(--ink)" fillOpacity=".55"
                initial={{ opacity: 0 }} animate={{ opacity: [0.15, 0.8, 0.15] }} exit={{ opacity: 0 }} transition={{ duration: 1.2, repeat: Infinity, delay: k * 0.2 }} />
            ))}
            {expr === 'listening' && [0, 1].map((k) => (
              <motion.path key={`w${k}`} d={`M${46 + k * 6} -8 Q${52 + k * 8} 0 ${46 + k * 6} 8`} fill="none" stroke="var(--ink)" strokeOpacity=".5" strokeWidth="2" strokeLinecap="round"
                initial={{ opacity: 0 }} animate={{ opacity: [0, 0.8, 0] }} exit={{ opacity: 0 }} transition={{ duration: 1.4, repeat: Infinity, delay: k * 0.25 }} />
            ))}
            {expr === 'curious' && (
              <motion.text key="q" x="36" y="-34" fontSize="16" fontFamily="var(--font-serif)" fontStyle="italic" fill="var(--ink)" fillOpacity=".7"
                initial={{ opacity: 0 }} animate={{ opacity: 1, y: [0, -3, 0] }} exit={{ opacity: 0 }} transition={{ y: { duration: 2, repeat: Infinity } }}>?</motion.text>
            )}
            {expr === 'surprised' && [-30, 0, 30].map((d) => (
              <g key={`p${d}`} transform={`rotate(${d})`}>
                <motion.line x1="0" y1="-50" x2="0" y2="-58" stroke="var(--ink)" strokeOpacity=".6" strokeWidth="2.4" strokeLinecap="round"
                  initial={{ opacity: 0, pathLength: 0 }} animate={{ opacity: 1, pathLength: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} />
              </g>
            ))}
          </AnimatePresence>
        )}
      </motion.g>
    </motion.svg>
  )
}, samePicture)
