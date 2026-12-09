import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useReducedMotion } from 'motion/react'
import { Waves, Smartphone } from 'lucide-react'
import { BuddyFace } from '../chat/Face'
import { buzz } from '../../native'
import type { Expression } from '../../services/buddyMood'

/* The 404 tank. A strip of water with the page's 4, 0 and 4 floating in it, where the 0 is Kiran.
   - Grab the browser window and shake it: the water sloshes against the walls, sprays and the numbers tumble.
   - On a phone, shake the phone (iPhones ask for permission first, from a button).
   - Anywhere, grab a number and fling it, or drag the mouse through the water. "Make a wave" does it from the keyboard.
   - Then the caption asks you to breathe out while it settles, and the numbers drift back into their places.
   The water is a row of springs (a simple wave model) drawn on a canvas in front of the numbers, so whatever is under
   the surface is tinted by it. Seabed, reeds, fish and bubbles sit on a second canvas behind them. It all pauses
   when the tank is off screen or the tab is hidden, and with reduced motion it is a still picture. */

type Body = { x: number; y: number; vx: number; vy: number; a: number; va: number; w: number; h: number; home: number; held: boolean; wet: boolean; wait: number }
type Drop = { x: number; y: number; vx: number; vy: number; r: number }
type Fish = { x: number; y: number; dir: number; sp: number; ph: number; c: number }
type Bubble = { x: number; y: number; r: number; ph: number }
type Caption = 'hint' | 'stirred' | 'still'

const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n))
// a fixed scatter of pebbles and reeds, the same every visit
const PEBBLES = [[0.06, 1.1], [0.13, 0.7], [0.21, 1.3], [0.34, 0.8], [0.47, 1], [0.58, 0.7], [0.66, 1.2], [0.79, 0.9], [0.88, 1.3], [0.95, 0.8]]
const REEDS = [[0.04, 0.9], [0.09, 0.6], [0.17, 1], [0.29, 0.55], [0.41, 0.8], [0.62, 0.65], [0.73, 1], [0.84, 0.7], [0.92, 0.95], [0.97, 0.6]]

export function Tank({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion()
  const wrap = useRef<HTMLDivElement>(null)
  const back = useRef<HTMLCanvasElement>(null)
  const front = useRef<HTMLCanvasElement>(null)
  const els = useRef<(HTMLDivElement | null)[]>([])
  const api = useRef<{ wave: () => void; listen: () => void } | null>(null)
  const [size, setSize] = useState(0)
  const [caption, setCaption] = useState<Caption>('hint')
  const [face, setFace] = useState<Expression>('curious')
  const [needsAsk, setNeedsAsk] = useState(false)
  const [coarse] = useState(() => typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches)

  useEffect(() => {
    const box = wrap.current, bc = back.current, fc = front.current
    if (!box || !bc || !fc) return
    const bx = bc.getContext('2d'), fx = fc.getContext('2d')
    if (!bx || !fx) return
    let W = 0, H = 0, rest = 0, sand = 0, N = 0, dpr = 1, col = 1, off = 0
    let h = new Float32Array(0), v = new Float32Array(0), ld = new Float32Array(0), rd = new Float32Array(0)
    const bodies: Body[] = [0, 1, 2].map((k) => ({ x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0, w: 0, h: 0, home: 0, held: false, wet: false, wait: reduce ? 0 : 10 + k * 14 }))
    let drops: Drop[] = [], bubbles: Bubble[] = []
    const fish: Fish[] = [0, 1, 2].map((k) => ({ x: 0.2 + k * 0.3, y: 0.35 + k * 0.2, dir: k % 2 ? -1 : 1, sp: 0.45 + k * 0.15, ph: k * 2, c: k }))
    let night = document.documentElement.dataset.theme === 'night'
    let t = 0, energy = 0, calmFor = 0, state: Caption = 'hint', stirredAt = 0, lastSplash = 0
    let ready = false

    // the window's own movement, to feel a shake
    let wx = window.screenX, wy = window.screenY, pvx = 0, pvy = 0
    // a phone's shake, gathered between frames
    let mx = 0, my = 0
    // the pointer
    let held = -1, px = 0, py = 0, ppx = 0, ppy = 0, pvxp = 0, pvyp = 0, inside = false

    const layout = () => {
      const r = box.getBoundingClientRect()
      const first = W === 0
      W = r.width; H = r.height
      dpr = Math.min(devicePixelRatio || 1, 1.75)
      rest = H * 0.64; sand = H * 0.075
      // the canvases only cover the water and the air just above it, where the spray goes, so less is redrawn each frame
      off = Math.max(0, Math.round(rest - Math.min(220, H * 0.36)))
      for (const c of [bc, fc]) { c.width = Math.round(W * dpr); c.height = Math.round((H - off) * dpr); c.style.top = `${off}px`; c.style.height = `${H - off}px` }
      N = Math.max(28, Math.round(W / 9)); col = W / (N - 1)
      h = new Float32Array(N); v = new Float32Array(N); ld = new Float32Array(N); rd = new Float32Array(N)
      const s = Math.min(W * 0.27, H * 0.34)
      setSize(s)
      const gap = Math.min(s * 0.86, W * 0.3)
      bodies.forEach((b, k) => {
        b.w = k === 1 ? s * 0.8 : s * 0.6; b.h = k === 1 ? s * 0.8 : s * 0.74
        b.home = W / 2 + (k - 1) * gap
        if (first || !ready) { b.x = b.home; b.y = reduce ? rest + b.h * 0.09 : -b.h; b.vx = 0; b.vy = 0; b.a = 0 }
        else b.x = clamp(b.x, b.w / 2, W - b.w / 2)
      })
      ready = true
    }

    // the surface: the springs plus a gentle swell that never quite stops
    const idle = (x: number) => (reduce ? 0 : Math.sin(x * 0.011 + t * 1.05) * 3.2 + Math.sin(x * 0.027 - t * 0.7) * 1.6)
    const hAt = (x: number) => { const f = clamp(x / col, 0, N - 1), i = Math.floor(f), j = Math.min(N - 1, i + 1), k = f - i; return h[i] * (1 - k) + h[j] * k }
    const surf = (x: number) => rest - hAt(x) - idle(x)
    const ci = (x: number) => clamp(Math.round(x / col), 0, N - 1)

    const spray = (x: number, y: number, n: number, up: number, spread = 3) => {
      for (let k = 0; k < n && drops.length < 160; k++) drops.push({ x: x + (Math.random() - 0.5) * 10, y, vx: (Math.random() - 0.5) * spread, vy: -(up * (0.5 + Math.random() * 0.7)), r: 1.2 + Math.random() * 2.2 })
    }
    const splash = (x: number, strength: number, width: number) => {
      const c = ci(x), reach = Math.max(1, Math.round(width / col / 2))
      for (let k = -reach; k <= reach; k++) { const i = c + k; if (i >= 0 && i < N) v[i] -= strength * 0.55 * (1 - Math.abs(k) / (reach + 1)) }
      spray(x, surf(x), Math.min(22, Math.round(strength * 2)), Math.min(9, strength * 0.9), 4)
      const now = performance.now()
      if (strength > 5 && now - lastSplash > 260) { lastSplash = now; buzz('tick') }
    }
    // a push from outside: ax and ay are how hard the tank was jolted, in pixels per frame per frame
    const jolt = (ax: number, ay: number) => {
      ax = clamp(ax, -40, 40); ay = clamp(ay, -40, 40)
      if (Math.abs(ax) + Math.abs(ay) < 0.6) return
      for (let i = 0; i < N; i++) {
        const side = (i / (N - 1) - 0.5) * 2
        v[i] += -side * ax * 0.32 + ay * 0.1 * (0.6 + Math.random() * 0.8)
      }
      for (const b of bodies) if (!b.held) { b.vx -= ax * 0.6; b.vy -= ay * 0.5; b.va += ax * 0.4 + (Math.random() - 0.5) * Math.abs(ay) * 0.4 }
      for (const f of fish) f.dir = ax > 0 ? -1 : ax < 0 ? 1 : f.dir
    }

    const step = () => {
      t += 1 / 60
      // the water: each column springs back to rest, loses a little energy, and passes some of its height to its neighbours
      for (let i = 0; i < N; i++) { v[i] += -0.02 * h[i] - 0.022 * v[i]; h[i] += v[i] }
      for (let p = 0; p < 4; p++) {
        for (let i = 0; i < N; i++) {
          if (i > 0) { ld[i] = 0.24 * (h[i] - h[i - 1]); v[i - 1] += ld[i] }
          if (i < N - 1) { rd[i] = 0.24 * (h[i] - h[i + 1]); v[i + 1] += rd[i] }
        }
        for (let i = 0; i < N; i++) { if (i > 0) h[i - 1] += ld[i]; if (i < N - 1) h[i + 1] += rd[i] }
      }
      const cap = rest * 0.85
      for (let i = 0; i < N; i++) { h[i] = clamp(h[i], -cap, cap); if (v[i] > 7 && Math.random() < 0.25) spray(i * col, rest - h[i], 1, v[i] * 0.7) }

      // the numbers: they fall, float about half under, ride the slope, drift home and tip with the water
      const G = 0.42
      bodies.forEach((b) => {
        if (b.wait > 0) { b.wait--; return }
        if (b.held) { b.vx = (px - b.x) * 0.3; b.vy = (py - b.y) * 0.3; b.va = (b.vx * 0.4 - b.a) * 0.1 }
        const sy = surf(b.x), s = clamp((b.y + b.h * 0.45 - sy) / (b.h * 0.9), 0, 1)
        const slope = (surf(b.x + 8) - surf(b.x - 8)) / 16
        if (!b.held) {
          b.vy += G - G * 1.75 * s
          b.vx *= 1 - 0.045 * s - 0.004; b.vy *= 1 - 0.085 * s - 0.004
          b.vx += slope * 1.1 * s
          b.vy += (-v[ci(b.x)] - b.vy) * 0.035 * s
          b.vx += (b.home - b.x) * 0.0011 * (0.3 + s)
          b.va += ((Math.atan(slope) * 180) / Math.PI * 0.8 - b.a) * 0.03 * s - b.a * 0.004
          b.va *= 0.92
        }
        // diving in makes a splash
        const wasWet = b.wet
        b.wet = s > 0.08
        if (b.wet && !wasWet && b.vy > 2.5) splash(b.x, Math.min(12, b.vy * 0.9), b.w * 0.8)
        // and moving through the water stirs it
        if (s > 0 && s < 1) { const c = ci(b.x); v[c] -= b.vy * 0.012 * s; if (c > 0) v[c - 1] += Math.abs(b.vx) * 0.008; if (c < N - 1) v[c + 1] += Math.abs(b.vx) * 0.008 }
        b.x += b.vx; b.y += b.vy; b.a = clamp(b.a + b.va, -75, 75)
        // the glass walls, the top and the sand
        const minX = b.w / 2 + 6, maxX = W - b.w / 2 - 6, minY = b.h / 2 + 4, maxY = H - sand * 0.55 - b.h / 2
        if (b.x < minX) { b.x = minX; if (b.vx < 0) { b.vx = -b.vx * 0.45; b.va += 3 } }
        if (b.x > maxX) { b.x = maxX; if (b.vx > 0) { b.vx = -b.vx * 0.45; b.va -= 3 } }
        if (b.y < minY) { b.y = minY; if (b.vy < 0) b.vy = -b.vy * 0.3 }
        if (b.y > maxY) { b.y = maxY; if (b.vy > 0) b.vy = -b.vy * 0.3 }
      })
      // the numbers knock each other aside instead of passing through
      for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) {
        const A = bodies[i], B = bodies[j], dx = B.x - A.x
        if (A.wait > 0 || B.wait > 0 || Math.abs(B.y - A.y) > (A.h + B.h) / 2 * 0.85) continue
        const ov = (A.w + B.w) / 2 * 0.9 - Math.abs(dx)
        if (ov <= 0) continue
        const sg = dx === 0 ? 1 : Math.sign(dx)
        if (!A.held) A.x -= sg * ov / 2
        if (!B.held) B.x += sg * ov / 2
        const rv = (B.vx - A.vx) * sg
        if (rv < 0) { A.vx += rv * sg * 0.5; B.vx -= rv * sg * 0.5; A.va -= 2 * sg; B.va += 2 * sg }
      }
      // spray falls back in
      drops = drops.filter((d) => {
        d.vy += 0.32; d.x += d.vx; d.y += d.vy
        if (d.vy > 0 && d.y > surf(d.x)) { const c = ci(d.x); v[c] -= d.r * 0.25; return false }
        return d.x > -10 && d.x < W + 10 && d.y < H
      })
      // fish dart about when it is rough, and amble when it is calm
      const fright = 1 + Math.min(3, energy * 1.4)
      for (const f of fish) {
        f.x += (f.dir * f.sp * fright) / Math.max(1, W)
        if (f.x < 0.05) f.dir = 1
        if (f.x > 0.95) f.dir = -1
        f.ph += 0.03 * fright
      }
      // a bubble now and then from the reeds
      if (Math.random() < 0.012 && bubbles.length < 14) { const r = REEDS[Math.floor(Math.random() * REEDS.length)]; bubbles.push({ x: r[0] * W, y: H - sand, r: 1.5 + Math.random() * 2.5, ph: Math.random() * 6 }) }
      bubbles = bubbles.filter((b) => { b.y -= 0.7 + b.r * 0.12; b.ph += 0.08; return b.y > surf(b.x) + 3 })

      // how stirred it is, for the caption, Kiran's face and the fish
      let e = 0
      for (let i = 0; i < N; i += 2) e += Math.abs(v[i]) + Math.abs(h[i]) * 0.08
      e = e / (N / 2) + bodies.reduce((s, b) => s + (Math.abs(b.vx) + Math.abs(b.vy)) * 0.05, 0)
      energy = energy * 0.9 + e * 0.1
    }

    const swell = (x: number) => surf(x)
    const path = (ctx: CanvasRenderingContext2D) => {
      ctx.beginPath(); ctx.moveTo(0, swell(0))
      for (let i = 1; i < N; i++) { const x0 = (i - 1) * col, x1 = i * col; ctx.quadraticCurveTo(x0, swell(x0), (x0 + x1) / 2, (swell(x0) + swell(x1)) / 2) }
      ctx.lineTo(W, swell(W))
    }

    const draw = () => {
      const deep = night
      // behind the numbers: sand, pebbles, reeds, fish, bubbles and the numbers' shadows
      bx.setTransform(dpr, 0, 0, dpr, 0, -off * dpr); bx.clearRect(0, off, W, H - off)
      const top = H - sand
      const sg = bx.createLinearGradient(0, top, 0, H)
      sg.addColorStop(0, deep ? '#2c3a35' : '#e6d3ae'); sg.addColorStop(1, deep ? '#1d2623' : '#d2b689')
      bx.fillStyle = sg; bx.beginPath(); bx.moveTo(0, top + 4)
      for (let x = 0; x <= W; x += 24) bx.lineTo(x, top + Math.sin(x * 0.02) * 3)
      bx.lineTo(W, H); bx.lineTo(0, H); bx.fill()
      for (const b of bodies) {
        if (b.wait > 0) continue
        const d = clamp(1 - (top - (b.y + b.h / 2)) / (H * 0.6), 0, 1)
        bx.fillStyle = `rgba(0,0,0,${0.12 * d})`; bx.beginPath(); bx.ellipse(b.x, top + 6, b.w * 0.5 * (0.6 + d * 0.4), 5, 0, 0, Math.PI * 2); bx.fill()
      }
      PEBBLES.forEach(([fxp, s], k) => { bx.fillStyle = deep ? (k % 2 ? '#3b4842' : '#46544c') : (k % 2 ? '#c4a57c' : '#b59772'); bx.beginPath(); bx.ellipse(fxp * W, top + sand * 0.45, 9 * s, 5 * s, 0, 0, Math.PI * 2); bx.fill() })
      REEDS.forEach(([fxp, s], k) => {
        const x = fxp * W, len = (rest - sand) * 0.22 * s + (H - rest) * 0.35 * s, c = ci(x)
        const sway = Math.sin(t * 0.9 + k * 1.7) * 6 + clamp(h[c] * 0.6 + v[c] * 3, -26, 26)
        bx.strokeStyle = deep ? (k % 2 ? '#3f6b5e' : '#2f5449') : (k % 2 ? '#4f7f6c' : '#2f5d50'); bx.lineWidth = 3 + (k % 3); bx.lineCap = 'round'
        bx.beginPath(); bx.moveTo(x, top + 4); bx.quadraticCurveTo(x + sway * 0.3, top - len * 0.55, x + sway, top - len); bx.stroke()
      })
      for (const f of fish) {
        const x = f.x * W, wt = rest + 30, y = wt + (top - 20 - wt) * f.y + Math.sin(f.ph) * 6, s = Math.max(0.8, Math.min(1.4, W / 900))
        bx.save(); bx.translate(x, y); bx.scale(f.dir * s, s)
        bx.fillStyle = f.c === 1 ? (deep ? '#ece6d2' : '#e8955a') : (deep ? '#d9a85e' : '#d49a4a'); bx.globalAlpha = 0.85
        bx.beginPath(); bx.ellipse(0, 0, 10, 5, 0, 0, Math.PI * 2); bx.fill()
        bx.beginPath(); bx.moveTo(-8, 0); bx.lineTo(-15, -5 + Math.sin(f.ph * 4) * 1.5); bx.lineTo(-15, 5 + Math.sin(f.ph * 4) * 1.5); bx.closePath(); bx.fill()
        bx.globalAlpha = 1; bx.fillStyle = '#1d2320'; bx.beginPath(); bx.arc(5, -1.2, 1.1, 0, Math.PI * 2); bx.fill(); bx.restore()
      }
      bx.strokeStyle = deep ? 'rgba(200,230,240,.5)' : 'rgba(255,255,255,.75)'; bx.lineWidth = 1.2
      for (const b of bubbles) { bx.beginPath(); bx.arc(b.x + Math.sin(b.ph) * 2.5, b.y, b.r, 0, Math.PI * 2); bx.stroke() }

      // in front: the water itself, its light and its spray
      fx.setTransform(dpr, 0, 0, dpr, 0, -off * dpr); fx.clearRect(0, off, W, H - off)
      path(fx); fx.lineTo(W, H); fx.lineTo(0, H); fx.closePath()
      const wg = fx.createLinearGradient(0, rest - 40, 0, H)
      wg.addColorStop(0, deep ? 'rgba(70,135,150,.34)' : 'rgba(84,160,170,.30)'); wg.addColorStop(1, deep ? 'rgba(8,36,46,.78)' : 'rgba(34,96,108,.6)')
      fx.fillStyle = wg; fx.fill()
      fx.save(); fx.clip()
      for (let k = 0; k < 5; k++) {
        const x = ((k * 0.23 + t * 0.012 * (k % 2 ? 1 : -0.6)) % 1 + 1) % 1 * (W + 200) - 100
        fx.fillStyle = `rgba(255,255,255,${deep ? 0.03 : 0.06})`; fx.beginPath()
        fx.moveTo(x, rest - 20); fx.lineTo(x + 40 + k * 8, rest - 20); fx.lineTo(x - 60, H); fx.lineTo(x - 110 - k * 6, H); fx.fill()
      }
      fx.restore()
      path(fx); fx.strokeStyle = deep ? 'rgba(190,225,235,.55)' : 'rgba(255,255,255,.85)'; fx.lineWidth = 2; fx.stroke()
      fx.save(); fx.translate(0, 7); path(fx); fx.strokeStyle = deep ? 'rgba(190,225,235,.12)' : 'rgba(255,255,255,.22)'; fx.lineWidth = 5; fx.stroke(); fx.restore()
      fx.fillStyle = deep ? 'rgba(190,225,235,.8)' : 'rgba(225,245,247,.95)'
      for (const d of drops) { fx.beginPath(); fx.arc(d.x, d.y, d.r, 0, Math.PI * 2); fx.fill() }

      // place the numbers
      bodies.forEach((b, k) => {
        const el = els.current[k]
        if (!el) return
        el.style.transform = `translate3d(${b.x - b.w / 2}px, ${b.y - b.h / 2}px, 0) rotate(${b.a}deg)`
        el.style.opacity = b.wait > 0 ? '0' : '1'
      })
    }

    const tick = () => {
      if (t < 3.5) return // the numbers' first splash is not a shake
      if (state !== 'hint' || energy > 0.9) {
        if (energy > 0.9 && state !== 'stirred') { state = 'stirred'; stirredAt = t; setCaption('stirred'); setFace('surprised') }
        if (state === 'stirred' && t - stirredAt > 1.4) setFace('calm')
        if (state === 'stirred') { calmFor = energy < 0.22 ? calmFor + 1 : 0; if (calmFor > 70) { state = 'still'; stirredAt = t; setCaption('still'); setFace('happy') } }
        if (state === 'still' && t - stirredAt > 6) { state = 'hint'; setCaption('hint'); setFace('curious') }
      }
    }

    let raf = 0, last = performance.now(), acc = 0, running = false, onScreen = true, skip = false
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      // the window moved: how sharply did it change speed?
      const nx = window.screenX, ny = window.screenY, vx = nx - wx, vy = ny - wy
      wx = nx; wy = ny
      const ax = vx - pvx, ay = vy - pvy
      pvx = vx; pvy = vy
      if (Math.abs(ax) + Math.abs(ay) > 1.5) jolt(ax * 0.8, ay * 0.8)
      if (mx || my) { jolt(mx, my); mx = 0; my = 0 }
      // the pointer stirs the water it moves through
      pvxp = px - ppx; pvyp = py - ppy; ppx = px; ppy = py
      if (inside && held < 0 && py > surf(px) - 24) {
        const c = ci(px), push = clamp(-pvyp * 0.16 - Math.abs(pvxp) * 0.045, -5, 5)
        for (let k = -2; k <= 2; k++) { const i = c + k; if (i >= 0 && i < N) v[i] += push * (1 - Math.abs(k) * 0.3) }
      }
      acc += Math.min(80, now - last); last = now
      while (acc >= 1000 / 60) { step(); acc -= 1000 / 60 }
      tick()
      // when the water is calm the swell is slow, so every other frame is enough
      skip = !skip
      if (skip && energy < 0.3 && held < 0 && drops.length === 0 && bodies.every((b) => b.wait <= 0)) return
      draw()
    }
    const run = () => {
      const go = onScreen && document.visibilityState === 'visible' && !reduce
      if (go && !running) { running = true; last = performance.now(); wx = window.screenX; wy = window.screenY; pvx = pvy = 0; raf = requestAnimationFrame(frame) }
      if (!go && running) { running = false; cancelAnimationFrame(raf) }
    }

    layout()
    if (reduce) { for (const b of bodies) b.wait = 0; draw() }
    const ro = new ResizeObserver(() => { layout(); if (reduce) draw() })
    ro.observe(box)
    const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; run() })
    io.observe(box)
    const vis = () => run()
    document.addEventListener('visibilitychange', vis)
    const mo = new MutationObserver(() => { night = document.documentElement.dataset.theme === 'night'; if (reduce) draw() })
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    run()

    // a phone being shaken. acceleration is in metres per second squared, the screen's x to the right and y up
    const motion = (e: DeviceMotionEvent) => {
      const a = e.acceleration
      if (!a || a.x == null || a.y == null) return
      if (Math.abs(a.x) + Math.abs(a.y) < 3) return
      mx += a.x * 1.1; my += -a.y * 1.1
    }
    const listen = () => addEventListener('devicemotion', motion)
    type Asker = { requestPermission?: () => Promise<string> }
    const asker = typeof DeviceMotionEvent !== 'undefined' ? (DeviceMotionEvent as unknown as Asker) : null
    // iPhones and iPads only pass motion on after a tap asks for it; other phones just send it
    const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
    if (coarse && !reduce) {
      if (ios && asker?.requestPermission) setNeedsAsk(true)
      else listen()
    }

    // grabbing and flinging the numbers, and stirring the water with the mouse
    const local = (e: PointerEvent) => { const r = box.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] as const }
    const down = (e: PointerEvent) => {
      if (reduce || (e.target as HTMLElement).closest('button')) return
      const [x, y] = local(e)
      px = ppx = x; py = ppy = y
      const k = bodies.findIndex((b) => b.wait <= 0 && Math.abs(x - b.x) < b.w * 0.6 && Math.abs(y - b.y) < b.h * 0.6)
      if (k >= 0) {
        held = k; bodies[k].held = true
        box.setPointerCapture(e.pointerId)
        buzz('tick')
        if (k === 1) setFace('surprised')
        e.preventDefault()
      } else if (e.pointerType === 'mouse' && y > surf(x) - 10) splash(x, 5, 36)
    }
    const move = (e: PointerEvent) => { const [x, y] = local(e); px = x; py = y; inside = true }
    const up = () => {
      if (held >= 0) {
        const b = bodies[held]
        b.held = false; b.vx = clamp(b.vx, -38, 38); b.vy = clamp(b.vy, -38, 38); b.va += b.vx * 0.5
        held = -1
      }
    }
    const leave = () => { inside = false }
    box.addEventListener('pointerdown', down)
    box.addEventListener('pointermove', move)
    box.addEventListener('pointerup', up)
    box.addEventListener('pointercancel', up)
    box.addEventListener('pointerleave', leave)

    api.current = {
      wave: () => { jolt(16, -4); setTimeout(() => jolt(-18, 0), 260); setTimeout(() => jolt(9, 0), 560) },
      listen: () => { asker?.requestPermission?.().then((s) => { if (s === 'granted') { listen(); setNeedsAsk(false) } }).catch(() => setNeedsAsk(false)) },
    }

    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); mo.disconnect()
      document.removeEventListener('visibilitychange', vis)
      removeEventListener('devicemotion', motion)
      box.removeEventListener('pointerdown', down); box.removeEventListener('pointermove', move)
      box.removeEventListener('pointerup', up); box.removeEventListener('pointercancel', up); box.removeEventListener('pointerleave', leave)
    }
  }, [reduce, coarse])

  const hint = coarse ? 'Shake your phone, or fling a number into the water.' : 'Grab this window and give it a shake, or fling a number into the water.'
  const line = caption === 'stirred' ? 'Now let it settle. Breathe out slowly while it does.' : caption === 'still' ? 'Still again. It usually does settle.' : hint

  return (
    <div ref={wrap} role="group" aria-label="The numbers 4 0 4 floating in water"
      className="relative h-[clamp(30rem,78svh,40rem)] select-none overflow-hidden rounded-[2rem] border border-line bg-[linear-gradient(180deg,var(--surface),color-mix(in_oklab,var(--surface)_82%,#bfdfe0))] [[data-theme=night]_&]:bg-[linear-gradient(180deg,#0f1716,#0d1a1d)] sm:h-[clamp(32rem,72svh,40rem)]"
      style={{ touchAction: 'pan-y' }}>
      {/* stars at night, still and cheap: a few soft dots that slowly breathe */}
      <div aria-hidden="true" className="nf-stars pointer-events-none absolute inset-x-0 top-0 hidden h-[62%] [[data-theme=night]_&]:block" />
      <canvas ref={back} aria-hidden="true" className="pointer-events-none absolute inset-x-0 w-full" />
      <div className="relative z-[1] px-5 pt-7 text-center sm:pt-10">{children}</div>
      {/* the numbers: two glassy 4s and Kiran as the 0 */}
      {[0, 1, 2].map((k) => (
        <div key={k} ref={(el) => { els.current[k] = el }} aria-hidden="true"
          className="absolute top-0 left-0 z-[2] grid cursor-grab place-items-center opacity-0 will-change-transform active:cursor-grabbing"
          style={{ width: k === 1 ? size * 0.8 : size * 0.6, height: k === 1 ? size * 0.8 : size * 0.74, touchAction: 'none' }}>
          {k === 1 ? <BuddyFace size={size * 0.8} force={face} still /> : (
            <span className="nf-num relative font-serif leading-none" style={{ fontSize: size, marginTop: size * -0.06 }}>
              <span aria-hidden="true" className="nf-depth absolute inset-0">4</span>
              <span className="nf-digit relative">4</span>
            </span>
          )}
        </div>
      ))}
      <canvas ref={front} aria-hidden="true" className="pointer-events-none absolute inset-x-0 z-[3] w-full" />
      {/* what to do, and then what to notice */}
      <div className="absolute inset-x-3 bottom-3 z-[4] flex flex-wrap items-end justify-between gap-2 sm:inset-x-4 sm:bottom-4">
        {!reduce && (
          <p aria-live="polite" className="inline-flex max-w-[34rem] items-center gap-2 rounded-full bg-[color-mix(in_oklab,var(--surface)_82%,transparent)] px-3.5 py-2 text-[0.82rem] text-ink backdrop-blur-sm sm:text-[0.88rem]">
            <span aria-hidden="true" className={`size-1.5 shrink-0 rounded-full ${caption === 'hint' ? 'bg-glow' : 'bg-accent'} ${caption === 'stirred' ? 'animate-pulse' : ''}`} />{line}
          </p>
        )}
        {!reduce && (
          <div className="flex gap-2">
            {needsAsk && (
              <button type="button" onClick={() => api.current?.listen()} className="btn btn-ghost !min-h-10 bg-surface/85 !px-3.5 !py-2 text-[0.85rem] backdrop-blur-sm">
                <Smartphone size={15} />Let it feel the shake
              </button>
            )}
            <button type="button" onClick={() => api.current?.wave()} className="btn btn-ghost !min-h-10 bg-surface/85 !px-3.5 !py-2 text-[0.85rem] backdrop-blur-sm">
              <Waves size={15} />Make a wave
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
