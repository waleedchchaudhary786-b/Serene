import { useTheme } from '../../theme/ThemeProvider'
import { ARRIVAL_MS, isLate, roomFor, tintFor, useMood, type Expression } from '../../services/buddyMood'

/* The companion's look, kept apart from how it is drawn (Face.tsx). */

export type Look = { lid: number; slant: number; eye: number; arc: 0 | 1 | 2; brow: [number, number, number, number]; mouth: 'line' | 'open' | 'o' | 'small-o'; m: [number, number]; cheek: number; rays: number; tilt: number; up: number }
// brow: [left rotate, left y, right rotate, right y]; m: the line mouth's ends and middle
export const LOOKS: Record<Expression, Look> = {
  happy:     { lid: -9, slant: 0, eye: 1, arc: 2, brow: [6, -1.5, -6, -1.5], mouth: 'line', m: [10, 19], cheek: 0.5, rays: 1, tilt: 0, up: 0 },
  calm:      { lid: -7, slant: 0, eye: 1, arc: 0, brow: [0, 0, 0, 0], mouth: 'line', m: [10, 15], cheek: 0.32, rays: 0.88, tilt: 0, up: 0 },
  sad:       { lid: -3.5, slant: 18, eye: 1, arc: 0, brow: [-16, 1, 16, 1], mouth: 'line', m: [15, 9], cheek: 0.12, rays: 0.55, tilt: 3, up: 1.5 },
  thinking:  { lid: -6.5, slant: 0, eye: 0.95, arc: 0, brow: [0, 0, -10, -3.5], mouth: 'line', m: [12.5, 12.5], cheek: 0.18, rays: 0.9, tilt: -4, up: -3.5 },
  curious:   { lid: -9, slant: 0, eye: 1.12, arc: 0, brow: [0, 0, -12, -4.5], mouth: 'small-o', m: [12, 12], cheek: 0.25, rays: 0.92, tilt: -7, up: -1 },
  sleepy:    { lid: 0.4, slant: 9, eye: 1, arc: 0, brow: [-7, -2, 7, -2], mouth: 'small-o', m: [12, 12], cheek: 0.4, rays: 0.75, tilt: 7, up: 0.5 },
  caring:    { lid: -6, slant: 7, eye: 1, arc: 0, brow: [-9, 0, 9, 0], mouth: 'line', m: [11, 15.5], cheek: 0.42, rays: 0.82, tilt: 7, up: 0.5 },
  joy:       { lid: -9, slant: 0, eye: 1, arc: 2, brow: [8, -3, -8, -3], mouth: 'open', m: [9, 20], cheek: 0.6, rays: 1.1, tilt: 0, up: 0 },
  surprised: { lid: -10, slant: 0, eye: 1.28, arc: 0, brow: [0, -5, 0, -5], mouth: 'o', m: [12, 12], cheek: 0.2, rays: 1.15, tilt: 0, up: -1 },
  wink:      { lid: -7, slant: 0, eye: 1, arc: 1, brow: [5, -1, -3, -2], mouth: 'line', m: [10, 18], cheek: 0.45, rays: 1, tilt: -5, up: 0 },
  listening: { lid: -6.5, slant: 0, eye: 1.04, arc: 0, brow: [4, -1, -4, -1], mouth: 'line', m: [11, 14.5], cheek: 0.3, rays: 0.9, tilt: 6, up: 1.5 },
  inhale:    { lid: -8.5, slant: 0, eye: 1.06, arc: 0, brow: [6, -3.5, -6, -3.5], mouth: 'line', m: [10, 16], cheek: 0.3, rays: 1.08, tilt: 0, up: -2 },
  exhale:    { lid: -6.5, slant: 0, eye: 1, arc: 2, brow: [-3, 1, 3, 1], mouth: 'small-o', m: [12, 12], cheek: 0.4, rays: 0.82, tilt: 0, up: 1.5 },
}
/* Two small mitten hands. Each is [x, y, turn]; the left one first, the right one second. Where they go says as much as the
   mouth does: cupped to an ear while listening, on the cheeks in surprise, together over the heart when things are heavy. */
export type Hand = [number, number, number]
export const HANDS: Record<Expression, [Hand, Hand]> = {
  happy: [[-39, 25, 24], [39, 25, -24]], calm: [[-33, 33, 34], [33, 33, -34]], sad: [[-8, 36, 62], [8, 36, -62]],
  thinking: [[-37, 28, 24], [11, 31, -58]], curious: [[-40, 22, 20], [16, 30, -52]], sleepy: [[-37, 31, 40], [25, 27, -74]],
  caring: [[-9.5, 33, 58], [9.5, 33, -58]], joy: [[-46, -17, 150], [46, -17, -150]], surprised: [[-29, 14, 160], [29, 14, -160]],
  wink: [[-39, 26, 24], [48, -9, -158]], listening: [[-38, 28, 28], [42, -5, -118]], inhale: [[-45, 1, 96], [45, 1, -96]], exhale: [[-34, 35, 26], [34, 35, -26]],
}
// the sun's own colours, from a light day to a heavy one
export const SUN = ['#f9b52e', '#f6a333', '#f08f35', '#e77a33'], SUN_RAY = '#f8a92c', SUN_GOLD = '#ffd866'
export const INK = '#1d2320', LIGHT = '#fff4df', PEACH = '#f2c08e', MOON = '#d3d9e2', MOONLIGHT = '#f8fafd'
// at night: stars that replace the rays (angle, radius, size), specks of stardust, the moon's dark seas and its craters
export const STARS = [[-80, 50, 1], [-35, 47, 0.6], [5, 53, 0.8], [40, 48, 0.55], [80, 52, 0.9], [125, 47, 0.6], [165, 51, 0.75], [205, 48, 0.5], [245, 53, 0.85], [290, 47, 0.6]]
// sun surface: granulation cells, the bright spots of a simmering surface (deterministic so every face matches)
export const GRAIN: [number, number, number][] = (() => {
  let seed = 9; const r = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
  const out: [number, number, number][] = []
  while (out.length < 54) { const x = r() * 72 - 36, y = r() * 72 - 36; if (x * x + y * y < 34 * 34) out.push([x, y, 0.7 + r() * 1.1]) }
  return out
})()
// tiny far-off stars, fainter than the main ones
export const FAR = [[-60, -48], [48, -50], [-64, -14], [62, -2], [-34, 58], [30, 60], [-12, -64], [64, 44], [-66, 34]]
export const DUST = [[-52, -30], [53, -15], [-45, 41], [37, 47], [-9, -59], [57, 31], [-58, 8], [22, -55]]
export const MARIA = { big: [[-18, -22, 9, 5.5, -20], [15, -28, 7, 4, 15], [-25, 18, 7.5, 5, 30], [23, 20, 6, 4, -15], [3, 31, 11, 4.5, 0]], small: [[-18, -22, 10, 6.5, -20], [16, -27, 8, 5, 15], [-22, 22, 9, 6, 30]] }
export const CRATERS = { big: [[-28, -12, 4.6], [24, -25, 3.4], [-14, -31, 2.4], [31, -3, 2.2], [-31, 4, 1.8], [9, -35, 1.6], [-6, 36, 2], [27, 27, 1.6]], small: [[-28, -13, 5.5], [25, -25, 4], [24, 24, 3.5]] }
export const sparkle = (z: number) => `M0 ${-z} Q${z * 0.16} ${-z * 0.16} ${z} 0 Q${z * 0.16} ${z * 0.16} 0 ${z} Q${-z * 0.16} ${z * 0.16} ${-z} 0 Q${-z * 0.16} ${-z * 0.16} 0 ${-z} Z`
export function mix(a: string, b: string, t: number) {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
  const [x, y] = [p(a), p(b)]
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('')
}

export type FaceProps = {
  size?: number; thinking?: boolean; happy?: boolean; sad?: boolean; hover?: boolean; listening?: boolean; level?: number | null; force?: Expression
  /** wear another room's colour, such as the next room's */ page?: string
  /** skip the room arrival greeting, for faces that are part of a tool */ still?: boolean
  /** show exactly the forced face, even on heavy days (for a picker of faces) */ exact?: boolean
  /** breathe with someone: the whole face swells on the in-breath and settles on the out-breath, over s seconds */ breath?: { phase: 'in' | 'out' | 'hold' | 'rest'; s: number }
}

/** Everything both faces (drawn and 3D) agree on: which expression, which colours, how far the breath reaches. */
export function useFaceState({ thinking = false, happy = false, sad = false, hover = false, listening = false, level, force, page, still = false, breath, exact = false }: FaceProps) {
  const mood = useMood()
  const night = useTheme().theme === 'night'
  const lvl = level !== undefined ? level : mood.level
  const room = roomFor(page ?? mood.page)
  const now = performance.now()
  const flash = mood.flash && mood.flash.until > now ? mood.flash.e : null
  const arriving = !still && mood.arrived > 0 && now - mood.arrived < ARRIVAL_MS

  // heavy feelings always win; then moments; then what you are doing; then the room's greeting; then the resting face
  // the heaviest answers get a caring face rather than a mirror of the pain
  const heavy = sad || mood.crisis || (lvl !== null && lvl >= 7)
  let expr: Expression = heavy ? (mood.crisis || (lvl !== null && lvl >= 9) ? 'caring' : 'sad')
    : flash ?? (thinking ? 'thinking' : listening ? 'listening' : hover ? 'wink' : happy ? 'happy'
      : arriving ? room.e : lvl === null ? (isLate() ? 'sleepy' : 'happy') : lvl <= 3 ? 'happy' : 'calm')
  if (force && (!heavy || exact)) expr = force
  const L = LOOKS[expr]
  // when breathing with someone: full on the in-breath and the hold, small on the out-breath and the rest
  const full = breath ? breath.phase === 'in' || breath.phase === 'hold' : null
  const bt = breath ? { duration: breath.phase === 'hold' || breath.phase === 'rest' ? 0.6 : breath.s, ease: [0.37, 0, 0.63, 1] as const } : null
  const reach = full === null ? 1 : full ? 1.24 : 0.8
  const raw = tintFor(lvl) ?? room.c
  // by day Kiran is always a sun: golden on light days, warming to amber and then deep orange as things feel heavier.
  // It never takes the room's colour, so it never turns green or brown. At night it is a cool silver moon with a trace of the mood.
  const sun = lvl === null || lvl <= 3 ? SUN[0] : lvl <= 6 ? SUN[1] : lvl <= 8 ? SUN[2] : SUN[3]
  const disc = night ? mix(MOON, raw, tintFor(lvl) ? 0.32 : 0.08) : sun
  const mid = night ? mix(MOONLIGHT, disc, 0.5) : mix('#ffe38a', disc, 0.35)
  const rim = night ? mix(disc, '#4b5873', 0.35) : mix(disc, '#c4521c', 0.32)
  // the glow around it: warm sunlight by day, blue-white moonlight at night
  const glow = night ? '#cfe0ff' : '#ffc451'

  return { mood, night, lvl, room, arriving, expr, L, full, bt, reach, disc, mid, rim, glow, raw }
}
