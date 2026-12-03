import { useEffect, useId, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion, useSpring, useTransform } from 'motion/react'
import { useTheme } from '../../theme/ThemeProvider'
import { ARRIVAL_MS, isLate, roomFor, tintFor, useMood, type Expression } from '../../services/buddyMood'

/* The companion's face is Serene's own sun, rising over still water.
   - Its rays, ring, light and water take the colour of the room you are in, and it greets each room with its own face.
   - At night (dark mode) it becomes a pale moon with craters, and its rays turn into twinkling stars.
   - Its disc warms or cools with how heavy things feel (sage when light, amber in the middle, clay and brick when heavy).
   - It has eleven faces: happy, calm, sad, thinking, curious, sleepy (late at night), caring, joy (when you finish a tool),
     surprised (when a reply arrives), a wink (when you hover) and listening (while you type).
   - The eyes have lids that lower, slant and blink, and they follow your pointer. Small signs float beside the bigger
     faces: z's when sleepy, a heart when caring, sparkles for joy, dots while thinking, sound arcs while listening. */

type Look = { lid: number; slant: number; eye: number; arc: 0 | 1 | 2; brow: [number, number, number, number]; mouth: 'line' | 'open' | 'o' | 'small-o'; m: [number, number]; cheek: number; rays: number; tilt: number; up: number }
// brow: [left rotate, left y, right rotate, right y]; m: the line mouth's ends and middle
const LOOKS: Record<Expression, Look> = {
  happy:     { lid: -9, slant: 0, eye: 1, arc: 2, brow: [6, -1.5, -6, -1.5], mouth: 'line', m: [10, 19], cheek: 0.5, rays: 1, tilt: 0, up: 0 },
  calm:      { lid: -6.5, slant: 0, eye: 1, arc: 0, brow: [0, 0, 0, 0], mouth: 'line', m: [10, 14], cheek: 0.28, rays: 0.86, tilt: 0, up: 0 },
  sad:       { lid: -3.5, slant: 18, eye: 1, arc: 0, brow: [-16, 1, 16, 1], mouth: 'line', m: [15, 9], cheek: 0.12, rays: 0.55, tilt: 3, up: 1.5 },
  thinking:  { lid: -6.5, slant: 0, eye: 0.95, arc: 0, brow: [0, 0, -10, -3.5], mouth: 'line', m: [12.5, 12.5], cheek: 0.18, rays: 0.9, tilt: -4, up: -3.5 },
  curious:   { lid: -9, slant: 0, eye: 1.12, arc: 0, brow: [0, 0, -12, -4.5], mouth: 'small-o', m: [12, 12], cheek: 0.25, rays: 0.92, tilt: -7, up: -1 },
  sleepy:    { lid: -0.5, slant: 0, eye: 1, arc: 0, brow: [0, 2, 0, 2], mouth: 'line', m: [12, 13.5], cheek: 0.22, rays: 0.65, tilt: 5, up: 1 },
  caring:    { lid: -3.5, slant: 6, eye: 1, arc: 0, brow: [-9, 0, 9, 0], mouth: 'line', m: [11, 15.5], cheek: 0.42, rays: 0.82, tilt: 7, up: 0.5 },
  joy:       { lid: -9, slant: 0, eye: 1, arc: 2, brow: [8, -3, -8, -3], mouth: 'open', m: [9, 20], cheek: 0.6, rays: 1.1, tilt: 0, up: 0 },
  surprised: { lid: -10, slant: 0, eye: 1.28, arc: 0, brow: [0, -5, 0, -5], mouth: 'o', m: [12, 12], cheek: 0.2, rays: 1.15, tilt: 0, up: -1 },
  wink:      { lid: -7, slant: 0, eye: 1, arc: 1, brow: [5, -1, -3, -2], mouth: 'line', m: [10, 18], cheek: 0.45, rays: 1, tilt: -5, up: 0 },
  listening: { lid: -6.5, slant: 0, eye: 1.04, arc: 0, brow: [4, -1, -4, -1], mouth: 'line', m: [11, 14.5], cheek: 0.3, rays: 0.9, tilt: 6, up: 1.5 },
}
const INK = '#1d2320', LIGHT = '#fff4df', PEACH = '#f2c08e', MOON = '#dedac9', MOONLIGHT = '#fffcf2'
// stars that replace the rays at night: angle, radius, size
const STARS = [[-80, 50, 1], [-35, 47, 0.6], [5, 53, 0.8], [40, 48, 0.55], [80, 52, 0.9], [125, 47, 0.6], [165, 51, 0.75], [205, 48, 0.5], [245, 53, 0.85], [290, 47, 0.6]]
function mix(a: string, b: string, t: number) {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
  const [x, y] = [p(a), p(b)]
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('')
}
const SPRING = { type: 'spring', stiffness: 230, damping: 20 } as const

export function BuddyFace({ size = 56, thinking = false, happy = false, sad = false, hover = false, listening = false, level, force }: {
  size?: number; thinking?: boolean; happy?: boolean; sad?: boolean; hover?: boolean; listening?: boolean; level?: number | null; force?: Expression
}) {
  const id = useId().replace(/:/g, '')
  const mood = useMood()
  const night = useTheme().theme === 'night'
  const reduce = useReducedMotion()
  const ref = useRef<SVGSVGElement>(null)
  const detail = size >= 36
  const lvl = level !== undefined ? level : mood.level
  const room = roomFor(mood.page)
  const now = performance.now()
  const flash = mood.flash && mood.flash.until > now ? mood.flash.e : null
  const arriving = mood.arrived > 0 && now - mood.arrived < ARRIVAL_MS

  // heavy feelings always win; then moments; then what you are doing; then the room's greeting; then the resting face
  const heavy = sad || mood.crisis || (lvl !== null && lvl >= 7)
  let expr: Expression = heavy ? (mood.crisis ? 'caring' : 'sad')
    : flash ?? (thinking ? 'thinking' : listening ? 'listening' : hover ? 'wink' : happy ? 'happy'
      : arriving ? room.e : lvl !== null && lvl <= 3 ? 'happy' : isLate() ? 'sleepy' : 'calm')
  if (force && !heavy) expr = force
  const L = LOOKS[expr]
  // very dark room colours are warmed a little on the disc, so the face stays easy to read
  const lum = (h: string) => { const n = parseInt(h.slice(1), 16); return 0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255) }
  const raw = tintFor(lvl) ?? room.c
  // by day a sun in the room's colour; at night a pale moon that only borrows a little of it
  const disc = night ? mix(MOON, raw, 0.2) : lum(raw) < 90 ? mix(raw, PEACH, 0.3) : raw
  const mid = night ? mix(MOONLIGHT, disc, 0.45) : mix(PEACH, disc, 0.3)
  // starlight and moonlit water are the room's colour, washed pale
  const star = mix(room.c, MOONLIGHT, 0.4), water = night ? mix(room.c, '#9fb7ad', 0.55) : room.c

  // pointer following
  const ex = useSpring(0, { stiffness: 170, damping: 17 }), ey = useSpring(0, { stiffness: 170, damping: 17 })
  const lean = useTransform(ex, (v) => v * 1.5)
  const faceX = useTransform(ex, (v) => v * 0.45), faceY = useTransform(ey, (v) => v * 0.45)
  const [blink, setBlink] = useState(false)
  useEffect(() => {
    if (reduce) return
    let raf = 0, px = innerWidth / 2, py = innerHeight / 2
    const look = () => {
      raf = 0
      const r = ref.current?.getBoundingClientRect(); if (!r || !r.width) return
      const dx = px - (r.left + r.width / 2), dy = py - (r.top + r.height / 2), d = Math.hypot(dx, dy) || 1
      const reach = Math.min(1, d / 240) * 5
      ex.set((dx / d) * reach); ey.set((dy / d) * reach)
    }
    const mv = (e: PointerEvent) => { px = e.clientX; py = e.clientY; if (!raf) raf = requestAnimationFrame(look) }
    addEventListener('pointermove', mv, { passive: true }); addEventListener('pointerdown', mv, { passive: true })
    const wander = setInterval(() => { if (document.documentElement.classList.contains('touch')) { px = Math.random() * innerWidth; py = Math.random() * innerHeight * 0.8; look() } }, 3600)
    return () => { removeEventListener('pointermove', mv); removeEventListener('pointerdown', mv); clearInterval(wander); if (raf) cancelAnimationFrame(raf) }
  }, [ex, ey, reduce])
  useEffect(() => {
    if (reduce) return
    let t: ReturnType<typeof setTimeout>, u: ReturnType<typeof setTimeout>
    const next = () => { t = setTimeout(() => { setBlink(true); u = setTimeout(() => setBlink(false), 130); next() }, 2400 + Math.random() * 4000) }
    next(); return () => { clearTimeout(t); clearTimeout(u) }
  }, [reduce])

  const shown = (m: Look['mouth']) => (L.mouth === m ? 1 : 0)
  return (
    <motion.svg ref={ref} viewBox={detail ? '-62 -62 124 124' : '-47 -47 94 94'} width={size} height={size} aria-hidden="true"
      className="block shrink-0 overflow-visible" style={{ rotate: lean }} data-expr={expr}>
      <defs>
        <radialGradient id={`${id}d`} cx="38%" cy="30%" r="78%">
          <motion.stop offset="0" initial={false} animate={{ stopColor: night ? MOONLIGHT : LIGHT }} transition={{ duration: 0.9 }} />
          <motion.stop offset="0.42" initial={false} animate={{ stopColor: mid }} transition={{ duration: 0.9 }} />
          <motion.stop offset="0.86" initial={false} animate={{ stopColor: disc }} transition={{ duration: 0.9 }} />
          <motion.stop offset="1" initial={false} animate={{ stopColor: mix(disc, INK, 0.15) }} transition={{ duration: 0.9 }} />
        </radialGradient>
        <clipPath id={`${id}c`}><circle r="40" /></clipPath>
        {[-1, 1].map((s) => (
          <clipPath key={s} id={`${id}l${s}`}>
            {/* the eyelid: everything below this edge shows, so lowering it closes the eye */}
            <motion.rect x="-9" width="18" height="24" initial={false}
              animate={{ y: blink ? 7 : L.lid, rotate: L.slant * s }} transition={blink ? { duration: 0.06 } : SPRING} />
          </clipPath>
        ))}
      </defs>

      <motion.g initial={false} animate={{ rotate: L.tilt }} transition={SPRING}>
        {/* the room's ring and its travelling light */}
        {detail && (
          <>
            <motion.circle r="57" fill="none" strokeWidth="1.2" strokeDasharray="1 5" strokeLinecap="round" initial={false} animate={{ stroke: room.c }} opacity=".5" transition={{ duration: 0.9 }} />
            {!reduce && (
              <motion.g animate={{ rotate: -360 }} transition={{ duration: expr === 'thinking' ? 4 : 20, repeat: Infinity, ease: 'linear' }}>
                <circle r="57" fill="none" stroke="none" />
                <motion.circle cx="0" cy="-57" r="3" initial={false} animate={{ fill: room.c }} />
                <motion.circle cx="0" cy="-57" r="6.5" initial={false} animate={{ fill: room.c }} opacity=".2" />
              </motion.g>
            )}
          </>
        )}
        {/* arriving in a new room: a ripple in its colour */}
        <AnimatePresence>
          {arriving && !reduce && (
            <motion.circle key={mood.arrived} r="40" fill="none" strokeWidth="2.5" stroke={room.c}
              initial={{ scale: 1, opacity: 0.8 }} animate={{ scale: 1.5, opacity: 0 }} exit={{ opacity: 0 }} transition={{ duration: 1.2, ease: 'easeOut' }} />
          )}
        </AnimatePresence>

        {/* rays: long dashes and dots, opening out when glad, drawing in when heavy */}
        <motion.g initial={false} animate={{ scale: night ? 0.7 : L.rays, opacity: night ? 0 : expr === 'sad' ? 0.35 : 0.9 }} transition={SPRING}>
          <motion.g animate={reduce ? {} : { rotate: 360 }} transition={{ duration: arriving ? 6 : 48, repeat: Infinity, ease: 'linear' }}>
            {Array.from({ length: 16 }, (_, i) => {
              const a = (i / 16) * Math.PI * 2, long = i % 2 === 0
              return long
                ? <motion.line key={i} x1={Math.cos(a) * 45} y1={Math.sin(a) * 45} x2={Math.cos(a) * 52} y2={Math.sin(a) * 52} strokeWidth={detail ? 3 : 4.5} strokeLinecap="round" initial={false} animate={{ stroke: room.c }} transition={{ duration: 0.9 }} />
                : <motion.circle key={i} cx={Math.cos(a) * 48} cy={Math.sin(a) * 48} r={detail ? 1.6 : 2.4} initial={false} animate={{ fill: room.c }} transition={{ duration: 0.9 }} />
            })}
          </motion.g>
        </motion.g>

        {/* at night the rays give way to stars, twinkling in the room's colour */}
        <motion.g initial={false} animate={{ opacity: night ? 1 : 0, scale: night ? L.rays : 0.6 }} transition={{ ...SPRING, opacity: { duration: 0.7 } }} pointerEvents="none">
          {STARS.map(([deg, r, k], i) => {
            const a = (deg * Math.PI) / 180, z = (detail ? 5.4 : 7.5) * k
            return (
              <g key={i} transform={`translate(${Math.cos(a) * r} ${Math.sin(a) * r})`}>
                <motion.path d={`M0 ${-z} Q0.9 -0.9 ${z} 0 Q0.9 0.9 0 ${z} Q-0.9 0.9 ${-z} 0 Q-0.9 -0.9 0 ${-z} Z`} initial={false}
                  animate={reduce || !night ? { fill: star } : { fill: star, opacity: [0.4, 1, 0.4], scale: [0.75, 1.15, 0.75] }}
                  transition={{ fill: { duration: 0.9 }, default: { duration: 2.2 + (i % 4) * 0.7, repeat: Infinity, ease: 'easeInOut', delay: i * 0.31 } }} />
              </g>
            )
          })}
        </motion.g>

        {/* the disc, breathing slowly */}
        <motion.g animate={reduce ? {} : { scale: expr === 'joy' ? [1, 1.07, 1] : [1, 1.03, 1] }} transition={{ duration: expr === 'joy' ? 0.9 : expr === 'thinking' ? 1.8 : 10, repeat: Infinity, ease: 'easeInOut' }}>
          <circle r="40" fill={`url(#${id}d)`} />
          {/* still water with the sun's reflection, like the logo */}
          <g clipPath={`url(#${id}c)`}>
            {/* the moon's craters and the soft shadow along its edge */}
            <motion.g initial={false} animate={{ opacity: night ? 1 : 0 }} transition={{ duration: 0.8 }}>
              <path d="M-44 -44h88v88h-88z M-48 0a40 40 0 1 0 80 0a40 40 0 1 0 -80 0" fillRule="evenodd" fill={INK} fillOpacity=".13" />
              {(detail ? [[-28, -12, 4.6], [24, -25, 3.4], [-14, -31, 2.4], [31, -3, 2.2], [-31, 4, 1.8]] : [[-28, -13, 5.5], [25, -25, 4]]).map(([x, y, r]) => (
                <g key={`${x}${y}`}>
                  <circle cx={x} cy={y} r={r} fill={INK} fillOpacity=".08" />
                  <path d={`M${x - r * 0.8} ${y + r * 0.35} A${r} ${r} 0 0 0 ${x + r * 0.8} ${y + r * 0.35}`} fill="none" stroke={MOONLIGHT} strokeOpacity=".7" strokeWidth="1" strokeLinecap="round" />
                </g>
              ))}
            </motion.g>
            <motion.rect x="-40" y="22" width="80" height="20" initial={false} animate={{ fill: water }} opacity=".3" transition={{ duration: 0.9 }} />
            {[[24, 56], [30, 42], [35, 28]].map(([y, w], k) => (
              <motion.line key={y} x1={-w / 2} x2={w / 2} y1={y} y2={y} stroke={INK} strokeOpacity={0.26 - k * 0.05} strokeWidth="2" strokeLinecap="round"
                animate={reduce ? {} : { x: [0, k % 2 ? -3 : 3, 0] }} transition={{ duration: 6 + k * 1.5, repeat: Infinity, ease: 'easeInOut' }} />
            ))}
            {detail && [[27, 10], [32.5, 6], [37, 3]].map(([y, w], k) => (
              <motion.line key={`r${y}`} x1={-w / 2} x2={w / 2} y1={y} y2={y} stroke={LIGHT} strokeWidth="1.8" strokeLinecap="round"
                animate={reduce ? { opacity: 0.7 } : { opacity: [0.35, 0.9, 0.35], scaleX: [0.8, 1.15, 0.8] }} transition={{ duration: 3 + k, repeat: Infinity, ease: 'easeInOut', delay: k * 0.4 }} />
            ))}
          </g>
          {detail && <path d="M-27 -26 A36 36 0 0 1 -4 -36" fill="none" stroke={LIGHT} strokeOpacity=".55" strokeWidth="3" strokeLinecap="round" />}
          <circle r="40" fill="none" stroke={INK} strokeOpacity=".09" />

          {/* the face */}
          <motion.g style={{ x: faceX, y: faceY }}>
            {[-1, 1].map((s) => (
              <motion.ellipse key={`c${s}`} cx={s * 22} cy="6" rx="6.5" ry="3.8" fill="#e8806a" initial={false} animate={{ opacity: night ? L.cheek * 0.7 : L.cheek }} transition={{ duration: 0.5 }} />
            ))}
            {[-1, 1].map((s, k) => (
              <motion.line key={`b${s}`} x1={s * 8.5} x2={s * 18} y1="-17" y2="-17" stroke={INK} strokeWidth={detail ? 2.4 : 3} strokeLinecap="round" initial={false}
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
                          <ellipse rx="4.4" ry="5.6" fill={INK} />
                          <circle cx="1.6" cy="-2.2" r="1.6" fill="#fff8ec" />
                          {detail && <circle cx="-1.6" cy="2.2" r=".8" fill="#fff8ec" opacity=".7" />}
                        </g>
                      </motion.g>
                      <motion.path d="M-5.2 1.2 Q0 -5.2 5.2 1.2" fill="none" stroke={INK} strokeWidth={detail ? 2.6 : 3.2} strokeLinecap="round" initial={false} animate={{ opacity: closed ? 1 : 0 }} transition={{ duration: 0.2 }} />
                    </g>
                  )
                })}
              </motion.g>
            </motion.g>
            {/* mouths: a line that bends, an open laugh, a round 'o' */}
            <motion.path fill="none" stroke={INK} strokeOpacity=".78" strokeWidth={detail ? 2.6 : 3.2} strokeLinecap="round" initial={false}
              animate={{ d: `M-8 ${L.m[0]} Q0 ${L.m[1]} 8 ${L.m[0]}`, opacity: shown('line') }} transition={SPRING} />
            <motion.g initial={false} animate={{ opacity: shown('open'), scale: L.mouth === 'open' ? 1 : 0.6 }} transition={SPRING}>
              <path d="M-10 9 Q0 25 10 9 Z" fill={INK} />
              <ellipse cx="0" cy="17.5" rx="4.5" ry="2.6" fill="#e8806a" />
            </motion.g>
            <motion.ellipse cx="0" cy="14" fill={INK} initial={false}
              animate={{ rx: L.mouth === 'o' ? 4.6 : 2.8, ry: L.mouth === 'o' ? 5.8 : 3.4, opacity: L.mouth === 'o' || L.mouth === 'small-o' ? 1 : 0 }} transition={SPRING} />
          </motion.g>
        </motion.g>

        {/* small signs beside the bigger faces */}
        {detail && !reduce && (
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
                <motion.path d="M0 -5 L1.3 -1.3 L5 0 L1.3 1.3 L0 5 L-1.3 1.3 L-5 0 L-1.3 -1.3 Z" fill={room.c}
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
}
