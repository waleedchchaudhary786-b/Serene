import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useReducedMotion } from 'motion/react'
import { Snowflake, Sun, Waves } from 'lucide-react'
import { BuddyFace } from '../chat/Face'
import { buzz } from '../../native'
import type { Expression } from '../../services/buddyMood'

/* The 404 pond. A glass tank of Serene's green water where the 4, the 0 and the 4 float like painted wooden blocks.
   Shake it and the water sloshes, waves run wall to wall, spray flies and the numbers bob, tip and tumble.
   You can shake it by moving the browser window, by shaking a phone, by grabbing the tank and swinging it, or with the wave button.
   Kiran sits low on the water like a sun setting into the sea. In December and January the pond freezes over, and shaking
   cracks the ice until it breaks into floating shards that slowly melt. A little paper boat sails you home. */

type Body = {
  kind: 'digit' | 'boat' | 'shard'
  x: number; y: number; vx: number; vy: number; a: number; va: number
  w: number; h: number; rho: number; home: number
  img?: HTMLCanvasElement; ox?: number; oy?: number
  poly?: [number, number][]; life?: number; wet?: boolean
}
type Drop = { x: number; y: number; vx: number; vy: number; r: number }
type Fish = { x: number; y: number; dir: number; speed: number; ph: number; s: number; c: string; depth: number }
type Bubble = { x: number; y: number; r: number; ph: number; pop: number }
type Flake = { x: number; y: number; r: number; ph: number; v: number }
type Crack = { pts: [number, number][]; grow: number }
type Tank = { x: number; y: number; w: number; h: number; r: number }

const G = 1900 // gravity, in px per second squared
const STEP = 1 / 60
const winterNow = () => { const m = new Date().getMonth(); return m === 11 || m === 0 }

function palette(night: boolean) {
  return night
    ? { top: 'rgba(78,138,122,0.42)', bottom: 'rgba(5,20,17,0.78)', band: 'rgba(170,215,200,0.18)', line: 'rgba(210,240,230,0.55)', air: 'rgba(127,181,163,0.05)',
        sand: '#2b3a34', sand2: '#3a4a43', pebble: ['#4b5c55', '#5e6b63', '#3f4e48'], reed: ['#2f5d50', '#3f7565', '#24483e'],
        face: ['#ece7da', '#cbc5b4'], side: ['#5d7f74', '#3e5c53'], edge: 'rgba(0,0,0,0.25)', fish: ['#d9a85e', '#c98b6b', '#e8c48a'],
        ice: 'rgba(200,225,235,0.42)', iceHi: 'rgba(235,248,255,0.7)', crack: 'rgba(240,250,255,0.85)', snow: 'rgba(240,246,250,0.9)', glint: '#ece6d2', beam: 'rgba(200,240,225,0.05)' }
    : { top: 'rgba(118,176,156,0.42)', bottom: 'rgba(24,62,52,0.66)', band: 'rgba(235,250,240,0.35)', line: 'rgba(255,255,255,0.8)', air: 'rgba(47,93,80,0.035)',
        sand: '#dcc7a3', sand2: '#cdb48b', pebble: ['#b9a382', '#a8b5a4', '#c98b6b'], reed: ['#2f5d50', '#4b7a69', '#1f4238'],
        face: ['#fdf8ef', '#ecdcc2'], side: ['#d9a27c', '#b97f5c'], edge: 'rgba(31,66,56,0.22)', fish: ['#f0a94a', '#e8955a', '#f6c56b'],
        ice: 'rgba(240,250,252,0.62)', iceHi: 'rgba(255,255,255,0.9)', crack: 'rgba(255,255,255,0.95)', snow: 'rgba(255,255,255,0.95)', glint: '#e8955a', beam: 'rgba(255,255,240,0.07)' }
}
type Pal = ReturnType<typeof palette>

// each digit is painted once, as a cream block with a warm side, and then just turned and moved
function paintDigit(ch: string, fs: number, pal: Pal) {
  const font = `600 ${fs}px 'Fraunces Variable', Georgia, serif`
  const m = document.createElement('canvas').getContext('2d')!
  m.font = font
  const tw = m.measureText(ch).width, th = fs * 0.74, depth = Math.max(6, fs * 0.09), pad = 6
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  const c = document.createElement('canvas')
  c.width = Math.ceil((tw + depth + pad * 2) * dpr); c.height = Math.ceil((th + depth + pad * 2) * dpr)
  const g = c.getContext('2d')!
  g.scale(dpr, dpr); g.font = font; g.textBaseline = 'alphabetic'
  const bx = pad, by = pad + th
  for (let k = Math.round(depth); k >= 1; k--) {
    g.fillStyle = k > depth / 2 ? pal.side[1] : pal.side[0]
    g.fillText(ch, bx + k * 0.55, by + k * 0.8)
  }
  const grad = g.createLinearGradient(0, pad, 0, by)
  grad.addColorStop(0, pal.face[0]); grad.addColorStop(1, pal.face[1])
  g.fillStyle = grad; g.fillText(ch, bx, by)
  g.lineWidth = 1; g.strokeStyle = pal.edge; g.strokeText(ch, bx, by)
  // where the face's centre sits inside the picture
  return { img: c, w: tw, h: th, ox: bx + tw / 2, oy: by - th / 2, cw: tw + depth + pad * 2, ch: th + depth + pad * 2 }
}

export default function Pond({ children }: { children?: ReactNode }) {
  const reduce = !!useReducedMotion()
  const host = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const tankEl = useRef<HTMLDivElement>(null)
  const moving = useRef<HTMLDivElement>(null)
  const boatEl = useRef<HTMLAnchorElement>(null)
  const kiranEl = useRef<HTMLDivElement>(null)
  const api = useRef<{ wave: () => void; freeze: (on: boolean) => void } | null>(null)
  const [frozen, setFrozen] = useState(false)
  const [face, setFace] = useState<Expression>('curious')
  const [device, setDevice] = useState<'desktop' | 'touch' | 'ask'>('desktop')

  useEffect(() => {
    const touch = matchMedia('(pointer: coarse)').matches
    const DM = (window as unknown as { DeviceMotionEvent?: { requestPermission?: () => Promise<string> } }).DeviceMotionEvent
    const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
    setDevice(!touch ? 'desktop' : ios && DM?.requestPermission ? 'ask' : 'touch')
  }, [])

  useEffect(() => {
    const root = host.current, cv = canvas.current, tankBox = tankEl.current
    if (!root || !cv || !tankBox) return
    const ctx = cv.getContext('2d')!
    let night = document.documentElement.dataset.theme === 'night'
    let pal = palette(night)
    let W = 0, H = 0, dpr = 1
    let T: Tank = { x: 0, y: 0, w: 0, h: 0, r: 32 }
    let level = 0, N = 0
    let h = new Float32Array(0), v = new Float32Array(0)
    let theta = 0, thetaV = 0 // the slope of the whole surface: the big slosh
    let ax = 0 // how hard the tank is being pushed sideways right now
    const bodies: Body[] = [], drops: Drop[] = [], fish: Fish[] = [], bubbles: Bubble[] = [], flakes: Flake[] = [], cracks: Crack[] = []
    let reeds: { x: number; hgt: number; ph: number; w: number; c: string }[] = []
    let pebbles: { x: number; r: number; c: string }[] = []
    let t = 0, acc = 0, last = performance.now(), raf = 0, running = false
    let ice = 0, iceTarget = 0, stress = 0, nextCrack = 0.14
    let shakeT = -1 // the wave button: a short programmed shake
    let fontsReady = false
    // the tank's own little swing when you grab it
    let off = 0, offV = 0, offY = 0, offYV = 0, grab: null | { id: number; sx: number; sy: number; px: number; py: number } = null, prevOffV = 0
    let lastBuzz = 0
    // window movement
    let sx = window.screenX, sy = window.screenY, wvx = 0, wvy = 0, wPrev = performance.now()

    const surfaceAt = (x: number) => {
      const f = Math.max(0, Math.min(N - 1, ((x - T.x - off) / T.w) * (N - 1)))
      const i = Math.floor(f), k = f - i
      const hh = h[i] * (1 - k) + (h[Math.min(N - 1, i + 1)] ?? 0) * k
      const cx = T.x + off + T.w / 2
      return level + offY + theta * (x - cx) + hh
    }
    const colOf = (x: number) => Math.max(0, Math.min(N - 1, Math.round(((x - T.x - off) / T.w) * (N - 1))))
    const poke = (x: number, amount: number, spread = 2) => {
      const c = colOf(x)
      for (let j = -spread; j <= spread; j++) { const i = c + j; if (i >= 0 && i < N) v[i] += amount * (1 - Math.abs(j) / (spread + 1)) }
    }

    const layout = () => {
      const r = root.getBoundingClientRect()
      dpr = Math.min(2, window.devicePixelRatio || 1)
      W = r.width; H = r.height
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr)
      cv.style.width = `${W}px`; cv.style.height = `${H}px`
      const oldT = T
      T = { x: tankBox.offsetLeft, y: tankBox.offsetTop, w: tankBox.offsetWidth, h: tankBox.offsetHeight, r: Math.min(34, tankBox.offsetWidth * 0.06) }
      level = T.y + T.h * 0.4
      const n = Math.max(40, Math.min(150, Math.round(T.w / 7)))
      if (n !== N) { N = n; h = new Float32Array(N); v = new Float32Array(N) }
      // sand, pebbles and reeds, laid out once per size
      let seed = 7
      const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646 }
      pebbles = Array.from({ length: Math.round(T.w / 26) }, () => ({ x: rnd() * T.w, r: 4 + rnd() * 9, c: pal.pebble[Math.floor(rnd() * 3)] }))
      const nReeds = Math.max(6, Math.round(T.w / 70))
      reeds = Array.from({ length: nReeds }, (_, k) => {
        const edge = k < nReeds / 2 ? rnd() * 0.22 : 0.78 + rnd() * 0.22
        return { x: edge * T.w, hgt: T.h * (0.25 + rnd() * 0.35), ph: rnd() * 6, w: 2 + rnd() * 3, c: pal.reed[Math.floor(rnd() * 3)] }
      })
      setupBodies(oldT.w !== T.w || !bodies.length)
      if (!fish.length) {
        for (let k = 0; k < 4; k++) fish.push({ x: T.w * (0.15 + k * 0.22), y: 0, dir: k % 2 ? -1 : 1, speed: 26 + k * 7, ph: k * 1.7, s: 9 + (k % 3) * 3, c: pal.fish[k % 3], depth: 0.35 + (k % 3) * 0.2 })
      }
    }

    const setupBodies = (fresh: boolean) => {
      const narrow = T.w < 560
      const fs = Math.round(Math.min(narrow ? T.w * 0.28 : T.w * 0.2, T.h * (narrow ? 0.42 : 0.62), 250))
      const spots = narrow ? [0.3, 0.52, 0.74] : [0.3, 0.5, 0.7]
      const digits = bodies.filter((b) => b.kind === 'digit')
      ;['4', '0', '4'].forEach((ch, k) => {
        const p = paintDigit(ch, fs, pal)
        const home = T.x + T.w * spots[k]
        const b = digits[k]
        if (b && !fresh) Object.assign(b, { img: p.img, w: p.w, h: p.h, ox: p.ox, oy: p.oy, home })
        else {
          if (b) bodies.splice(bodies.indexOf(b), 1)
          bodies.push({ kind: 'digit', x: home, y: level - p.h * 0.05 - (k === 1 ? 10 : 0), vx: 0, vy: 0, a: (k - 1) * 0.06, va: 0, w: p.w, h: p.h, rho: 0.55, home, img: p.img, ox: p.ox, oy: p.oy })
        }
      })
      if (!bodies.some((b) => b.kind === 'boat')) {
        bodies.push({ kind: 'boat', x: T.x + T.w * (narrow ? 0.1 : 0.13), y: level - 8, vx: 0, vy: 0, a: 0, va: 0, w: 66, h: 34, rho: 0.38, home: T.x + T.w * 0.13 })
      } else {
        const boat = bodies.find((b) => b.kind === 'boat')!
        boat.home = T.x + T.w * (narrow ? 0.1 : 0.13)
        if (fresh) { boat.x = boat.home; boat.y = level - 8 }
      }
    }

    // ice breaks into shards along the surface
    const shatter = () => {
      const cuts = [0]
      while (cuts[cuts.length - 1] < 1) cuts.push(Math.min(1, cuts[cuts.length - 1] + 0.035 + Math.random() * 0.05))
      const thick = 22
      for (let k = 0; k < cuts.length - 1; k++) {
        const x0 = T.x + off + cuts[k] * T.w, x1 = T.x + off + cuts[k + 1] * T.w, w = x1 - x0
        const j = () => (Math.random() - 0.5) * 10
        // an irregular slab: a jagged top and bottom edge, broken sides
        const poly: [number, number][] = [
          [-w / 2 + j(), -thick / 2 + j() * 0.3], [-w / 6 + j(), -thick / 2 - Math.random() * 4], [w / 5 + j(), -thick / 2 + j() * 0.3],
          [w / 2 + j(), -thick / 2 + Math.random() * 6], [w / 2 + j() * 0.5, thick / 2], [w / 8 + j(), thick / 2 + Math.random() * 5], [-w / 2 + j() * 0.5, thick / 2 - Math.random() * 4],
        ]
        const cx = (x0 + x1) / 2
        bodies.push({ kind: 'shard', x: cx, y: surfaceAt(cx), vx: (Math.random() - 0.5) * 260, vy: -260 - Math.random() * 520, a: 0, va: (Math.random() - 0.5) * 7, w, h: thick, rho: 0.35, home: cx, poly, life: 1 })
      }
      for (const b of bodies) if (b.kind === 'digit') { b.vy -= 380 + Math.random() * 300; b.va += (Math.random() - 0.5) * 4 }
      for (let k = 0; k < 70; k++) { const x = T.x + off + Math.random() * T.w; drops.push({ x, y: surfaceAt(x) - 2, vx: (Math.random() - 0.5) * 320, vy: -200 - Math.random() * 520, r: 1.5 + Math.random() * 2.6 }) }
      ice = 0; iceTarget = 0; stress = 0; nextCrack = 0.14; cracks.length = 0; flakes.length = 0
      setFrozen(false); setFace('joy'); buzz('done')
      setTimeout(() => setFace('curious'), 1800)
    }
    const addCrack = () => {
      const x = T.x + off + T.w * (0.08 + Math.random() * 0.84)
      const pts: [number, number][] = [[x, 0]]
      let px = x, py = 0
      const dir = Math.random() < 0.5 ? -1 : 1
      for (let k = 0; k < 7; k++) { px += dir * (14 + Math.random() * 34); py = (Math.random() - 0.5) * 14; pts.push([px, py]) }
      cracks.push({ pts, grow: 0 })
      const now = performance.now()
      if (now - lastBuzz > 120) { buzz('tick'); lastBuzz = now }
    }

    const step = () => {
      t += STEP
      // the wave button: about three quick swings
      let push = 0
      if (shakeT >= 0) {
        shakeT += STEP
        push = Math.sin(shakeT * Math.PI * 2 * 1.6) * 7000 * Math.max(0, 1 - shakeT / 1.1)
        if (shakeT > 1.1) shakeT = -1
      }
      // grabbing the tank: it follows your hand a little way and springs back when you let go
      const target = grab ? Math.max(-70, Math.min(70, (grab.px - grab.sx) * 0.35)) : 0
      const targetY = grab ? Math.max(-26, Math.min(26, (grab.py - grab.sy) * 0.18)) : 0
      offV += ((target - off) * 260 - offV * 22) * STEP; off += offV * STEP
      offYV += ((targetY - offY) * 260 - offYV * 22) * STEP; offY += offYV * STEP
      const grabAcc = (offV - prevOffV) / STEP; prevOffV = offV
      const force = ax + push + grabAcc * 7
      ax *= 0.8

      const frozenNow = ice > 0.6
      // the slosh: the surface leans the way it is pushed and swings back and forth for a while
      const g = G
      const omega = 1.5 * Math.sqrt((Math.PI * g / T.w) * Math.tanh(Math.PI * (T.y + T.h - level) / T.w))
      const want = force / g
      thetaV += (omega * omega * (want - theta) - 2 * 0.13 * omega * thetaV) * STEP
      theta += thetaV * STEP
      if (frozenNow) { thetaV *= 0.8; theta *= 0.9 }
      const room = (level - T.y - 10) / (T.w / 2), floor = (T.y + T.h - 30 - level) / (T.w / 2)
      const lim = Math.min(room, floor)
      if (Math.abs(theta) > lim) {
        // water climbs the wall and throws spray over the top
        const s = Math.sign(theta)
        if (!frozenNow) for (let k = 0; k < 3; k++) {
          const wx = s > 0 ? T.x + off + 6 : T.x + off + T.w - 6
          drops.push({ x: wx + s * Math.random() * 30, y: surfaceAt(wx), vx: s * (60 + Math.random() * 260), vy: -320 - Math.abs(thetaV) * 900 * Math.random(), r: 1.6 + Math.random() * 2.6 })
        }
        theta = s * lim; thetaV *= -0.3
      }
      // a hard swing sends waves off the walls
      if (!frozenNow && Math.abs(force) > 1200) { v[0] += force * 0.00006; v[N - 1] -= force * 0.00006 }
      if (frozenNow) {
        stress += Math.abs(force) * STEP / 26000
        if (stress >= nextCrack && stress < 1) { addCrack(); nextCrack += 0.13 }
        if (stress >= 1) shatter()
      }
      // ripples: each column springs back to level and passes some of its motion to its neighbours
      for (let i = 0; i < N; i++) { v[i] += (-0.018 * h[i] - 0.05 * v[i]); h[i] += v[i] }
      for (let pass = 0; pass < 3; pass++) for (let i = 0; i < N; i++) {
        if (i > 0) { const d = 0.2 * (h[i] - h[i - 1]); v[i - 1] += d; h[i - 1] += d * 0.5 }
        if (i < N - 1) { const d = 0.2 * (h[i] - h[i + 1]); v[i + 1] += d; h[i + 1] += d * 0.5 }
      }
      if (frozenNow) for (let i = 0; i < N; i++) { h[i] *= 0.85; v[i] *= 0.7 }
      // a breath of wind now and then, so the pond is never dead flat
      if (!frozenNow && Math.random() < 0.04) poke(T.x + off + Math.random() * T.w, (Math.random() - 0.5) * 0.9, 3)
      // spray where the surface jumps up fast
      if (!frozenNow) for (let i = 2; i < N - 2; i += 2) {
        if (v[i] < -4.5 && Math.random() < 0.35) {
          const x = T.x + off + (i / (N - 1)) * T.w
          drops.push({ x, y: surfaceAt(x) - 2, vx: (Math.random() - 0.5) * 120 + thetaV * -400, vy: v[i] * 70 - Math.random() * 120, r: 1.2 + Math.random() * 2.2 })
        }
      }

      // floating things
      for (const b of bodies) {
        if (b.kind === 'shard') { b.life! -= STEP / 7; if (b.life! <= 0) continue }
        const surf = surfaceAt(b.x)
        const slope = (surfaceAt(b.x + 8) - surfaceAt(b.x - 8)) / 16
        const ext = (Math.abs(Math.cos(b.a)) * b.h + Math.abs(Math.sin(b.a)) * b.w) / 2
        const sub = Math.max(0, Math.min(1, (b.y + ext - surf) / (2 * ext)))
        if (frozenNow && b.kind !== 'shard') { b.vx *= 0.85; b.vy *= 0.85; b.va *= 0.85; b.x += b.vx * STEP; b.y += b.vy * STEP; b.a += b.va * STEP; continue }
        b.vy += g * (1 - sub / b.rho) * STEP
        b.vx += (-force * 0.25 * (1 - sub * 0.4) + g * slope * 0.55 * sub) * STEP
        // calm water slowly sorts the numbers back into 4 0 4
        if (b.kind !== 'shard') b.vx += (b.home - b.x) * 0.7 * sub * STEP
        const drag = sub > 0 ? 1 - Math.min(0.5, 2.2 * sub * STEP) : 1 - 0.1 * STEP
        b.vx *= drag
        // damp the bob in proportion to how fast this thing would bounce, so a small light boat settles as calmly as a big 0
        const bounce = Math.sqrt(g / (b.rho * 2 * ext))
        if (sub > 0) b.vy *= 1 - Math.min(0.5, bounce * 0.9 * sub * STEP)
        // keep the angle between minus half a turn and half a turn, so an upside down number rights itself the short way
        b.a = Math.atan2(Math.sin(b.a), Math.cos(b.a))
        if (sub > 0) b.va += ((Math.atan(slope) - b.a) * 26 * sub - b.va * 3.5 * sub) * STEP
        else b.va *= 1 - 0.3 * STEP
        // splashing down
        if (!b.wet && sub > 0.05 && b.vy > 220) {
          const n = Math.min(26, Math.round(b.vy / 40))
          for (let k = 0; k < n; k++) drops.push({ x: b.x + (Math.random() - 0.5) * b.w, y: surf - 2, vx: (Math.random() - 0.5) * 300, vy: -120 - Math.random() * b.vy * 0.6, r: 1.4 + Math.random() * 2.4 })
          poke(b.x, b.vy * 0.012, 4)
          const now = performance.now()
          if (now - lastBuzz > 250 && b.vy > 420) { buzz('tick'); lastBuzz = now }
        }
        b.wet = sub > 0.05
        // bobbing things make their own small rings
        if (sub > 0 && sub < 1) poke(b.x, Math.max(-0.4, Math.min(0.4, b.vy * STEP * 0.03)), 2)
        b.x += b.vx * STEP; b.y += b.vy * STEP; b.a += b.va * STEP
        const half = Math.max(b.w, b.h) / 2 * 0.8
        const L = T.x + off + 6 + half, R = T.x + off + T.w - 6 - half
        if (b.x < L) { b.x = L; b.vx = Math.abs(b.vx) * 0.4 }
        if (b.x > R) { b.x = R; b.vx = -Math.abs(b.vx) * 0.4 }
        if (b.y - ext < 8) { b.y = 8 + ext; b.vy = Math.abs(b.vy) * 0.3 }
        const bottom = T.y + offY + T.h - 14
        if (b.y + ext > bottom) { b.y = bottom - ext; b.vy = -Math.abs(b.vy) * 0.3 }
      }
      for (let k = bodies.length - 1; k >= 0; k--) if (bodies[k].kind === 'shard' && bodies[k].life! <= 0) bodies.splice(k, 1)
      // the numbers and the boat nudge each other instead of passing through
      for (let i = 0; i < bodies.length; i++) for (let j = i + 1; j < bodies.length; j++) {
        const p = bodies[i], q = bodies[j]
        if (p.kind === 'shard' || q.kind === 'shard') continue
        if (Math.sign(q.x - p.x) !== Math.sign(q.home - p.home)) continue
        const dx = q.x - p.x, need = (p.w + q.w) / 2 * 0.86
        if (Math.abs(dx) < need && Math.abs(q.y - p.y) < (p.h + q.h) / 2 * 0.8) {
          const push2 = (need - Math.abs(dx)) / 2 * Math.sign(dx || 1)
          p.x -= push2; q.x += push2
          const avg = (p.vx + q.vx) / 2; p.vx = avg - (p.vx - avg) * 0.3; q.vx = avg - (q.vx - avg) * 0.3
        }
      }

      // spray
      for (let k = drops.length - 1; k >= 0; k--) {
        const d = drops[k]
        d.vy += g * STEP; d.x += d.vx * STEP; d.y += d.vy * STEP
        const inside = d.x > T.x + off && d.x < T.x + off + T.w
        if (inside && d.vy > 0 && d.y > surfaceAt(d.x)) { if (ice < 0.6) poke(d.x, d.r * 0.12, 1); drops.splice(k, 1); continue }
        if (d.y > H + 20 || d.x < -20 || d.x > W + 20) drops.splice(k, 1)
      }
      if (drops.length > 500) drops.splice(0, drops.length - 500)

      // fish swim, and dart when the water lurches
      const lurch = Math.min(1, Math.abs(thetaV) * 6 + Math.abs(force) / 9000)
      for (const f of fish) {
        const speed = f.speed * (frozenNow ? 0.3 : 1 + lurch * 3)
        f.x += f.dir * speed * STEP
        if (f.x < 30) { f.x = 30; f.dir = 1 } else if (f.x > T.w - 30) { f.x = T.w - 30; f.dir = -1 }
        if (Math.random() < 0.002) f.dir *= -1
        const top = level + 26, bot = T.y + T.h - 50
        f.y = top + (bot - top) * f.depth + Math.sin(t * 1.3 + f.ph) * 8
      }
      // bubbles rise from the sand
      if (Math.random() < 0.035) bubbles.push({ x: T.w * (0.1 + Math.random() * 0.8), y: T.y + T.h - 20, r: 1.5 + Math.random() * 3, ph: Math.random() * 6, pop: 0 })
      for (let k = bubbles.length - 1; k >= 0; k--) {
        const bb = bubbles[k]
        if (bb.pop > 0) { bb.pop += STEP * 3; if (bb.pop > 1) bubbles.splice(k, 1); continue }
        bb.y -= (32 + bb.r * 8) * STEP
        if (bb.y < surfaceAt(T.x + off + bb.x) + 3) { if (ice > 0.6) bubbles.splice(k, 1); else bb.pop = 0.01 }
      }
      // snow while it is frozen
      if (ice > 0.3 && flakes.length < 70 && Math.random() < 0.5) flakes.push({ x: Math.random() * W, y: -6, r: 1 + Math.random() * 2.2, ph: Math.random() * 6, v: 20 + Math.random() * 30 })
      for (let k = flakes.length - 1; k >= 0; k--) {
        const f = flakes[k]
        f.y += f.v * STEP; f.x += Math.sin(t + f.ph) * 12 * STEP
        if (f.y > H || (f.x > T.x && f.x < T.x + T.w && f.y > surfaceAt(f.x) - 6)) flakes.splice(k, 1)
      }
      // the ice creeps in from both walls over about two seconds, and thaws faster than it forms
      ice = iceTarget > ice ? Math.min(iceTarget, ice + STEP / 2) : Math.max(iceTarget, ice - STEP / 0.8)
      for (const c of cracks) c.grow = Math.min(1, c.grow + STEP * 4)
    }

    const roundRect = (x: number, y: number, w: number, hh: number, r: number) => {
      ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + hh, r); ctx.arcTo(x + w, y + hh, x, y + hh, r)
      ctx.arcTo(x, y + hh, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath()
    }
    const surfacePath = (join = false) => {
      const x0 = T.x + off
      if (join) ctx.lineTo(x0, surfaceAt(x0)); else ctx.moveTo(x0, surfaceAt(x0))
      for (let i = 1; i < N; i++) { const x = x0 + (i / (N - 1)) * T.w; ctx.lineTo(x, surfaceAt(x)) }
    }

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, W, H)
      const x0 = T.x + off, y0 = T.y + offY, bottom = y0 + T.h
      ctx.save()
      roundRect(x0, y0, T.w, T.h, T.r); ctx.clip()
      ctx.fillStyle = pal.air; ctx.fillRect(x0, y0, T.w, T.h)
      // sand and pebbles
      ctx.fillStyle = pal.sand
      ctx.beginPath(); ctx.moveTo(x0, bottom)
      for (let k = 0; k <= 24; k++) { const x = x0 + (k / 24) * T.w; ctx.lineTo(x, bottom - 22 - Math.sin(k * 0.9) * 5 - Math.sin(k * 2.3) * 2) }
      ctx.lineTo(x0 + T.w, bottom); ctx.fill()
      for (const p of pebbles) { ctx.fillStyle = p.c; ctx.beginPath(); ctx.ellipse(x0 + p.x, bottom - 14, p.r * 1.4, p.r, 0, 0, Math.PI * 2); ctx.fill() }
      // reeds lean with the water
      const lean = Math.max(-40, Math.min(40, -thetaV * 260)) * (ice > 0.6 ? 0.1 : 1)
      for (const r of reeds) {
        const sway = Math.sin(t * 0.9 + r.ph) * 7 * (ice > 0.6 ? 0.15 : 1) + lean
        ctx.strokeStyle = r.c; ctx.lineWidth = r.w; ctx.lineCap = 'round'
        ctx.beginPath(); ctx.moveTo(x0 + r.x, bottom - 16)
        ctx.quadraticCurveTo(x0 + r.x + sway * 0.4, bottom - 16 - r.hgt * 0.55, x0 + r.x + sway, bottom - 16 - r.hgt); ctx.stroke()
        ctx.beginPath(); ctx.moveTo(x0 + r.x + 3, bottom - 16)
        ctx.quadraticCurveTo(x0 + r.x + 6 + sway * 0.3, bottom - 16 - r.hgt * 0.4, x0 + r.x + 10 + sway * 0.7, bottom - 16 - r.hgt * 0.7); ctx.stroke()
      }
      // fish
      for (const f of fish) {
        const fx = x0 + f.x, fy = f.y + offY, wag = Math.sin(t * 9 + f.ph) * 0.35
        ctx.save(); ctx.translate(fx, fy); ctx.scale(f.dir, 1)
        ctx.fillStyle = f.c
        ctx.beginPath(); ctx.ellipse(0, 0, f.s, f.s * 0.48, 0, 0, Math.PI * 2); ctx.fill()
        ctx.save(); ctx.translate(-f.s * 0.9, 0); ctx.rotate(wag)
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-f.s * 0.75, -f.s * 0.5); ctx.lineTo(-f.s * 0.75, f.s * 0.5); ctx.closePath(); ctx.fill(); ctx.restore()
        ctx.fillStyle = '#1d2320'; ctx.beginPath(); ctx.arc(f.s * 0.5, -f.s * 0.1, Math.max(1.2, f.s * 0.1), 0, Math.PI * 2); ctx.fill()
        ctx.restore()
      }
      ctx.restore()

      // the floating things, drawn whole; the water then tints whatever is under the surface
      for (const b of bodies) {
        ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a)
        if (b.kind === 'digit' && b.img) {
          const cw = b.img.width / dpr, chh = b.img.height / dpr
          ctx.drawImage(b.img, -b.ox!, -b.oy!, cw, chh)
        } else if (b.kind === 'boat') {
          // a folded paper boat
          ctx.fillStyle = pal.face[0]; ctx.strokeStyle = pal.edge; ctx.lineWidth = 1
          ctx.beginPath(); ctx.moveTo(-33, -4); ctx.lineTo(33, -4); ctx.lineTo(22, 12); ctx.lineTo(-22, 12); ctx.closePath(); ctx.fill(); ctx.stroke()
          ctx.fillStyle = pal.face[1]
          ctx.beginPath(); ctx.moveTo(-14, -4); ctx.lineTo(0, -28); ctx.lineTo(14, -4); ctx.closePath(); ctx.fill(); ctx.stroke()
          ctx.fillStyle = pal.glint; ctx.beginPath(); ctx.moveTo(0, -28); ctx.lineTo(0, -40); ctx.lineTo(11, -35); ctx.closePath(); ctx.fill()
        } else if (b.kind === 'shard' && b.poly) {
          ctx.globalAlpha = Math.max(0, Math.min(1, b.life! * 1.4))
          ctx.fillStyle = pal.ice; ctx.strokeStyle = pal.iceHi; ctx.lineWidth = 1.2
          ctx.beginPath(); b.poly.forEach(([px, py], k) => (k ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.closePath(); ctx.fill(); ctx.stroke()
        }
        ctx.restore()
      }

      ctx.save()
      roundRect(x0, y0, T.w, T.h, T.r); ctx.clip()
      // the water itself
      const grad = ctx.createLinearGradient(0, level + offY - 40, 0, bottom)
      grad.addColorStop(0, pal.top); grad.addColorStop(1, pal.bottom)
      ctx.fillStyle = grad
      ctx.beginPath(); ctx.moveTo(x0, bottom + 2); surfacePath(true); ctx.lineTo(x0 + T.w, bottom + 2); ctx.closePath(); ctx.fill()
      // soft beams of light coming down through it
      ctx.save(); ctx.clip()
      ctx.fillStyle = pal.beam
      for (let k = 0; k < 3; k++) {
        const bx = x0 + T.w * (0.2 + k * 0.3) + Math.sin(t * 0.3 + k * 2) * 30
        ctx.beginPath(); ctx.moveTo(bx, level - 20); ctx.lineTo(bx + 40, level - 20); ctx.lineTo(bx + 120, bottom); ctx.lineTo(bx + 30, bottom); ctx.closePath(); ctx.fill()
      }
      ctx.restore()
      // a lighter band just under the surface, and the bright line of the surface itself
      ctx.strokeStyle = pal.band; ctx.lineWidth = 10
      ctx.beginPath(); const x00 = x0; ctx.moveTo(x00, surfaceAt(x00) + 5)
      for (let i = 1; i < N; i++) { const x = x0 + (i / (N - 1)) * T.w; ctx.lineTo(x, surfaceAt(x) + 5) }
      ctx.stroke()
      ctx.strokeStyle = pal.line; ctx.lineWidth = 2
      ctx.beginPath(); surfacePath(); ctx.stroke()
      // the sun's (or moon's) broken reflection under Kiran
      const kx = x0 + T.w * (T.w < 560 ? 0.86 : 0.82)
      ctx.strokeStyle = pal.glint; ctx.lineCap = 'round'
      for (let k = 0; k < 5; k++) {
        const yy = surfaceAt(kx) + 10 + k * 9, ww = (38 - k * 6) * (0.8 + 0.25 * Math.sin(t * 2 + k)) + Math.abs(thetaV) * 40
        ctx.globalAlpha = 0.5 - k * 0.08; ctx.lineWidth = 3 - k * 0.4
        ctx.beginPath(); ctx.moveTo(kx - ww / 2 + Math.sin(t + k) * 4, yy); ctx.lineTo(kx + ww / 2 + Math.sin(t + k) * 4, yy); ctx.stroke()
      }
      ctx.globalAlpha = 1
      // bubbles
      ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 1
      for (const bb of bubbles) {
        const bx = x0 + bb.x + Math.sin(t * 3 + bb.ph) * 3
        if (bb.pop > 0) { ctx.globalAlpha = 1 - bb.pop; ctx.beginPath(); ctx.ellipse(bx, surfaceAt(bx), bb.r + bb.pop * 10, (bb.r + bb.pop * 10) * 0.3, 0, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1 }
        else { ctx.beginPath(); ctx.arc(bx, bb.y + offY, bb.r, 0, Math.PI * 2); ctx.stroke() }
      }
      // ice: a frosted sheet that spreads in from both walls, with its cracks
      if (ice > 0.01) {
        const e = 1 - (1 - ice) * (1 - ice), reach = e * T.w / 2 + (ice >= 1 ? 2 : 0)
        ctx.save()
        ctx.beginPath(); ctx.rect(x0, y0, reach, T.h); ctx.rect(x0 + T.w - reach, y0, reach, T.h); ctx.clip()
        const s0 = surfaceAt(x0 + T.w / 2)
        const ig = ctx.createLinearGradient(0, s0 - 10, 0, s0 + 30)
        ig.addColorStop(0, pal.iceHi); ig.addColorStop(0.35, pal.ice); ig.addColorStop(1, 'rgba(255,255,255,0.05)')
        ctx.fillStyle = ig
        ctx.beginPath(); surfacePath()
        for (let i = N - 1; i >= 0; i--) { const x = x0 + (i / (N - 1)) * T.w; ctx.lineTo(x, surfaceAt(x) + 28) }
        ctx.closePath(); ctx.fill()
        // a raised white lip along the top edge of the ice
        ctx.strokeStyle = pal.iceHi; ctx.lineWidth = 3; ctx.beginPath(); surfacePath(); ctx.stroke()
        // frost speckle on top
        ctx.fillStyle = pal.iceHi
        for (let k = 0; k < T.w / 9; k++) { const x = x0 + ((k * 97.3) % T.w); ctx.globalAlpha = 0.5; ctx.fillRect(x, surfaceAt(x) - 4 + ((k * 13) % 6), 2, 2) }
        ctx.globalAlpha = 1
        ctx.strokeStyle = pal.crack; ctx.lineWidth = 1.4
        for (const c of cracks) {
          const n = Math.max(2, Math.round(c.pts.length * c.grow))
          ctx.beginPath()
          c.pts.slice(0, n).forEach(([px, py], k) => { const yy = surfaceAt(px) + 6 + py; if (k) ctx.lineTo(px, yy); else ctx.moveTo(px, yy) })
          ctx.stroke()
        }
        ctx.restore()
        // frost creeping in from the corners of the glass
        ctx.globalAlpha = Math.min(1, ice) * (night ? 0.35 : 0.6)
        for (const [cx, cy] of [[x0, y0], [x0 + T.w, y0], [x0, bottom], [x0 + T.w, bottom]]) {
          const fg = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.min(T.w, T.h) * 0.35)
          fg.addColorStop(0, 'rgba(255,255,255,0.9)'); fg.addColorStop(1, 'rgba(255,255,255,0)')
          ctx.fillStyle = fg; ctx.fillRect(x0, y0, T.w, T.h)
        }
        ctx.globalAlpha = 1
      }
      ctx.restore()

      // spray and snow can fly anywhere on the page
      ctx.fillStyle = night ? 'rgba(170,220,205,0.85)' : 'rgba(96,160,140,0.85)'
      for (const d of drops) { ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill() }
      ctx.fillStyle = pal.snow
      for (const f of flakes) { ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill() }

      // move the real link over the boat, and the tank frame with your hand
      const boat = bodies.find((b) => b.kind === 'boat')
      if (boat && boatEl.current) boatEl.current.style.transform = `translate(${boat.x - 36}px, ${boat.y - 40}px) rotate(${boat.a}rad)`
      if (moving.current) moving.current.style.transform = `translate(${off}px, ${offY}px)`
      if (kiranEl.current) kiranEl.current.style.transform = `translate(${off}px, ${offY + Math.sin(t * 1.1) * 3 + theta * T.w * 0.32}px) rotate(${Math.atan(theta) * 0.6}rad)`
    }

    // Kiran watches: surprised when the water lurches, then happy again
    let mood: Expression = 'curious', moodT = 0
    const watch = () => {
      const lurch = Math.abs(thetaV) * 8 + drops.length / 120
      const next: Expression = ice > 0.6 ? 'sleepy' : lurch > 0.9 ? 'surprised' : lurch > 0.3 ? 'joy' : 'curious'
      if (next !== mood && t - moodT > 0.6) { mood = next; moodT = t; setFace(next) }
    }

    const frame = (now: number) => {
      // how the browser window itself is being moved
      const dtw = Math.max(1, now - wPrev) / 1000; wPrev = now
      const nx = window.screenX, ny = window.screenY
      if (Math.abs(nx - sx) < 400 && Math.abs(ny - sy) < 400) {
        const nvx = (nx - sx) / dtw, nvy = (ny - sy) / dtw
        const aX = (nvx - wvx) / dtw, aY = (nvy - wvy) / dtw
        if (nx !== sx || ny !== sy || wvx || wvy) { ax += Math.max(-30000, Math.min(30000, aX * 0.55)); if (Math.abs(aY) > 4000) poke(T.x + Math.random() * T.w, Math.sign(aY) * Math.min(5, Math.abs(aY) / 6000), 8) }
        wvx = nvx * 0.6; wvy = nvy * 0.6
      }
      sx = nx; sy = ny
      acc += Math.min(0.1, (now - last) / 1000); last = now
      let n = 0
      while (acc >= STEP && n < 4) { step(); acc -= STEP; n++ }
      draw(); watch()
      if (running) raf = requestAnimationFrame(frame)
    }
    const start = () => { if (running || reduce) return; running = true; last = performance.now(); wPrev = last; sx = window.screenX; sy = window.screenY; raf = requestAnimationFrame(frame) }
    const stop = () => { running = false; cancelAnimationFrame(raf) }

    // pointer: grab the tank and swing it, or stir the water with your finger
    const inTank = (x: number, y: number) => x > T.x + off && x < T.x + off + T.w && y > T.y + offY && y < T.y + offY + T.h
    let lastP: { x: number; y: number; t: number } | null = null
    const local = (e: PointerEvent) => { const r = root.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top } }
    const down = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest('a,button')) return
      const p = local(e)
      if (!inTank(p.x, p.y)) return
      grab = { id: e.pointerId, sx: p.x, sy: p.y, px: p.x, py: p.y }
      root.setPointerCapture?.(e.pointerId)
      if (ice > 0.6) { stress += 0.04; if (stress >= nextCrack) { addCrack(); nextCrack += 0.13 } }
    }
    const move = (e: PointerEvent) => {
      const p = local(e)
      if (grab && e.pointerId === grab.id) { grab.px = p.x; grab.py = p.y }
      // stirring: moving through the water near the surface makes waves
      const now = performance.now()
      if (lastP && ice < 0.6 && p.x > T.x + off && p.x < T.x + off + T.w) {
        const s = surfaceAt(p.x), vy = (p.y - lastP.y) / Math.max(8, now - lastP.t)
        if (Math.abs(p.y - s) < 60 || grab) poke(p.x, Math.max(-4, Math.min(4, vy * 2.4)), 2)
      }
      lastP = { x: p.x, y: p.y, t: now }
    }
    const up = (e: PointerEvent) => { if (grab && e.pointerId === grab.id) grab = null }
    root.addEventListener('pointerdown', down)
    root.addEventListener('pointermove', move)
    root.addEventListener('pointerup', up)
    root.addEventListener('pointercancel', up)

    // phones: a shake is a quick swing in acceleration
    const motion = (e: DeviceMotionEvent) => {
      const a = e.acceleration
      if (!a || a.x == null) return
      const turned = Math.abs((screen.orientation?.angle ?? 0)) === 90
      const lateral = turned ? (a.y ?? 0) * (screen.orientation.angle === 90 ? -1 : 1) : a.x
      if (Math.abs(lateral) > 1.2) ax += Math.max(-30000, Math.min(30000, lateral * 700))
      if (Math.abs(a.z ?? 0) > 4) poke(T.x + Math.random() * T.w, Math.sign(a.z!) * 2.5, 6)
    }
    window.addEventListener('devicemotion', motion)

    api.current = {
      wave: () => { shakeT = 0; if (ice > 0.6) { stress += 0.3; if (stress < 1 && stress >= nextCrack) { addCrack(); nextCrack += 0.13 } } start() },
      freeze: (on: boolean) => {
        if (on) { iceTarget = 1; stress = 0; nextCrack = 0.14; cracks.length = 0; setFrozen(true) }
        else { iceTarget = 0; cracks.length = 0; flakes.length = 0; setFrozen(false); setFace('curious') }
      },
    }

    const ro = new ResizeObserver(() => { layout(); if (!running) draw() })
    ro.observe(root)
    const io = new IntersectionObserver(([en]) => (en.isIntersecting ? start() : stop()))
    io.observe(root)
    const vis = () => (document.hidden ? stop() : start())
    document.addEventListener('visibilitychange', vis)
    const theme = new MutationObserver(() => {
      night = document.documentElement.dataset.theme === 'night'; pal = palette(night)
      fish.forEach((f, k) => (f.c = pal.fish[k % 3])); layout(); if (!running) draw()
    })
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    layout(); draw()
    document.fonts?.load(`600 100px 'Fraunces Variable'`).then(() => { if (!fontsReady) { fontsReady = true; setupBodies(false); if (!running) draw() } }).catch(() => {})
    // December and January: the pond freezes over a moment after you arrive
    let winterTimer = 0
    if (winterNow() && !reduce) winterTimer = window.setTimeout(() => api.current?.freeze(true), 1400)

    return () => {
      stop(); ro.disconnect(); io.disconnect(); theme.disconnect(); clearTimeout(winterTimer)
      document.removeEventListener('visibilitychange', vis)
      window.removeEventListener('devicemotion', motion)
      root.removeEventListener('pointerdown', down); root.removeEventListener('pointermove', move)
      root.removeEventListener('pointerup', up); root.removeEventListener('pointercancel', up)
    }
  }, [reduce])

  const askMotion = async () => {
    const DM = (window as unknown as { DeviceMotionEvent?: { requestPermission?: () => Promise<string> } }).DeviceMotionEvent
    try { if ((await DM?.requestPermission?.()) === 'granted') setDevice('touch') } catch { /* the person said no, dragging still works */ }
  }

  const hint = reduce ? null : frozen ? 'Shake it to break the ice.'
    : device === 'desktop' ? 'Grab the window and shake it.'
    : device === 'touch' ? 'Shake your phone, or swing the pond.'
    : null

  return (
    <div ref={host} className="relative" style={{ touchAction: 'pan-y' }}>
      {children}
      {/* Kiran, low over the water, behind the glass */}
      <div ref={tankEl} aria-hidden="true" className="relative h-[clamp(20rem,52vh,32rem)] w-full">
        <div ref={kiranEl} className="pointer-events-none absolute right-[18%] top-[40%] max-sm:right-[14%] max-sm:top-[17%]" style={{ willChange: 'transform' }}>
          <div className="-translate-y-[58%] translate-x-1/2 max-sm:scale-[0.62]"><BuddyFace size={110} force={face} /></div>
        </div>
      </div>
      <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute left-0 top-0" />
      {/* the glass, the hint and the buttons move with the tank when you swing it */}
      <div ref={moving} className="pointer-events-none absolute inset-x-0" style={{ top: 0, height: '100%', willChange: 'transform' }}>
        <div className="absolute inset-x-0 bottom-0 h-[clamp(20rem,52vh,32rem)] rounded-[clamp(1.2rem,4vw,2.1rem)] border border-line shadow-[inset_0_1px_0_rgba(255,255,255,0.5),inset_0_-30px_60px_-40px_rgba(0,0,0,0.25)]" />
        <div className="pointer-events-auto absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
          {reduce ? <span /> : hint ? (
            <p className="inline-flex items-center gap-2 rounded-full bg-surface/85 px-3 py-1.5 font-mono text-[0.72rem] text-ink shadow-sm backdrop-blur">
              <span className="size-1.5 shrink-0 rounded-full bg-accent" />{hint}
            </p>
          ) : (
            <button type="button" onClick={askMotion} className="inline-flex items-center gap-2 rounded-full bg-surface/85 px-3 py-1.5 font-mono text-[0.72rem] text-ink shadow-sm backdrop-blur">
              <span className="size-1.5 shrink-0 rounded-full bg-accent" />Tap here, then shake your phone.
            </button>
          )}
          {!reduce && (
            <span className="flex gap-2">
              <button type="button" onClick={() => api.current?.wave()} className="inline-flex size-9 items-center justify-center rounded-full bg-surface/85 text-accent shadow-sm backdrop-blur" aria-label={frozen ? 'Knock on the ice' : 'Make a wave'} title={frozen ? 'Knock on the ice' : 'Make a wave'}>
                <Waves size={16} />
              </button>
              <button type="button" onClick={() => api.current?.freeze(!frozen)} className="inline-flex size-9 items-center justify-center rounded-full bg-surface/85 text-accent shadow-sm backdrop-blur" aria-label={frozen ? 'Let it thaw' : 'Freeze it over'} title={frozen ? 'Let it thaw' : 'Freeze it over'}>
                {frozen ? <Sun size={16} /> : <Snowflake size={16} />}
              </button>
            </span>
          )}
        </div>
      </div>
      {/* the paper boat is a real link home, carried along by the water */}
      <Link ref={boatEl} to="/" aria-label="Sail the boat home" title="Sail home"
        className="absolute left-0 top-0 block h-[3.4rem] w-[4.5rem] origin-center rounded-xl outline-offset-2" style={{ willChange: 'transform' }} />
    </div>
  )
}
