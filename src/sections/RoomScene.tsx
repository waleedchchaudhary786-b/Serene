import { useEffect, useId, useMemo, useRef, type CSSProperties } from 'react'
import { SCENES, layer, type SceneKind } from './scenes'
import { PageArt, type PageArtKind } from './PageArt'
import { whenStill } from '../utils/scroll'
import { BuddyFace } from '../components/chat/Face'

/* One idea runs through every card and page: each place on Serene is a landscape behind an arched window. On a card the
   window is small and opens as you come near; on the page itself the same landscape stands open at the top. */

/** Marks the nearest .rm-card awake once enough of it can be seen, and lets the layers lean with the mouse.
    A home card opens once and stays open, however often you scroll past it; out of sight it only holds still (data-rest). */
function useAwake(open = 0.55) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const card = ref.current?.closest<HTMLElement>('.rm-card')
    if (!card) return
    let later = () => {}
    const seen = new IntersectionObserver((e) => {
      const r = e[e.length - 1].intersectionRatio
      later()
      // a window standing on a page opens once you stop, not under your moving finger; the sliding cards open as they pass
      if (r >= open) later = open < 0.5 ? whenStill(() => { card.dataset.awake = '1' }) : (card.dataset.awake = '1', () => {})
      else if (open < 0.5 && r < 0.25) delete card.dataset.awake
      if (open >= 0.5) { if (e[e.length - 1].isIntersecting) delete card.dataset.rest; else card.dataset.rest = '' }
    }, { threshold: [0, 0.24, open, 0.7] })
    seen.observe(card)
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const b = card.getBoundingClientRect()
      card.style.setProperty('--rx', (0.5 - (e.clientX - b.left) / b.width).toFixed(3))
      card.style.setProperty('--ry', (0.5 - (e.clientY - b.top) / b.height).toFixed(3))
    }
    const rest = () => { card.style.setProperty('--rx', '0'); card.style.setProperty('--ry', '0') }
    card.addEventListener('pointermove', move); card.addEventListener('pointerleave', rest)
    return () => { later(); seen.disconnect(); card.removeEventListener('pointermove', move); card.removeEventListener('pointerleave', rest) }
  }, [open])
  return ref
}

/** The tangled thread in "understand". It is one line the whole time: every point slides from the knot to the calm wave, so it
    comes undone in front of you, and two small lights run along it once it is level. Returns its own clean-up. */
function thread(root: HTMLElement) {
  const card = root.closest<HTMLElement>('.rm-card'), lines = [...root.querySelectorAll('.rm-thread')], beads = [...root.querySelectorAll('.rm-bead')]
  if (!card || !lines.length) return
  let raf = 0, last = 0, t = 0, done = 0, odd = false
  // a phone draws the line with half the points on every other frame, which looks the same at that size
  const phone = document.documentElement.classList.contains('touch'), N = phone ? 130 : 240
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('calm')
  // where the point u (0 to 1 along the line) sits when the line is k tangled (0 level, 1 a knot)
  const at = (u: number, k: number) => {
    const m = u - 0.5, calm = 1 - k, pull = k * Math.exp(-((m / (0.15 + 0.13 * calm)) ** 2))
    const a = m * Math.PI * 17, s = calm * 4 + Math.sin(t * 0.7) * 0.22 * k, wave = 0.45 + 0.55 * calm
    return [-40 + 480 * u + pull * (44 * Math.sin(a + s) + 16 * Math.sin(2.1 * a + 0.8 - s)),
      178 - 10 * k + wave * (11 * Math.sin(u * 6.9 - t * 0.55) + 4.5 * Math.sin(u * 13.2 + t * 0.36)) + pull * (34 * Math.cos(1.35 * a + 0.4 + s) + 14 * Math.sin(1.9 * a - s))]
  }
  const draw = (k: number, quiet = false) => {
    let d = ''
    for (let i = 0; i <= N; i++) { const [x, y] = at(i / N, k); d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1) }
    lines.forEach((l) => l.setAttribute('d', d))
    beads.forEach((b, i) => {
      const u = (t / 11 + i / beads.length) % 1, [x, y] = at(u, k)
      b.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`)
      b.setAttribute('opacity', quiet ? '0' : (Math.max(0, 1 - k * 2.5) * Math.sin(Math.PI * u)).toFixed(2))
    })
  }
  const step = (now: number) => {
    raf = 0
    if (still()) { draw(0, true); return }
    odd = !odd
    if (phone && odd) { raf = requestAnimationFrame(step); return }
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now; t += dt
    done = Math.max(-0.12, Math.min(1, done + (card.dataset.awake ? dt / 4.8 : -dt / 1.8)))
    const v = Math.max(0, done); draw(1 - v * v * v * (v * (v * 6 - 15) + 10)); raf = requestAnimationFrame(step)
  }
  const seen = new IntersectionObserver((e) => {
    const on = e[e.length - 1].isIntersecting
    if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(step) } else if (!on && raf) { cancelAnimationFrame(raf); raf = 0 }
  })
  if (still()) draw(0, true); else draw(1)
  seen.observe(card)
  return () => { seen.disconnect(); cancelAnimationFrame(raf) }
}

/** The view through the window. `n` draws the room's number in the sky, as the home cards do. */
export function RoomView({ kind, n, fg, open, scene = kind }: { kind: SceneKind; n?: string; fg: string; open?: number; scene?: SceneKind }) {
  const ref = useAwake(open), id = useId().replace(/\W/g, '')
  const html = useMemo(() => {
    const [top, foot, far, near] = SCENES[scene]
    const num = n ? layer(9, `<text class="rm-num serif" x="380" y="208" text-anchor="end" stroke="${fg}">${n}</text>`) : ''
    return { __html: `<defs><linearGradient id="sky${id}" x1="0" y1="0" x2="0" y2="1"><stop offset=".2" stop-color="${top}"/><stop offset=".68" stop-color="${foot}"/></linearGradient></defs><rect x="-40" y="-40" width="480" height="400" fill="url(#sky${id})"/>${far}${num}${near}` }
  }, [scene, n, fg, id])
  useEffect(() => (kind === 'understand' && ref.current ? thread(ref.current) : undefined), [kind, html, ref])
  return (
    <span ref={ref} className="rm-view" aria-hidden="true" data-no-tr>
      <span className="rm-rim" /><span className="rm-rim rm-rim2" />
      <span className="rm-scene"><svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" dangerouslySetInnerHTML={html} /></span>
    </span>
  )
}

/** A room's landscape in a standing arch, for the top of its page and wherever else the room is offered. */
export function RoomWindow({ kind, bg, fg, scene, className = '' }: { kind: SceneKind; bg: string; fg: string; scene?: SceneKind; className?: string }) {
  return <span className={`rm-card arch ${className}`} style={{ '--rm': bg, '--on-room': fg, color: fg } as CSSProperties}><RoomView kind={kind} scene={scene} fg={fg} open={0.4} /></span>
}

const pale = (hex: string) => { const n = parseInt(hex.slice(1), 16); return 0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255) > 150 }
/** Which drawing stands in a place's window, for the places that are not one of the five rooms. */
const ART: Record<string, PageArtKind | 'companion'> = { '/companion': 'companion', '/topics': 'topics', '/sitting': 'sitting', '/programs': 'programs', '/check': 'check', '/family': 'family', '/someone': 'someone', '/care': 'care', '/helplines': 'helplines', '/mirror': 'mirror', '/progress': 'progress' }
const ROOM: Record<string, SceneKind> = { '/understand': 'understand', '/loop': 'loop', '/toolkit': 'toolkit', '/lifestyle': 'lifestyle', '/community': 'community' }

/** A quieter page's own drawing in the same arch, standing in that page's colour whatever the theme is. */
export function ArtWindow({ art, bg, fg, className = '' }: { art: PageArtKind | 'companion'; bg: string; fg: string; className?: string }) {
  const night = pale(fg)
  const ink = night
    ? { '--accent': `color-mix(in oklab, ${fg} 74%, ${bg})`, '--surface': `color-mix(in oklab, ${bg} 58%, #0b100f)`, '--glow': '#eeb866', '--peach': '#e8ae8c', '--disc': '#f2b47e', '--ink': fg }
    : { '--accent': '#2f5d50', '--surface': '#fbf4e8', '--glow': '#b5532f', '--peach': '#f9e6d0', '--disc': '#c4603f', '--ink': '#1d2320' }
  return (
    <span className={`arch arch-art ${className}`} style={{ ...ink, '--rm': bg, '--on-room': fg } as CSSProperties} aria-hidden="true">
      <span className="arch-in">{art === 'companion' ? <span className="arch-face"><BuddyFace size={150} still /></span> : <PageArt kind={art} />}</span>
    </span>
  )
}

/** The window that belongs to a place, by its address. */
export function PlaceWindow({ to, bg, fg, className }: { to: string; bg: string; fg: string; className?: string }) {
  return ROOM[to] ? <RoomWindow kind={ROOM[to]} bg={bg} fg={fg} className={className} /> : ART[to] ? <ArtWindow art={ART[to]} bg={bg} fg={fg} className={className} /> : null
}
