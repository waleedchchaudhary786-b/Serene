/* Endless loops, played by the browser instead of by JavaScript.

   motion/react runs x, y, scale and rotate loops in JavaScript: sixty times a second it works out a value and writes a
   style, for every loop, on or off the screen. That work competes with scrolling. This file exports a `motion` that is
   used exactly like the original. When an element has an endless loop (`repeat: Infinity`):
   - its movement (x, y, scale, rotate, and a dot's centre and size) is handed to the browser with the same keyframes, times, easing and delay, so it
     looks the same and can run on the graphics chip;
   - whatever cannot be handed over keeps running in motion/react;
   - every loop pauses while its drawing is well off screen, and carries on when it comes back.
   Everything that is not an endless loop passes straight through. */
import { motion as base, PresenceContext } from 'motion/react'
import { createElement, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type ComponentType, type Ref, type RefObject } from 'react'

type Dict = Record<string, unknown>
const MOVES = ['x', 'y', 'scale', 'scaleX', 'scaleY', 'rotate'] as const
const isMove = (k: string) => (MOVES as readonly string[]).includes(k)
const ALIAS: Dict = { x: 'translateX', y: 'translateY' }
const rest = (k: string) => (k.startsWith('scale') ? 1 : 0)
const unit = (k: string, v: unknown) => `${ALIAS[k] ?? k}(${typeof v === 'number' ? (k === 'x' || k === 'y' ? v + 'px' : k === 'rotate' ? v + 'deg' : v) : v})`
const NAMED: Record<string, string> = { linear: 'linear', easeIn: 'ease-in', easeOut: 'ease-out', easeInOut: 'ease-in-out' }
const css = (e: unknown): string | null => typeof e === 'string' ? NAMED[e] ?? null : Array.isArray(e) && e.length === 4 && e.every((n) => typeof n === 'number') ? `cubic-bezier(${e.join(',')})` : null

type Track = { frames: Keyframe[]; timing: KeyframeAnimationOptions }
type Plan = { id: string; tracks: Track[]; origin: string; box: string; taken: string[]; size?: number }
const SAME_BACKWARDS = ['linear', 'easeInOut'] // easings that look the same played in reverse

/** Works out the browser version of a loop, or null when it has to stay with motion/react. */
function planFor(p: Dict): Plan | null {
  const src = p.animate as Dict, a: Dict = { ...src }, extra: string[] = []
  let size: number | undefined
  // a dot that swells is the same picture as a dot that scales (true while it has no outline)
  if (Array.isArray(a.r) && a.r.every((v) => typeof v === 'number') && !p.stroke && a.scale === undefined) {
    size = Math.max(...(a.r as number[])); a.scale = (a.r as number[]).map((v) => v / size!); delete a.r; extra.push('r')
  }
  // and a centre that drifts is the same as a dot that is moved
  for (const [c, m] of [['cx', 'x'], ['cy', 'y']]) if (Array.isArray(a[c]) && typeof p[c] === 'number' && a[m] === undefined && (a[c] as unknown[]).every((v) => typeof v === 'number')) {
    a[m] = (a[c] as number[]).map((v) => v - (p[c] as number)); delete a[c]; extra.push(c)
  }
  const t = p.transition as Dict, style = (p.style ?? {}) as Dict, from = (p.initial && typeof p.initial === 'object' ? p.initial : {}) as Dict
  const back = t.repeatType === 'mirror' || t.repeatType === 'reverse', along = back && Array.isArray(a.offsetDistance) ? (a.offsetDistance as string[]) : null
  const keys = Object.keys(a).filter(isMove)
  // a fade that rests between rounds: motion/react draws it itself, with the easing on each step, which the browser can copy exactly
  const fade = t.repeatDelay && !back && Array.isArray(a.opacity) && a.opacity.length > 1 && a.opacity.every((v) => typeof v === 'number') && !(p.style as Dict)?.opacity ? (a.opacity as number[]) : null
  if ((!keys.length && !along && !fade) || p.exit || p.layout || p.whileHover || p.whileTap || p.whileInView || p.drag || p.transformTemplate || p.onUpdate) return null
  if (back && (t.repeatDelay || t.times || !SAME_BACKWARDS.includes((t.ease as string) ?? 'easeInOut'))) return null
  if (t.type && t.type !== 'tween' && t.type !== 'keyframes') return null
  if ([...keys, ...(fade ? ['opacity'] : [])].some((k) => t[k] !== undefined)) return null
  // another movement set through style or left behind by `initial` would be lost, so leave those alone
  if (Object.keys(style).some((k) => (isMove(k) || /^(translate|skew|z$|rotate|transform$|transformPerspective)/.test(k)))) return null
  if (Object.keys(from).some((k) => isMove(k) && !keys.includes(k) && from[k] !== rest(k))) return null
  const ease = t.ease ?? 'easeInOut', eases = Array.isArray(ease) && typeof ease[0] !== 'number' ? null : css(ease)
  if (!eases) return null
  const lists = keys.map((k) => { const v = a[k]; return Array.isArray(v) ? v.map((x, i) => x ?? (i ? null : from[k] ?? rest(k))) : [from[k] ?? rest(k), v] })
  if (along) { if (along.length !== 2 || keys.length) return null }
  if (back) lists.forEach((l) => l.push(...l.slice(0, -1).reverse())) // there and back again, as one longer loop
  const path = along && [along[0], along[1], along[0]]
  if (lists.some((l) => l.length < 2 || l.some((x) => x === null || (typeof x !== 'number' && typeof x !== 'string')))) return null
  const n = path ? 3 : (lists[0] ?? fade!).length
  if (lists.some((l) => l.length !== n) || (fade && fade.length !== n)) return null
  const dur = ((t.duration as number) ?? 0.8) * (back ? 2000 : 1000), gap = ((t.repeatDelay as number) ?? 0) * 1000, whole = dur + gap
  const times = (t.times as number[] | undefined) ?? Array.from({ length: n }, (_, i) => i / (n - 1))
  if (times.length !== n) return null
  const order = MOVES.filter((k) => keys.includes(k)) // translate, then scale, then rotate: the order motion/react writes them in
  const at = (i: number): Keyframe => ({ ...(path && { offsetDistance: path[i] }), ...(keys.length && { transform: order.map((k) => unit(k, lists[keys.indexOf(k)][i])).join(' ') }), ...(fade && { opacity: fade[i] }) })
  const frames: Keyframe[] = times.map((o, i) => ({ offset: (o * dur) / whole, ...at(i), easing: eases }))
  if (gap || times[n - 1] < 1) frames.push({ offset: 1, ...at(n - 1) })
  if (times[0] > 0) frames.unshift({ offset: 0, ...at(0) })
  const side = (v: unknown) => (typeof v === 'number' ? v * 100 + '%' : (v as string) ?? '50%')
  return {
    // like motion/react, a loop starts over only when its values change, not when just its speed does
    id: JSON.stringify([...MOVES, 'r', 'cx', 'cy', 'offsetDistance', ...(fade ? ['opacity'] : [])].map((k) => src[k])), size, taken: [...keys.filter((k) => src[k] !== undefined), ...extra, ...(path ? ['offsetDistance'] : []), ...(fade ? ['opacity'] : [])],
    tracks: [{ frames, timing: { duration: whole, delay: ((t.delay as number) ?? 0) * 1000, iterations: Infinity, fill: 'both' } }],
    origin: (style.transformOrigin as string) ?? (style.originX !== undefined || style.originY !== undefined ? `${side(style.originX)} ${side(style.originY)}` : ''),
    box: (style.transformBox as string) ?? 'fill-box',
  }
}

/* one watcher for every loop on the page */
const seen = new WeakMap<Element, Set<(on: boolean) => void>>()
let io: IntersectionObserver | null = null
export function watch(el: Element, cb: (on: boolean) => void) {
  if (typeof IntersectionObserver === 'undefined') return () => {}
  io ??= new IntersectionObserver((es) => es.forEach((e) => seen.get(e.target)?.forEach((f) => f(e.isIntersecting))), { rootMargin: '160px' })
  let set = seen.get(el); if (!set) { seen.set(el, (set = new Set())); io.observe(el) }
  set.add(cb)
  return () => { set.delete(cb); if (!set.size) { io?.unobserve(el); seen.delete(el) } }
}
/** What to watch: the whole drawing for a part of one, and the still parent for a moving block (so it cannot move itself out of view). */
export function stage(el: Element): Element {
  let s = (el as SVGElement).ownerSVGElement ?? null
  while (s?.ownerSVGElement) s = s.ownerSVGElement
  if (s) return s
  const p = el.parentElement
  return p && p.offsetWidth && p.offsetHeight ? p : el
}
const endless = (el: Element) => el.getAnimations().filter((a) => a.timeline === document.timeline && a.effect?.getTiming().iterations === Infinity)

/* Where a sleeping value waits. It has to differ from the value it loops to, or motion/react sees no change and lets the
   loop run on unseen: "draw this line from 0 to 1, for ever" used to do that. */
const asleep = (p: Dict, k: string) => {
  const v = (p.animate as Dict)[k], t = p.transition as Dict, own = (t[k] as Dict | undefined)?.repeat ?? t.repeat
  if (Array.isArray(v)) return v[0]
  const from = p.initial && typeof p.initial === 'object' ? (p.initial as Dict)[k] : undefined
  return own === Infinity && from !== undefined && !Array.isArray(from) ? from : v
}
/** A loop can be set for the whole element, or for one value only: `transition={{ y: { repeat: Infinity } }}`. */
const goesOn = (t?: Dict) => !!t && (t.repeat === Infinity || Object.values(t).some((v) => !!v && typeof v === 'object' && (v as Dict).repeat === Infinity))
const isLoop = (p: Dict) => { const t = p.transition as Dict | undefined; return goesOn(t) && !!p.animate && typeof p.animate === 'object' && !Array.isArray(p.animate) && Object.keys(p.animate).length > 0 }

/* Inside a drawing, a fade handed to the browser is lifted onto a layer of its own, and browsers paint that layer at the
   drawing's own small size and stretch it: a face goes blurry for as long as its expression is changing. With an
   `onUpdate` present, motion/react draws the change itself, step by step at full sharpness. These are short changes, not loops. */
const PARTS = new Set(['g', 'path', 'circle', 'ellipse', 'rect', 'line', 'polygon', 'polyline', 'text', 'tspan'])
const noop = () => {}

function wrap(tag: string) {
  const inside = PARTS.has(tag)
  const Base = (base as unknown as Record<string, ComponentType<Dict>>)[tag]
  function Looping(props: Dict) {
    const own = useRef<Element | null>(null)
    // `initial={false}`, here or on the AnimatePresence around it, means "start as if already there": motion/react holds
    // such a loop still until its values first change, so until then it is left alone
    const values = JSON.stringify(props.animate ?? null), born = useContext(PresenceContext)
    const held = useRef(props.initial === false || born?.initial === false ? values : undefined)
    if (held.current !== values) held.current = undefined
    const loop = isLoop(props) && held.current === undefined
    const plan = loop && (props.transition as Dict).repeat === Infinity ? planFor(props) : null
    const [on, setOn] = useState(true)
    const outer = props.ref as Ref<Element> | undefined
    const ref = useCallback((el: Element | null) => {
      own.current = el
      if (typeof outer === 'function') return outer(el)
      if (outer) (outer as { current: Element | null }).current = el
    }, [outer])
    const a = (loop ? props.animate : {}) as Dict
    // what is left for motion/react: opacity and colours it already hands to the browser, the rest it draws itself
    const left = Object.keys(a).filter((k) => !plan?.taken.includes(k))
    const drawn = left.some((k) => k !== 'opacity') || (left.length > 0 && !!(props.transition as Dict)?.repeatDelay)

    useLayoutEffect(() => {
      const el = own.current as (HTMLElement & SVGElement) | null
      if (!el || !loop) return
      let mine: Animation[] = [], live = true, again = 0
      if (plan) {
        if (el.ownerSVGElement) { el.style.transformBox = plan.box; el.style.transformOrigin = plan.origin || '50% 50%' }
        else if (plan.origin) el.style.transformOrigin = plan.origin
        mine = plan.tracks.map((t) => el.animate(t.frames, t.timing))
      }
      const apply = () => { for (const x of new Set([...mine, ...(left.length ? endless(el) : [])])) { if (live) { if (x.playState === 'paused') x.play() } else if (x.playState === 'running') x.pause() } }
      const stop = watch(stage(el), (v) => {
        if (v === live) return // it starts out playing
        live = v; apply(); clearTimeout(again)
        if (!v) again = window.setTimeout(() => { apply(); again = window.setTimeout(apply, 2600) }, 600) // loops that motion/react started a moment later
        if (drawn) setOn(v)
      })
      return () => { stop(); clearTimeout(again); mine.forEach((x) => x.cancel()) }
    }, [loop, plan?.id, drawn]) // eslint-disable-line react-hooks/exhaustive-deps

    if (!loop) return createElement(Base, inside && !props.onUpdate ? { ...props, ref, onUpdate: noop } : { ...props, ref })
    const next: Dict = { ...props, ref }
    if (plan?.size) next.r = plan.size
    if (plan) {
      // when a still drawing starts to loop, motion/react would send the values we took over back home, on an endless loop
      next.transition = { ...(props.transition as Dict), ...Object.fromEntries(plan.taken.map((k) => [k, { duration: 0 }])) }
      next.animate = left.length ? Object.fromEntries(left.map((k) => [k, a[k]])) : undefined
      if (props.initial && typeof props.initial === 'object') next.initial = Object.fromEntries(Object.entries(props.initial as Dict).filter(([k]) => !plan.taken.includes(k)))
    }
    if (drawn && !on) { next.animate = Object.fromEntries(left.map((k) => [k, asleep(props, k)])); next.transition = { duration: 0 } }
    return createElement(Base, next)
  }
  Looping.displayName = `loop.${tag}`
  return Looping
}

const made = new Map<string, unknown>()
export const motion = new Proxy(base, {
  get(t, k: string) {
    if (typeof k !== 'string' || k === 'create' || typeof (t as unknown as Dict)[k] === 'undefined') return (t as unknown as Dict)[k]
    let c = made.get(k); if (!c) made.set(k, (c = wrap(k))); return c
  },
}) as typeof base

/** Pauses the CSS loops inside a scene while it is well off screen (the .asleep rule in index.css). No re-render. */
export function useRest(ref: RefObject<Element | null>) {
  useEffect(() => { const el = ref.current; if (!el) return; return watch(el, (on) => el.classList.toggle('asleep', !on)) }, [ref])
}
