import { Suspense, lazy, useEffect, useId, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion, useSpring, useTransform } from 'motion/react'
import { CRATERS, DUST, INK, LIGHT, MARIA, MOONLIGHT, STARS, sparkle, useFaceState, type FaceProps, type Look } from './faceModel'

/* The companion's face: Kiran, Serene's own sun rising over still water, who becomes Mahtab, the moon, in dark mode.
   - Its rays, ring, light and water take the colour of the room you are in, and it greets each room with its own face.
   - At night (dark mode) it becomes a pale moon with craters, and its rays turn into twinkling stars.
   - Its disc warms or cools with how heavy things feel (sage when light, amber in the middle, clay and brick when heavy).
   - It has eleven faces: happy, calm, sad, thinking, curious, sleepy (late at night), caring, joy (when you finish a tool),
     surprised (when a reply arrives), a wink (when you hover) and listening (while you type).
   - The eyes have lids that lower, slant and blink, and they follow your pointer. Small signs float beside the bigger
     faces: z's when sleepy, a heart when caring, sparkles for joy, dots while thinking, sound arcs while listening. */

const SPRING = { type: 'spring', stiffness: 230, damping: 20 } as const

export function BuddyFace(props: FaceProps) {
  const want = !!props.three && can3D()
  const host = useRef<HTMLSpanElement>(null)
  const [near, setNear] = useState(false)
  // only fetch the 3D engine once a big face is about to scroll into view
  useEffect(() => {
    if (!want || near || !host.current) return
    const io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) setNear(true) }, { rootMargin: '300px' })
    io.observe(host.current); return () => io.disconnect()
  }, [want, near])
  if (!want) return <DrawnFace {...props} />
  const drawn = <DrawnFace {...props} />
  return near
    ? <Suspense fallback={drawn}><Face3D {...props} fallback={drawn} /></Suspense>
    : <span ref={host} className={props.fluid ? 'block w-full [&>svg]:h-auto [&>svg]:w-full' : 'inline-flex shrink-0'}>{drawn}</span>
}

const Face3D = lazy(() => import('./Face3D'))
let webgl: boolean | null = null
/** 3D only where it will run well: WebGL works, motion is welcome, and the device is not a very low-end one. */
function can3D() {
  if (typeof window === 'undefined') return false
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('calm')) return false
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }
  if ((nav.deviceMemory ?? 8) < 3 || (nav.hardwareConcurrency ?? 8) < 3 || nav.connection?.saveData) return false
  if (webgl === null) { try { webgl = !!document.createElement('canvas').getContext('webgl2') } catch { webgl = false } }
  return webgl
}

function DrawnFace(props: FaceProps) {
  const { size = 56, breath } = props
  const id = useId().replace(/:/g, '')
  const { mood, night, room, arriving, expr, L, full, bt, reach, disc, mid, rim, glow } = useFaceState(props)
  const reduce = useReducedMotion()
  const ref = useRef<SVGSVGElement>(null)
  const detail = size >= 36
  // pointer following
  const ex = useSpring(0, { stiffness: 170, damping: 17 }), ey = useSpring(0, { stiffness: 170, damping: 17 })
  const lean = useTransform(ex, (v) => v * 1.5)
  // the whole face turns a little towards your pointer, in depth, like a ball rolling to look at you
  const turnY = useTransform(ex, (v) => v * 3.2), turnX = useTransform(ey, (v) => -v * 3.2)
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
        {/* sculpting: shade that turns the disc into a ball, a glossy highlight, glassy eyes, soft blush, and a lift off the page */}
        <radialGradient id={`${id}v`} cx="36%" cy="30%" r="80%">
          <stop offset="0" stopColor="#ffffff" stopOpacity=".18" /><stop offset=".45" stopColor="#ffffff" stopOpacity="0" />
          <stop offset=".8" stopColor={night ? '#1b2233' : '#3a1d0c'} stopOpacity=".16" /><stop offset="1" stopColor={night ? '#1b2233' : '#3a1d0c'} stopOpacity=".38" />
        </radialGradient>
        <radialGradient id={`${id}g`}><stop offset="0" stopColor="#ffffff" stopOpacity=".95" /><stop offset=".5" stopColor="#ffffff" stopOpacity=".35" /><stop offset="1" stopColor="#ffffff" stopOpacity="0" /></radialGradient>
        <radialGradient id={`${id}e`} cx="35%" cy="28%" r="75%"><stop offset="0" stopColor="#56625c" /><stop offset=".55" stopColor={INK} /><stop offset="1" stopColor="#0b0f0d" /></radialGradient>
        <radialGradient id={`${id}k`}><stop offset="0" stopColor={night ? '#d99aae' : '#e8806a'} /><stop offset=".6" stopColor={night ? '#d99aae' : '#e8806a'} stopOpacity=".55" /><stop offset="1" stopColor={night ? '#d99aae' : '#e8806a'} stopOpacity="0" /></radialGradient>
        {detail && <filter id={`${id}f`} x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="3.5" stdDeviation="3" floodColor={night ? '#000000' : '#5a2e12'} floodOpacity={night ? 0.45 : 0.22} /></filter>}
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
            <motion.circle r="57" fill="none" strokeWidth="1.2" strokeDasharray="1 5" strokeLinecap="round" initial={false} animate={{ stroke: night ? '#c8d6f2' : room.c, opacity: night ? 0.3 : 0.5 }} transition={{ duration: 0.9 }} />
            {!reduce && (
              <motion.g animate={{ rotate: -360 }} transition={{ duration: expr === 'thinking' ? 4 : 20, repeat: Infinity, ease: 'linear' }}>
                <circle r="57" fill="none" stroke="none" />
                <motion.circle cx="0" cy="-57" r={night ? 7.5 : 6.5} initial={false} animate={{ fill: night ? '#dfe9ff' : room.c, opacity: night ? 0.35 : 0.2 }} />
                <motion.circle cx="0" cy="-57" r={night ? 2.4 : 3} initial={false} animate={{ fill: night ? '#ffffff' : room.c }} />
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

        {/* a soft halo, breathing */}
        {bt ? (
          <motion.circle r="60" fill={`url(#${id}h)`} pointerEvents="none" initial={false} animate={{ scale: full ? 1.3 : 0.85, opacity: full ? 1 : 0.6 }} transition={bt} />
        ) : (
          <motion.circle r="60" fill={`url(#${id}h)`} pointerEvents="none" animate={reduce ? {} : { scale: [1, 1.07, 1] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }} />
        )}

        {/* sun rays: tapered long and short rays turning slowly, and a ring of dots turning the other way */}
        <motion.g initial={false} animate={{ scale: night ? 0.7 : L.rays * reach, opacity: night ? 0 : expr === 'sad' ? 0.35 : 0.95 }} transition={bt ?? SPRING}>
          <motion.g animate={reduce ? {} : { rotate: 360 }} transition={{ duration: arriving ? 6 : 48, repeat: Infinity, ease: 'linear' }}>
            {Array.from({ length: 12 }, (_, i) => {
              const long = i % 2 === 0, w = (detail ? 2.6 : 3.8) * (long ? 1 : 0.8), tip = long ? 55 : 50.5, m = -(44 + tip) / 2
              return <motion.path key={i} transform={`rotate(${i * 30})`} d={`M${-w} -44 Q${-w * 0.45} ${m} 0 ${-tip} Q${w * 0.45} ${m} ${w} -44 Q0 -42.6 ${-w} -44 Z`}
                initial={false} animate={{ fill: room.c }} transition={{ duration: 0.9 }} />
            })}
          </motion.g>
          {detail && (
            <motion.g animate={reduce ? {} : { rotate: -360 }} transition={{ duration: 70, repeat: Infinity, ease: 'linear' }}>
              {Array.from({ length: 12 }, (_, i) => {
                const a = ((i + 0.5) / 12) * Math.PI * 2
                return <motion.circle key={i} cx={Math.cos(a) * 47.5} cy={Math.sin(a) * 47.5} r={i % 3 === 0 ? 1.7 : 1.1} initial={false} animate={{ fill: room.c }} transition={{ duration: 0.9 }} />
              })}
            </motion.g>
          )}
        </motion.g>

        {/* at night the rays give way to white stars that glow and twinkle, with specks of stardust */}
        <motion.g initial={false} animate={{ opacity: night ? 1 : 0, scale: night ? L.rays * reach : 0.6 }} transition={{ ...(bt ?? SPRING), opacity: { duration: 0.7 } }} pointerEvents="none">
          {STARS.map(([deg, r, k], i) => {
            const a = (deg * Math.PI) / 180, z = (detail ? 5.4 : 7.5) * k
            return (
              <g key={i} transform={`translate(${Math.cos(a) * r} ${Math.sin(a) * r})`}>
                <motion.g animate={reduce || !night ? {} : { opacity: [0.45, 1, 0.45], scale: [0.75, 1.15, 0.75] }}
                  transition={{ duration: 2.2 + (i % 4) * 0.7, repeat: Infinity, ease: 'easeInOut', delay: i * 0.31 }}>
                  <circle r={z * 1.8} fill={`url(#${id}s)`} />
                  <path d={sparkle(z)} fill="#ffffff" />
                </motion.g>
              </g>
            )
          })}
          {detail && DUST.map(([x, y], i) => (
            <motion.circle key={`d${i}`} cx={x} cy={y} r=".9" fill="#eef3ff" animate={reduce || !night ? {} : { opacity: [0.2, 0.9, 0.2] }} transition={{ duration: 3 + (i % 3), repeat: Infinity, delay: i * 0.5 }} />
          ))}
        </motion.g>

        {/* now and then a shooting star slips behind the moon */}
        {detail && night && !reduce && (
          <motion.g initial={{ x: -62, y: -50, opacity: 0 }} animate={{ x: [-62, -10], y: [-50, -30], opacity: [0, 1, 0] }}
            transition={{ duration: 1.1, repeat: Infinity, repeatDelay: 7, ease: 'easeOut', delay: 2 }}>
            <line x1="-22" y1="-8" x2="0" y2="0" stroke={`url(#${id}m)`} strokeWidth="1.6" strokeLinecap="round" />
            <circle r="1.6" fill="#ffffff" />
          </motion.g>
        )}

        {/* the disc, breathing slowly */}
        <motion.g initial={false} animate={bt ? { scale: full ? 1.12 : 0.88 } : reduce ? {} : { scale: expr === 'joy' ? [1, 1.07, 1] : [1, 1.03, 1] }}
          transition={bt ?? { duration: expr === 'joy' ? 0.9 : expr === 'thinking' ? 1.8 : 10, repeat: Infinity, ease: 'easeInOut' }}>
          <circle r="40" fill={`url(#${id}d)`} filter={detail ? `url(#${id}f)` : undefined} />
          <g clipPath={`url(#${id}c)`}>
            {/* by day: a few soft sunspots, and still water holding the sun's reflection, like the logo */}
            <motion.g initial={false} animate={{ opacity: night ? 0 : 1 }} transition={{ duration: 0.8 }}>
              {detail && [[-22, -27, 1.8], [25, -21, 1.3], [-31, -9, 1.1], [17, -33, 0.9]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill={INK} fillOpacity=".09" />)}
              <motion.rect x="-40" y="22" width="80" height="20" initial={false} animate={{ fill: room.c }} opacity=".3" transition={{ duration: 0.9 }} />
              {[[24, 56], [30, 42], [35, 28]].map(([y, w], k) => (
                <motion.line key={y} x1={-w / 2} x2={w / 2} y1={y} y2={y} stroke={INK} strokeOpacity={0.26 - k * 0.05} strokeWidth="2" strokeLinecap="round"
                  animate={reduce ? {} : { x: [0, k % 2 ? -3 : 3, 0] }} transition={{ duration: 6 + k * 1.5, repeat: Infinity, ease: 'easeInOut' }} />
              ))}
              {detail && [[27, 10], [32.5, 6], [37, 3]].map(([y, w], k) => (
                <motion.line key={`r${y}`} x1={-w / 2} x2={w / 2} y1={y} y2={y} stroke={LIGHT} strokeWidth="1.8" strokeLinecap="round"
                  animate={reduce ? { opacity: 0.7 } : { opacity: [0.35, 0.9, 0.35], scaleX: [0.8, 1.15, 0.8] }} transition={{ duration: 3 + k, repeat: Infinity, ease: 'easeInOut', delay: k * 0.4 }} />
              ))}
            </motion.g>
            {/* by night: a silver moon with dark seas, craters with lit rims, and a shadow on one side that makes it round */}
            <motion.g initial={false} animate={{ opacity: night ? 1 : 0 }} transition={{ duration: 0.8 }}>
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
              <rect x="-40" y="-40" width="80" height="80" fill={`url(#${id}t)`} />
            </motion.g>
          </g>
          {/* the ball: shade towards the lower right, a back-light along the bottom edge, and a soft glossy highlight */}
          <circle r="40" fill={`url(#${id}v)`} pointerEvents="none" />
          {detail && <path d="M33 22 A40 40 0 0 1 -4 39.6" fill="none" stroke={night ? '#cfe0ff' : LIGHT} strokeOpacity={night ? 0.5 : 0.6} strokeWidth="1.8" strokeLinecap="round" />}
          <ellipse cx="-15" cy="-22" rx={detail ? 10 : 12} ry={detail ? 5.5 : 7} transform="rotate(-32 -15 -22)" fill={`url(#${id}g)`} opacity={night ? 0.7 : 0.8} pointerEvents="none" />
          {detail && <motion.path d="M-27 -26 A36 36 0 0 1 -4 -36" fill="none" initial={false} animate={{ stroke: night ? MOONLIGHT : LIGHT }} strokeOpacity=".55" strokeWidth="3" strokeLinecap="round" />}
          <circle r="40" fill="none" stroke={INK} strokeOpacity=".09" />

          {/* the face */}
          <motion.g style={{ x: faceX, y: faceY }}>
            {[-1, 1].map((s) => (
              <motion.ellipse key={`c${s}`} cx={s * 22} cy="6" rx="8" ry="4.8" fill={`url(#${id}k)`} initial={false} animate={{ opacity: Math.min(1, (night ? L.cheek * 0.8 : L.cheek) * 1.5) }} transition={{ duration: 0.5 }} />
            ))}
            {/* freckles on the sun's cheeks */}
            {detail && [-1, 1].map((s) => (
              <motion.g key={`f${s}`} initial={false} animate={{ opacity: night ? 0 : 0.5 }} transition={{ duration: 0.6 }}>
                {[[-2.6, -0.6], [0.6, -1.8], [1.2, 1.6]].map(([x, y], k) => <circle key={k} cx={s * (22 + x)} cy={6 + y} r=".85" fill="#9c4f2c" />)}
              </motion.g>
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
                          <ellipse rx="4.4" ry="5.6" fill={`url(#${id}e)`} />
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

        {/* on the out-breath, soft wisps of air leave the mouth and drift away */}
        <AnimatePresence>
          {detail && breath?.phase === 'out' && !reduce && [0, 1, 2].map((k) => (
            <motion.path key={`air${k}`} d={`M${-6 + k * 6} 22 q${-4 + k * 4} 8 ${-2 + k * 2} 16 q${2 - k} 6 ${-1 + k} 12`} fill="none" stroke={night ? '#e8f0ff' : 'var(--ink)'} strokeOpacity=".35" strokeWidth="1.6" strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0, y: 0 }} animate={{ pathLength: [0, 1, 1], opacity: [0, 0.9, 0], y: [0, 8, 22] }} exit={{ opacity: 0 }}
              transition={{ duration: Math.max(2, breath.s * 0.8), delay: k * 0.35, ease: 'easeOut' }} />
          ))}
        </AnimatePresence>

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
