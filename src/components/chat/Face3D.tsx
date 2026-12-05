import { useEffect, useRef, useState, type ReactNode } from 'react'
import * as THREE from 'three'
import { CRATERS, DUST, INK, LIGHT, MARIA, STARS, useFaceState, type FaceProps, type Look } from './faceModel'

/* Kiran and Mahtab in real 3D, for the big faces (breathing, the way-finder, grounding).
   The same expressions as the drawn face, rebuilt as a lit ball:
   - the disc is a sphere with a glossy coat by day (a sun with fine granulation) and a dusty moon with real craters at night
   - eyes are glassy beads set into the surface, brows and mouth are raised strokes that wrap around the curve
   - the whole head turns to look at your pointer, tilts with its mood, swells and settles with the breath,
     and you can flick it to spin; it rolls back to face you
   - rays are little cones around the sun; at night they become twinkling stars
   It only runs while on screen, stops when the tab is hidden, and hands back to the drawn face if WebGL fails. */

type Shared = ReturnType<typeof useFaceState> & { breath?: FaceProps['breath'] }
const Z = new THREE.Vector3(0, 0, 1)
const deg = Math.PI / 180

export default function Face3D(props: FaceProps & { fallback: ReactNode }) {
  const st = useFaceState(props)
  const size = props.size ?? 56
  const host = useRef<HTMLDivElement>(null)
  const live = useRef<Shared>({ ...st, breath: props.breath })
  live.current = { ...st, breath: props.breath }
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!host.current) return
    let scene: ReturnType<typeof build> | null = null
    try { scene = build(host.current, live, () => setReady(true), () => setFailed(true)) } catch { setFailed(true) }
    return () => scene?.dispose()
  }, [])

  if (failed) return <>{props.fallback}</>
  return (
    <div ref={host} data-expr={st.expr} data-face="3d" aria-hidden="true"
      className={`relative block shrink-0 touch-pan-y select-none ${props.fluid ? 'aspect-square w-full' : ''}`}
      style={props.fluid ? undefined : { width: size, height: size }}>
      {/* the drawn face holds the place until the first 3D frame is ready, then fades away */}
      <span className={`pointer-events-none absolute inset-0 transition-opacity duration-500 [&>svg]:h-full [&>svg]:w-full ${ready ? 'opacity-0' : 'opacity-100'}`}>{props.fallback}</span>
    </div>
  )
}

/* ── textures, drawn once and shared by every 3D face ───────────────────────── */

let TEX: ReturnType<typeof makeTextures> | null = null
const textures = () => (TEX ??= makeTextures())

function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, color = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h
  draw(c.getContext('2d')!)
  const t = new THREE.CanvasTexture(c)
  if (color) t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}
/** A point on the face (the drawn face's units, disc radius 40) as a place on a wrapped sphere texture. */
function eq(x: number, y: number, W: number, H: number) {
  const nx = x / 40, ny = -y / 40, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))
  const lon = Math.atan2(nx, nz), lat = Math.asin(Math.max(-1, Math.min(1, ny)))
  return { u: ((Math.PI / 2 + lon) / (2 * Math.PI)) * W, v: ((Math.PI / 2 - lat) / Math.PI) * H, cos: Math.max(0.2, Math.cos(lat)) }
}
function blob(g: CanvasRenderingContext2D, u: number, v: number, rx: number, ry: number, fill: string | CanvasGradient, rot = 0) {
  g.save(); g.translate(u, v); g.rotate(rot); g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); g.fillStyle = fill; g.fill(); g.restore()
}
function seeded(seed: number) { return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646 } }

function makeTextures() {
  const W = 1024, H = 512, px = W / (2 * Math.PI) / 40, py = H / Math.PI / 40
  const crater = (g: CanvasRenderingContext2D, u: number, v: number, rx: number, ry: number, bump: boolean) => {
    const gr = g.createRadialGradient(u - rx * 0.15, v - ry * 0.15, 0, u, v, Math.max(rx, ry))
    if (bump) { gr.addColorStop(0, '#5a5a5a'); gr.addColorStop(0.7, '#6e6e6e'); gr.addColorStop(0.86, '#c4c4c4'); gr.addColorStop(1, '#808080') }
    else { gr.addColorStop(0, 'rgba(80,90,115,.34)'); gr.addColorStop(0.75, 'rgba(90,100,125,.22)'); gr.addColorStop(0.9, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)') }
    blob(g, u, v, rx, ry, gr)
  }
  const moonPaint = (bump: boolean) => (g: CanvasRenderingContext2D) => {
    g.fillStyle = bump ? '#808080' : '#ffffff'; g.fillRect(0, 0, W, H)
    const r = seeded(7)
    // fine dust all over
    for (let i = 0; i < 1800; i++) { g.fillStyle = bump ? `rgba(${r() < 0.5 ? 70 : 170},${r() < 0.5 ? 70 : 170},${r() < 0.5 ? 70 : 170},.08)` : `rgba(90,100,125,${0.02 + r() * 0.05})`; g.fillRect(r() * W, r() * H, 1 + r() * 2.5, 1 + r() * 2.5) }
    // the dark seas facing us, then more around the far side
    for (const [x, y, rx, ry, rot] of MARIA.big) { const p = eq(x, y, W, H); blob(g, p.u, p.v, (rx * px * 1.25) / p.cos, ry * py * 1.25, bump ? 'rgba(100,100,100,.55)' : 'rgba(105,116,140,.32)', rot * deg) }
    for (let i = 0; i < 9; i++) blob(g, W * (0.45 + r() * 0.5), H * (0.2 + r() * 0.6), 20 + r() * 50, 12 + r() * 30, bump ? 'rgba(100,100,100,.45)' : 'rgba(105,116,140,.26)', r() * 3)
    for (const [x, y, rr] of CRATERS.big) { const p = eq(x, y, W, H); crater(g, p.u, p.v, (rr * px * 1.5) / p.cos, rr * py * 1.5, bump) }
    for (let i = 0; i < 70; i++) { const s = 3 + r() * r() * 22; crater(g, r() * W, H * (0.08 + r() * 0.84), s, s * 0.9, bump) }
  }
  const sunPaint = (bump: boolean) => (g: CanvasRenderingContext2D) => {
    g.fillStyle = bump ? '#808080' : '#ffffff'; g.fillRect(0, 0, W, H)
    const r = seeded(11)
    // granulation: the sun's surface simmering
    for (let i = 0; i < 3400; i++) {
      const s = 2 + r() * 5
      g.fillStyle = bump ? (r() < 0.5 ? 'rgba(150,150,150,.18)' : 'rgba(100,100,100,.18)') : (r() < 0.55 ? 'rgba(255,246,228,.16)' : 'rgba(150,70,20,.05)')
      g.beginPath(); g.arc(r() * W, r() * H, s, 0, Math.PI * 2); g.fill()
    }
    for (const [x, y, rr] of [[-22, -27, 1.8], [25, -21, 1.3], [-31, -9, 1.1], [17, -33, 0.9]]) {
      const p = eq(x, y, W, H); blob(g, p.u, p.v, (rr * px * 1.6) / p.cos, rr * py * 1.6, bump ? 'rgba(90,90,90,.6)' : 'rgba(29,35,32,.12)')
    }
  }
  const radial = (stops: [number, string][]) => canvasTex(128, 128, (g) => {
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); stops.forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(0, 0, 128, 128)
  })
  const star = canvasTex(128, 128, (g) => {
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(0.25, 'rgba(223,233,255,.35)'); gr.addColorStop(1, 'rgba(223,233,255,0)')
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128)
    const z = 34, k = z * 0.16
    g.beginPath(); g.moveTo(64, 64 - z); g.quadraticCurveTo(64 + k, 64 - k, 64 + z, 64); g.quadraticCurveTo(64 + k, 64 + k, 64, 64 + z)
    g.quadraticCurveTo(64 - k, 64 + k, 64 - z, 64); g.quadraticCurveTo(64 - k, 64 - k, 64, 64 - z); g.fillStyle = '#ffffff'; g.fill()
  })
  const sunBump = canvasTex(W, H, sunPaint(true), false), moonBump = canvasTex(W, H, moonPaint(true), false)
  return {
    sun: canvasTex(W, H, sunPaint(false)), sunBump, moon: canvasTex(W, H, moonPaint(false)), moonBump,
    soft: radial([[0, 'rgba(255,255,255,1)'], [0.5, 'rgba(255,255,255,.42)'], [0.85, 'rgba(255,255,255,.06)'], [1, 'rgba(255,255,255,0)']]),
    star,
  }
}

/* ── geometry on the ball ───────────────────────────────────────────────────── */

/** A point of the drawn face (x right, y down, disc radius 40) lifted onto the sphere's surface. */
function sph(x: number, y: number, lift = 0, out = new THREE.Vector3()) {
  let nx = x / 40, ny = -y / 40
  const d = Math.hypot(nx, ny); if (d > 0.995) { nx *= 0.995 / d; ny *= 0.995 / d }
  return out.set(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))).multiplyScalar(1 + lift)
}
/** A patch that hugs the sphere: f maps (u, t) in 0..1 to a point of the drawn face. */
function patch(f: (u: number, t: number) => [number, number], lift: number, N = 24, M = 6, uv?: (u: number, t: number) => [number, number]) {
  const pos: number[] = [], uvs: number[] = [], idx: number[] = [], v = new THREE.Vector3()
  for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) {
    const u = i / N, t = j / M, [x, y] = f(u, t); sph(x, y, lift, v); pos.push(v.x, v.y, v.z)
    const [a, b] = uv ? uv(u, t) : [u, t]; uvs.push(a, b)
  }
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + 1, c = a + N + 1, d = c + 1; idx.push(a, c, b, b, c, d) }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(idx); g.computeVertexNormals()
  return g
}
const ellipse = (cx: number, cy: number, rx: number, ry: number, lift: number) =>
  patch((u, t) => [cx + rx * t * Math.cos(u * Math.PI * 2), cy + ry * t * Math.sin(u * Math.PI * 2)], lift, 28, 5,
    (u, t) => [0.5 + 0.5 * t * Math.cos(u * Math.PI * 2), 0.5 + 0.5 * t * Math.sin(u * Math.PI * 2)])

/** A raised stroke with round ends, rebuilt only when its points change. */
class Stroke {
  group = new THREE.Group()
  private tube: THREE.Mesh
  private caps: THREE.Mesh[]
  private key = ''
  private r: number
  constructor(mat: THREE.Material, r: number) {
    this.r = r
    this.tube = new THREE.Mesh(new THREE.BufferGeometry(), mat)
    const cap = new THREE.SphereGeometry(r, 12, 8)
    this.caps = [new THREE.Mesh(cap, mat), new THREE.Mesh(cap, mat)]
    this.group.add(this.tube, ...this.caps)
  }
  set(pts: THREE.Vector3[]) {
    const key = pts.map((p) => `${p.x.toFixed(3)},${p.y.toFixed(3)},${p.z.toFixed(3)}`).join('|')
    if (key === this.key) return
    this.key = key
    this.tube.geometry.dispose()
    this.tube.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 28, this.r, 8, false)
    this.caps[0].position.copy(pts[0]); this.caps[1].position.copy(pts[pts.length - 1])
  }
  dispose() { this.tube.geometry.dispose(); this.caps[0].geometry.dispose() }
}
const quad = (x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, n = 10) =>
  Array.from({ length: n + 1 }, (_, i) => { const t = i / n, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), c = t * t; return [a * x0 + b * cx + c * x1, a * y0 + b * cy + c * y1] as const })

const damp = (cur: number, to: number, k: number, dt: number) => cur + (to - cur) * (1 - Math.exp(-k * dt))
const ease = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

/* ── the scene ──────────────────────────────────────────────────────────────── */

function build(el: HTMLDivElement, live: { current: Shared }, onReady: () => void, onFail: () => void) {
  const T = textures()
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' })
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.toneMappingExposure = 1.05
  const canvas = renderer.domElement
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity .5s'
  el.appendChild(canvas)
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); onFail() })

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(20, 1, 5, 14)
  camera.position.z = 9.9
  const hemi = new THREE.HemisphereLight('#fff6ea', '#e8955a', 1.1)
  const key = new THREE.DirectionalLight('#ffffff', 2.4); key.position.set(-2.6, 3.2, 4)
  const rimL = new THREE.DirectionalLight('#ffe3c4', 2.2); rimL.position.set(3, -2.4, -2.5)
  const fill = new THREE.DirectionalLight('#ffffff', 0.5); fill.position.set(2, 0, 5)
  scene.add(hemi, key, rimL, fill)

  const disposables: { dispose(): void }[] = []
  const keep = <M extends { dispose(): void }>(m: M) => { disposables.push(m); return m }

  // the halo behind
  const haloMat = keep(new THREE.MeshBasicMaterial({ map: T.soft, transparent: true, depthWrite: false, opacity: 0.4 }))
  const halo = new THREE.Mesh(keep(new THREE.PlaneGeometry(2.9, 2.9)), haloMat); halo.position.z = -1.4
  scene.add(halo)

  // rays: alternating long and short cones, and a ring of beads turning the other way
  const rayMat = keep(new THREE.MeshStandardMaterial({ color: '#e8955a', emissive: '#e8955a', emissiveIntensity: 0.55, roughness: 0.5, transparent: true }))
  const rays = new THREE.Group(), rayTurn = new THREE.Group(), beads = new THREE.Group()
  const longCone = keep(new THREE.ConeGeometry(0.085, 0.3, 16)), shortCone = keep(new THREE.ConeGeometry(0.066, 0.19, 16)), bead = keep(new THREE.SphereGeometry(1, 12, 8))
  for (let i = 0; i < 12; i++) {
    const long = i % 2 === 0, a = i * 30 * deg, r = long ? 1.245 : 1.18
    const m = new THREE.Mesh(long ? longCone : shortCone, rayMat)
    m.position.set(Math.sin(a) * r, Math.cos(a) * r, 0); m.rotation.z = -a
    rayTurn.add(m)
    const b = (i + 0.5) / 12 * Math.PI * 2, bm = new THREE.Mesh(bead, rayMat)
    bm.position.set(Math.cos(b) * 1.19, Math.sin(b) * 1.19, 0); bm.scale.setScalar(i % 3 === 0 ? 0.042 : 0.028)
    beads.add(bm)
  }
  rays.add(rayTurn, beads); scene.add(rays)

  // the dotted ring the room's light travels round
  const ringMat = keep(new THREE.MeshBasicMaterial({ color: '#e8955a', transparent: true, opacity: 0.5 }))
  const ring = new THREE.InstancedMesh(bead, ringMat, 56), mtx = new THREE.Matrix4()
  for (let i = 0; i < 56; i++) { const a = (i / 56) * Math.PI * 2; mtx.compose(new THREE.Vector3(Math.cos(a) * 1.43, Math.sin(a) * 1.43, -0.2), new THREE.Quaternion(), new THREE.Vector3(0.011, 0.011, 0.011)); ring.setMatrixAt(i, mtx) }
  const traveller = new THREE.Mesh(bead, keep(new THREE.MeshBasicMaterial({ color: '#e8955a', transparent: true, opacity: 0.9 })))
  traveller.scale.setScalar(0.05)
  const travGlow = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map: T.soft, color: '#e8955a', transparent: true, opacity: 0.35, depthWrite: false })))
  travGlow.scale.setScalar(0.3)
  const ringG = new THREE.Group(); ringG.add(ring, traveller, travGlow); scene.add(ringG)

  // at night: stars and stardust in place of the rays
  const stars = new THREE.Group()
  const starSprites = STARS.map(([d, r, k]) => {
    const s = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map: T.star, transparent: true, depthWrite: false, opacity: 0 })))
    const a = d * deg; s.position.set(Math.cos(a) * r / 40, -Math.sin(a) * r / 40, 0.1); s.userData.k = k; s.scale.setScalar(0.34 * k)
    stars.add(s); return s
  })
  const dust = DUST.map(([x, y]) => { const s = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map: T.soft, color: '#eef3ff', transparent: true, depthWrite: false, opacity: 0 }))); s.position.set(x / 40, -y / 40, 0.1); s.scale.setScalar(0.06); stars.add(s); return s })
  scene.add(stars)

  // the head: the ball and everything on its face
  const head = new THREE.Group(); scene.add(head)
  const skin = keep(new THREE.MeshPhysicalMaterial({ color: '#e8955a', map: T.sun, bumpMap: T.sunBump, bumpScale: 1.2, roughness: 0.55, clearcoat: 0.55, clearcoatRoughness: 0.4, sheen: 0.4, sheenColor: new THREE.Color('#fff1dc'), emissive: '#e8955a', emissiveIntensity: 0.16 }))
  const ball = new THREE.Mesh(keep(new THREE.SphereGeometry(1, 96, 64)), skin); head.add(ball)

  const inkMat = keep(new THREE.MeshPhysicalMaterial({ color: INK, roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.2, transparent: true }))
  const eyeMat = keep(new THREE.MeshPhysicalMaterial({ color: '#141a17', roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.05 }))
  const shineMat = keep(new THREE.MeshBasicMaterial({ color: '#fff8ec' }))
  const blushMat = keep(new THREE.MeshBasicMaterial({ color: '#e8806a', map: T.soft, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }))
  const darkMat = keep(new THREE.MeshStandardMaterial({ color: '#2a1612', roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2, transparent: true }))
  const tongueMat = keep(new THREE.MeshStandardMaterial({ color: '#e8806a', roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -4, transparent: true }))
  const waterMat = keep(new THREE.MeshStandardMaterial({ color: '#e8955a', roughness: 0.3, metalness: 0.1, transparent: true, opacity: 0.3, polygonOffset: true, polygonOffsetFactor: -1, depthWrite: false }))
  const lineMat = keep(new THREE.MeshStandardMaterial({ color: INK, roughness: 0.4, transparent: true, opacity: 0.2 }))
  const glintMat = keep(new THREE.MeshBasicMaterial({ color: LIGHT, transparent: true, opacity: 0.8 }))

  // still water over the lower part of the sun, with its ripples and glints, like the logo
  const water = new THREE.Group(); head.add(water)
  const band = keep(patch((u, t) => { const w = Math.sqrt(1600 - 484), x = -w + 2 * w * u; return [x, 22 + t * (Math.sqrt(1600 - x * x) - 22)] }, 0.004, 28, 6))
  water.add(new THREE.Mesh(band, waterMat))
  const ripples = [[24, 56], [30, 42], [35, 28]].map(([y, w]) => { const s = new Stroke(lineMat, 0.019); s.set(quad(-w / 2, y, 0, y, w / 2, y).map(([x, yy]) => sph(x, yy, 0.012))); water.add(s.group); return s })
  const glints = [[27, 10], [32.5, 6], [37, 3]].map(([y, w]) => { const s = new Stroke(glintMat, 0.017); s.set(quad(-w / 2, y, 0, y, w / 2, y).map(([x, yy]) => sph(x, yy, 0.02))); water.add(s.group); return s })

  const cheeks = [-1, 1].map((s) => { const m = new THREE.Mesh(keep(ellipse(s * 22, 6, 9, 5.4, 0.006)), blushMat); head.add(m); return m })

  const brows = [-1, 1].map(() => { const g = new THREE.Group(); const st = new Stroke(inkMat, 0.032); st.set([new THREE.Vector3(-0.118, 0, 0), new THREE.Vector3(0, 0.004, 0), new THREE.Vector3(0.118, 0, 0)]); g.add(st.group); head.add(g); return { g, st } })

  const eyes = [-1, 1].map(() => {
    const g = new THREE.Group(), open = new THREE.Group()
    const ball = new THREE.Mesh(keep(new THREE.SphereGeometry(1, 28, 20)), eyeMat); ball.scale.set(4.4 / 40, 5.6 / 40, 2.6 / 40)
    const shine = new THREE.Mesh(bead, shineMat); shine.scale.setScalar(1.6 / 40); shine.position.set(1.6 / 40, 2.2 / 40, 2.2 / 40)
    const shine2 = new THREE.Mesh(bead, shineMat); shine2.scale.setScalar(0.8 / 40); shine2.position.set(-1.6 / 40, -2.2 / 40, 2.3 / 40)
    open.add(ball, shine, shine2)
    const arc = new Stroke(inkMat, 0.034); arc.set(quad(-5.2, 1.2, 0, -5.2, 5.2, 1.2).map(([x, y]) => new THREE.Vector3(x / 40, -y / 40, 0.012)))
    g.add(open, arc.group); head.add(g)
    return { g, open, arc }
  })

  const mouthLine = new Stroke(inkMat, 0.034); head.add(mouthLine.group)
  const openMouth = new THREE.Group(); head.add(openMouth)
  openMouth.add(new THREE.Mesh(keep(patch((u, t) => [-10 + 20 * u, 9 + t * 32 * u * (1 - u)], 0.006, 24, 6)), darkMat))
  openMouth.add(new THREE.Mesh(keep(ellipse(0, 17.5, 4.5, 2.6, 0.01)), tongueMat))
  const oMouth = new THREE.Mesh(keep(new THREE.SphereGeometry(1, 24, 16)), darkMat)
  head.add(oMouth)

  /* ── state that eases towards whatever the face should be doing ── */
  const L0 = live.current.L
  const cur = { lid: L0.lid, slant: L0.slant, eye: L0.eye, cl: L0.arc ? 1 : 0, cr: L0.arc === 2 ? 1 : 0, b: [...L0.brow], m0: L0.m[0], m1: L0.m[1], cheek: L0.cheek, rays: L0.rays, tilt: L0.tilt, up: L0.up,
    line: L0.mouth === 'line' ? 1 : 0, open: L0.mouth === 'open' ? 1 : 0, o: L0.mouth === 'o' || L0.mouth === 'small-o' ? 1 : 0, orx: L0.mouth === 'o' ? 4.6 : 2.8, ory: L0.mouth === 'o' ? 5.8 : 3.4,
    night: live.current.night ? 1 : 0, sad: live.current.expr === 'sad' ? 1 : 0 }
  const col = { disc: new THREE.Color(live.current.disc), room: new THREE.Color(live.current.room.c), glow: new THREE.Color(live.current.glow) }
  const tmpC = new THREE.Color()
  // the breath: a tween from wherever the ball is to full or small, over the breath's own length
  const br = { v: 1, from: 1, to: 1, t0: 0, dur: 1, phase: '' as string }
  let gx = 0, gy = 0, tx = 0, ty = 0, spin = 0, spinV = 0, dragging = false, lastX = 0, blinkUntil = 0, nextBlink = performance.now() + 2500
  let px = innerWidth / 2, py = innerHeight / 2

  const onMove = (e: PointerEvent) => { px = e.clientX; py = e.clientY; if (dragging) { spinV = (e.clientX - lastX) * 0.012; spin += spinV; lastX = e.clientX } }
  const onDown = (e: PointerEvent) => { dragging = true; lastX = e.clientX; el.setPointerCapture?.(e.pointerId) }
  const onUp = () => { dragging = false }
  addEventListener('pointermove', onMove, { passive: true }); addEventListener('pointerdown', onMove, { passive: true })
  el.addEventListener('pointerdown', onDown); addEventListener('pointerup', onUp); addEventListener('pointercancel', onUp)
  const wander = setInterval(() => { if (document.documentElement.classList.contains('touch') && !dragging) { px = Math.random() * innerWidth; py = Math.random() * innerHeight * 0.8 } }, 3600)

  const resize = () => { const w = el.clientWidth || 1; renderer.setSize(w, w, false) }
  const ro = new ResizeObserver(resize); ro.observe(el); resize()

  let visible = true, raf = 0, last = performance.now(), first = true
  const touch = document.documentElement.classList.contains('touch')
  const io = new IntersectionObserver((e) => { visible = e.some((x) => x.isIntersecting); kick() }); io.observe(el)
  const onVis = () => kick(); document.addEventListener('visibilitychange', onVis)
  function kick() { if (!raf && visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame) } }

  const v3 = new THREE.Vector3(), place = (o: THREE.Object3D, x: number, y: number, lift: number) => { sph(x, y, lift, v3); o.position.copy(v3); o.quaternion.setFromUnitVectors(Z, v3.clone().normalize()) }

  function frame(now: number) {
    raf = 0
    if (!visible || document.hidden) return
    // on phones 30 frames a second is plenty for a slow, calm face, and it keeps the battery cool
    if (touch && now - last < 30) { raf = requestAnimationFrame(frame); return }
    const dt = Math.min(0.05, (now - last) / 1000); last = now
    const S = live.current, L: Look = S.L
    const k = 13

    // expression
    const blink = now < blinkUntil
    if (now > nextBlink) { blinkUntil = now + 130; nextBlink = now + 2400 + Math.random() * 4000 }
    cur.lid = damp(cur.lid, L.lid, k, dt); cur.slant = damp(cur.slant, L.slant, k, dt); cur.eye = damp(cur.eye, L.eye, k, dt)
    cur.cl = damp(cur.cl, L.arc ? 1 : 0, 18, dt); cur.cr = damp(cur.cr, L.arc === 2 ? 1 : 0, 18, dt)
    for (let i = 0; i < 4; i++) cur.b[i] = damp(cur.b[i], L.brow[i], k, dt)
    cur.m0 = damp(cur.m0, L.m[0], k, dt); cur.m1 = damp(cur.m1, L.m[1], k, dt)
    cur.cheek = damp(cur.cheek, L.cheek, 6, dt); cur.rays = damp(cur.rays, L.rays, k, dt); cur.tilt = damp(cur.tilt, L.tilt, 8, dt); cur.up = damp(cur.up, L.up, k, dt)
    cur.line = damp(cur.line, L.mouth === 'line' ? 1 : 0, 16, dt); cur.open = damp(cur.open, L.mouth === 'open' ? 1 : 0, 16, dt)
    cur.o = damp(cur.o, L.mouth === 'o' || L.mouth === 'small-o' ? 1 : 0, 16, dt)
    cur.orx = damp(cur.orx, L.mouth === 'o' ? 4.6 : 2.8, k, dt); cur.ory = damp(cur.ory, L.mouth === 'o' ? 5.8 : 3.4, k, dt)
    cur.night = damp(cur.night, S.night ? 1 : 0, 4, dt); cur.sad = damp(cur.sad, S.expr === 'sad' ? 1 : 0, 6, dt)
    const N = cur.night

    // breath
    const want = S.full === null ? 1 : S.full ? 1.12 : 0.88
    const phase = S.breath ? `${S.breath.phase}${S.breath.s}${S.full}` : 'idle'
    if (phase !== br.phase || want !== br.to) { br.phase = phase; br.from = br.v; br.to = want; br.t0 = now; br.dur = (S.bt?.duration ?? 0.8) * 1000 }
    br.v = br.from + (br.to - br.from) * ease((now - br.t0) / br.dur)
    const idle = S.full === null ? 1 + Math.sin(now / 1000 * (S.expr === 'joy' ? 7 : 0.63)) * (S.expr === 'joy' ? 0.03 : 0.015) : 1
    const swell = br.v * idle

    // look at the pointer, unless being spun
    const r = el.getBoundingClientRect()
    const dx = px - (r.left + r.width / 2), dy = py - (r.top + r.height / 2), d = Math.hypot(dx, dy) || 1, f = Math.min(1, d / 260)
    tx = (dx / d) * f * 0.42; ty = (dy / d) * f * 0.3
    gx = damp(gx, tx, 6, dt); gy = damp(gy, ty, 6, dt)
    if (!dragging) { spinV *= Math.exp(-2.2 * dt); spin += spinV; const home = Math.round(spin / (Math.PI * 2)) * Math.PI * 2; if (Math.abs(spinV) < 0.02) spin = damp(spin, home, 4, dt) }
    head.rotation.set(gy, gx + spin, -cur.tilt * deg)
    head.scale.setScalar(swell)

    // colours ease between rooms, moods and night
    col.disc.lerp(tmpC.set(S.disc), 1 - Math.exp(-4 * dt)); col.room.lerp(tmpC.set(S.room.c), 1 - Math.exp(-4 * dt)); col.glow.lerp(tmpC.set(S.glow), 1 - Math.exp(-4 * dt))
    skin.color.copy(col.disc)
    skin.emissive.copy(col.disc).lerp(tmpC.set('#cfd8ea'), N); skin.emissiveIntensity = 0.16 - N * 0.06
    const moon = N > 0.5
    if ((skin.map === T.moon) !== moon) { skin.map = moon ? T.moon : T.sun; skin.bumpMap = moon ? T.moonBump : T.sunBump; skin.needsUpdate = true }
    skin.bumpScale = moon ? 3 : 1.2; skin.roughness = 0.55 + N * 0.4; skin.clearcoat = 0.55 * (1 - N); skin.sheen = 0.4 * (1 - N)
    hemi.groundColor.copy(col.room).lerp(tmpC.set('#3a4560'), N); hemi.color.set('#fff6ea').lerp(tmpC.set('#dfe7ff'), N)
    rimL.color.set('#ffe3c4').lerp(tmpC.set('#bcd2ff'), N); rimL.intensity = 2.2 + N * 1.4
    rayMat.color.copy(col.room); rayMat.emissive.copy(col.room); rayMat.opacity = (1 - N) * (1 - cur.sad * 0.6)
    ringMat.color.copy(col.room).lerp(tmpC.set('#c8d6f2'), N); ringMat.opacity = 0.5 - N * 0.2
    ;(traveller.material as THREE.MeshBasicMaterial).color.copy(ringMat.color); travGlow.material.color.copy(ringMat.color)
    haloMat.color.copy(col.glow); waterMat.color.copy(col.room)
    blushMat.color.set('#e8806a').lerp(tmpC.set('#d99aae'), N); blushMat.opacity = Math.min(1, cur.cheek * (1 - N * 0.2) * 1.6)
    water.visible = N < 0.98; waterMat.opacity = 0.3 * (1 - N); lineMat.opacity = 0.2 * (1 - N); glintMat.opacity = (0.35 + 0.3 * Math.sin(now / 900)) * (1 - N)
    ripples.forEach((s, i) => { s.group.position.x = Math.sin(now / (1000 * (6 + i * 1.5)) * Math.PI * 2) * 0.05 * (i % 2 ? -1 : 1) })
    glints.forEach((s, i) => { s.group.scale.x = 0.9 + 0.15 * Math.sin(now / ((3 + i) * 1000) * Math.PI * 2 + i) })

    // rays, ring, halo and stars
    rays.visible = N < 0.98
    // the rays always stay outside the ball: they reach further on the in-breath and draw in a little on the out-breath
    const rayReach = S.full === null ? 1 : S.full ? 1.08 : 0.97
    rays.scale.setScalar(swell * (0.86 + 0.14 * cur.rays) * rayReach)
    rayTurn.rotation.z -= dt * (S.arriving ? 1 : 0.13); beads.rotation.z += dt * 0.09
    ringG.rotation.z += dt * (S.expr === 'thinking' ? 1.5 : 0.3)
    traveller.position.set(0, 1.43, -0.2); travGlow.position.copy(traveller.position)
    halo.scale.setScalar(S.full === null ? 1 + Math.sin(now / 955) * 0.035 : 0.85 + (swell - 0.88) * 1.8)
    haloMat.opacity = (0.34 + N * 0.12) * (S.full === false ? 0.7 : 1)
    stars.visible = N > 0.02
    stars.scale.setScalar((0.75 + 0.25 * N) * swell * (0.86 + 0.14 * cur.rays) * rayReach)
    starSprites.forEach((s, i) => { const tw = 0.5 + 0.5 * Math.sin(now / ((2.2 + (i % 4) * 0.7) * 1000) * Math.PI * 2 + i); s.material.opacity = N * (0.45 + 0.55 * tw); s.scale.setScalar(0.34 * s.userData.k * (0.8 + 0.35 * tw)) })
    dust.forEach((s, i) => { s.material.opacity = N * (0.2 + 0.7 * (0.5 + 0.5 * Math.sin(now / ((3 + (i % 3)) * 1000) * Math.PI * 2 + i * 0.5))) })

    // the face: everything placed on the ball, following a little of the gaze like the drawn eyes do
    const fx = gx * 4, fy = gy * 4
    ;[-1, 1].forEach((s, i) => {
      const e = eyes[i], closed = i === 0 ? cur.cl : cur.cr
      place(e.g, s * 13 + fx, -5 + cur.up + fy, 0.004)
      e.g.rotateZ(-cur.slant * s * 0.6 * deg)
      // the lid: everything above its edge is hidden, so a lower lid makes a shorter eye whose top comes down
      const open = Math.max(0.02, Math.min(1, (5.6 - (blink ? 7 : cur.lid)) / 11.2 + 0.08))
      e.open.scale.set(cur.eye * (1 - closed), cur.eye * open * (1 - closed), cur.eye * (1 - closed) || 0.0001)
      e.open.position.y = -(1 - open) * 5.6 / 40 * cur.eye
      e.open.visible = closed < 0.98
      e.arc.group.scale.setScalar(Math.max(0.0001, closed)); e.arc.group.visible = closed > 0.02
      const b = brows[i]
      place(b.g, s * 13.25 + fx * 0.6, -17 + cur.b[i * 2 + 1] + fy * 0.6, 0.012)
      b.g.rotateZ(-cur.b[i * 2] * deg)
      cheeks[i].visible = blushMat.opacity > 0.01
    })
    inkMat.opacity = 0.9
    // the mouth: a bending line, an open laugh or a small round 'o'
    if (cur.line > 0.02) mouthLine.set(quad(-8, cur.m0, 0, cur.m1, 8, cur.m0).map(([x, y]) => sph(x + fx * 0.8, y + fy * 0.8, 0.014)))
    mouthLine.group.visible = cur.line > 0.02; mouthLine.group.scale.setScalar(Math.max(0.0001, cur.line))
    openMouth.visible = cur.open > 0.02; openMouth.scale.setScalar(0.6 + 0.4 * cur.open); darkMat.opacity = Math.max(cur.open, cur.o); tongueMat.opacity = cur.open
    openMouth.position.set(fx * 0.02, -fy * 0.02, 0)
    oMouth.visible = cur.o > 0.02
    place(oMouth, fx * 0.8, 14 + fy * 0.8, -0.01)
    oMouth.scale.set(cur.orx / 40 * cur.o, cur.ory / 40 * cur.o, 0.02)

    renderer.render(scene, camera)
    if (first) { first = false; canvas.style.opacity = '1'; onReady() }
    raf = requestAnimationFrame(frame)
  }
  kick()

  return {
    dispose() {
      cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); clearInterval(wander)
      removeEventListener('pointermove', onMove); removeEventListener('pointerdown', onMove); removeEventListener('pointerup', onUp); removeEventListener('pointercancel', onUp)
      el.removeEventListener('pointerdown', onDown); document.removeEventListener('visibilitychange', onVis)
      ;[mouthLine, ...ripples, ...glints, ...brows.map((b) => b.st), ...eyes.map((e) => e.arc)].forEach((s) => s.dispose())
      disposables.forEach((x) => x.dispose())
      renderer.dispose(); renderer.forceContextLoss(); canvas.remove()
    },
  }
}
