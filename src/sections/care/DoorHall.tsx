import { useEffect, useId, useRef } from 'react'
import { useLive } from '../../utils/motion'
import { useLang } from '../../i18n/lang'
import { buzz } from '../../native'

/* A hall of three carved doors, the double doors of an old Lahore house: a cusped arch, coloured glass over the top,
   brass studs and ring handles. The chosen door comes forward and its two leaves swing out towards you onto a real room.
   The hall turns under your finger: swipe it, tap a door, or use the tabs below it.
   Every leaf and door moves by transform alone, so the graphics chip carries it. */

export type HallDoor = { k: string; wood: [string, string, string]; wall: string; room: 'clinic' | 'talk' | 'call' }
const ARCH = 'M36 112 V94 C36 84 44 82 46 74 C48 64 58 64 62 57 C67 49 76 52 82 44 C88 37 94 36 100 26 C106 36 112 37 118 44 C124 52 133 49 138 57 C142 64 152 64 154 74 C156 82 164 84 164 94 V112 Z'
const GLASS = ['#d8573b', '#efb23f', '#3f9a83', '#4a7fb8', '#efb23f', '#c44f6d', '#3f9a83', '#d8573b']

/* the rooms behind the doors, each drawn in a 128 by 188 box */
const ROOMS = {
  // a doctor's room: a window, a certificate, a desk with a stethoscope and a prescription, a chair for you
  clinic: (
    <>
      <rect width="128" height="188" fill="#cfe0d2" /><rect y="132" width="128" height="56" fill="#b98f63" /><path d="M0 132 H128" stroke="#8d6a45" strokeWidth="2" />
      <rect x="12" y="26" width="46" height="52" rx="3" fill="#f7fbff" /><rect x="15" y="29" width="40" height="46" fill="#bfe0ee" /><path d="M15 66 q12 -12 22 -3 t18 -5 V75 H15 Z" fill="#7fae86" /><path d="M35 29 V75 M15 51 H55" stroke="#f7fbff" strokeWidth="2.4" />
      <g className="hall-curtain"><path d="M8 22 H28 Q22 50 12 82 H8 Z" fill="#f2ead6" /></g>
      <rect x="76" y="32" width="32" height="24" rx="1.5" fill="#8d6a45" /><rect x="79" y="35" width="26" height="18" fill="#fffaf0" /><path d="M83 41 H101 M83 45 H97" stroke="#b7a689" strokeWidth="1.4" /><circle cx="99" cy="49" r="2.4" fill="#c44f3d" />
      <path d="M96 84 q14 0 15 18 v34 h-30 v-34 q1 -18 15 -18 Z" fill="#2f5d50" />
      <rect x="22" y="116" width="92" height="9" rx="2" fill="#8a5a35" /><path d="M27 125 V172 M109 125 V172" stroke="#6d4526" strokeWidth="6" /><rect x="74" y="125" width="30" height="24" fill="#7a4e2d" /><circle cx="89" cy="137" r="1.8" fill="#e9c77d" />
      <path d="M36 116 q-3 -16 7 -18 q10 0 9 11 q0 7 7 7" fill="none" stroke="#39464a" strokeWidth="2.6" strokeLinecap="round" /><circle cx="60" cy="114.5" r="3.6" fill="#d7dde0" stroke="#39464a" strokeWidth="1.5" />
      <path d="M70 116 l3 -14 h15 l-2 14 Z" fill="#fffdf6" /><path d="M75 106 h9 M74.4 110 h8" stroke="#9fb0a8" strokeWidth="1.2" />
      <path d="M12 128 h26 v8 h-26 Z M14 136 v38 M36 136 v38 M12 128 v-30 q0 -4 5 -4 h16 q5 0 5 4 v30" fill="#d98a58" stroke="#a95f35" strokeWidth="3" strokeLinejoin="round" />
    </>
  ),
  // two armchairs that face each other, a lamp between them, a plant and a rug
  talk: (
    <>
      <rect width="128" height="188" fill="#f0c9a4" /><rect y="128" width="128" height="60" fill="#a86a43" /><path d="M0 128 H128" stroke="#8a5333" strokeWidth="2" />
      <circle cx="64" cy="70" r="46" fill="#ffe3a6" opacity=".65" />
      <rect x="14" y="26" width="30" height="36" rx="2" fill="#fff3df" /><path d="M14 52 q9 -14 16 -5 t14 -6 V62 H14 Z" fill="#87a08a" /><circle cx="35" cy="36" r="4.5" fill="#e8955a" />
      <ellipse cx="64" cy="160" rx="58" ry="17" fill="#7c2f22" /><ellipse cx="64" cy="160" rx="49" ry="13" fill="none" stroke="#efc27a" strokeWidth="2" strokeDasharray="5 4" /><ellipse cx="64" cy="160" rx="34" ry="8" fill="#94402f" />
      <path d="M64 74 V146 M54 148 H74" stroke="#6d4526" strokeWidth="3" strokeLinecap="round" /><path d="M49 76 L56 52 H72 L79 76 Z" fill="#fff0cc" /><path d="M49 76 H79" stroke="#e9a95a" strokeWidth="2.5" />
      <g><path d="M8 152 V116 q0 -17 15 -17 q9 0 10 12 l2 17 h12 q7 0 7 8 v16 Z" fill="#2f5d50" /><path d="M20 134 h26 q5 0 5 6 h-31 Z" fill="#4e7f6e" /><path d="M13 152 v12 M48 152 v12" stroke="#4a2f1c" strokeWidth="4" strokeLinecap="round" /></g>
      <g transform="matrix(-1 0 0 1 128 0)"><path d="M8 152 V116 q0 -17 15 -17 q9 0 10 12 l2 17 h12 q7 0 7 8 v16 Z" fill="#c26a43" /><path d="M20 134 h26 q5 0 5 6 h-31 Z" fill="#dc8e63" /><path d="M13 152 v12 M48 152 v12" stroke="#4a2f1c" strokeWidth="4" strokeLinecap="round" /></g>
      <g className="hall-plant"><path d="M106 96 C104 80 96 72 92 66 M106 96 C107 78 110 66 109 56 M106 96 C109 82 117 76 122 70" fill="none" stroke="#3f7a55" strokeWidth="2.4" /><path d="M92 66 q-9 1 -9 10 q10 1 9 -10 Z M109 56 q-9 5 -5 14 q10 -3 5 -14 Z M122 70 q-11 0 -11 10 q10 1 11 -10 Z" fill="#5f9a66" /></g>
    </>
  ),
  // night, a desk lamp, a telephone with its receiver up, and a mug still steaming
  call: (
    <>
      <rect width="128" height="188" fill="#22324f" /><rect y="134" width="128" height="54" fill="#4a3524" />
      <rect x="22" y="22" width="84" height="62" rx="3" fill="#6d5338" /><rect x="26" y="26" width="76" height="54" fill="#101b33" /><circle cx="84" cy="42" r="9" fill="#f4eccf" /><circle cx="80" cy="40" r="8" fill="#101b33" />
      {[[36, 38], [48, 52], [58, 34], [68, 60], [40, 66], [92, 64]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 2 ? 1 : 1.5} fill="#f7f1da" className="hall-star" style={{ animationDelay: `${i * -0.7}s` }} />)}
      <path d="M26 80 V70 h8 v-7 h9 v9 h7 v-12 h11 v14 h9 v-8 h10 v6 h9 v-9 h13 V80 Z" fill="#1b2948" /><path d="M46 66 h2 v3 h-2 Z M56 65 h2 v3 h-2 Z M85 73 h2 v3 h-2 Z" fill="#ffd27d" /><path d="M64 26 V80" stroke="#6d5338" strokeWidth="3" />
      <ellipse cx="50" cy="126" rx="62" ry="34" fill="#ffca74" opacity=".3" />
      <rect x="6" y="130" width="116" height="10" rx="2" fill="#9a6a3f" /><path d="M14 140 V188 M114 140 V188" stroke="#6d4526" strokeWidth="7" />
      <path d="M22 130 h18 M31 130 V108 L46 96" fill="none" stroke="#e0a94f" strokeWidth="3" strokeLinecap="round" /><path d="M38 88 L60 100 L48 111 Z" fill="#e0a94f" /><path d="M47 111 L60 100 L74 130 H40 Z" fill="#ffe2a0" opacity=".5" />
      <path d="M58 130 q2 -18 12 -20 h12 q10 2 12 20 Z" fill="#c4452f" /><circle cx="76" cy="121" r="6" fill="#fbe9cf" /><circle cx="76" cy="121" r="2" fill="#c4452f" />
      <g className="hall-ring"><path d="M56 104 q20 -15 40 0 l-2 7 q-6 1 -9 -5 h-18 q-3 6 -9 5 Z" fill="#a83524" /></g>
      {[0, 1].map((i) => <path key={i} className="hall-wave" style={{ animationDelay: `${i * 0.35}s` }} d={i ? 'M108 94 q9 8 7 20' : 'M102 98 q5 5 4 12'} fill="none" stroke="#ffd27d" strokeWidth="2.2" strokeLinecap="round" />)}
      <path d="M102 118 h13 v12 h-13 Z M115 121 q6 0 5 4 q0 3 -5 3" fill="#efe3cd" stroke="#efe3cd" strokeWidth="1.5" /><path className="hall-steam" d="M106 114 q-3 -4 0 -8 t0 -8 M111 114 q-3 -4 0 -8" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
}

/** One carved leaf. The right one is the left one in a mirror. */
function Leaf({ side, wood: [hi, mid, lo], id }: { side: 'l' | 'r'; wood: [string, string, string]; id: string }) {
  return (
    <span className={`hall-leaf hall-${side}`}>
      <svg viewBox="0 0 64 188" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" style={side === 'r' ? { transform: 'scaleX(-1)' } : undefined}>
        <defs>
          <linearGradient id={`${id}w`} x1="0" x2="1" y1="0" y2=".2"><stop offset="0" stopColor={lo} /><stop offset=".25" stopColor={mid} /><stop offset=".7" stopColor={hi} /><stop offset="1" stopColor={mid} /></linearGradient>
          <linearGradient id={`${id}p`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={lo} /><stop offset="1" stopColor={mid} /></linearGradient>
          <radialGradient id={`${id}b`} cx=".35" cy=".3" r=".8"><stop offset="0" stopColor="#fff1c4" /><stop offset=".5" stopColor="#d9a647" /><stop offset="1" stopColor="#8a5f1d" /></radialGradient>
        </defs>
        <rect width="64" height="188" fill={`url(#${id}w)`} />
        {/* the grain of the wood */}
        <path d="M5 0 q3 60 -1 188 M59 0 q-3 80 1 188 M3 40 q2 50 0 90" stroke="#000" strokeOpacity=".13" strokeWidth="1" fill="none" />
        {/* three sunk panels: a little arch, an eight-point star, a flower */}
        {[['M11 52 V26 Q11 18 20 17 Q28 16 32 8 Q36 16 44 17 Q53 18 53 26 V52 Z'], ['M11 62 H53 V124 H11 Z'], ['M11 134 H53 V178 H11 Z']].map(([d], i) => (
          <g key={i}><path d={d} fill={`url(#${id}p)`} /><path d={d} fill="none" stroke="#000" strokeOpacity=".35" strokeWidth="1.6" /><path d={d} transform="translate(1 1.4)" fill="none" stroke="#fff" strokeOpacity=".28" strokeWidth="1" /></g>
        ))}
        <g fill={hi} stroke="#000" strokeOpacity=".28" strokeWidth=".8">
          <path d="M32 24 q6 6 6 13 q0 7 -6 11 q-6 -4 -6 -11 q0 -7 6 -13 Z" />
          <rect x="21" y="82" width="22" height="22" /><rect x="21" y="82" width="22" height="22" transform="rotate(45 32 93)" /><circle cx="32" cy="93" r="6.5" fill={mid} />
          {[0, 60, 120, 180, 240, 300].map((a) => <ellipse key={a} cx="32" cy="147" rx="4.2" ry="8" transform={`rotate(${a} 32 156)`} />)}
        </g>
        <circle cx="32" cy="156" r="4" fill={`url(#${id}b)`} />
        {/* brass studs, and a ring to pull */}
        {[6, 58].flatMap((x) => [10, 57, 129, 182].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r="2.3" fill={`url(#${id}b)`} />))}
        <circle cx="57" cy="93" r="5" fill={`url(#${id}b)`} stroke="#6b4712" strokeWidth=".6" /><circle cx="57" cy="100.5" r="5.6" fill="none" stroke="#6b4712" strokeWidth="3" /><circle cx="57" cy="100" r="5.6" fill="none" stroke="#e3b558" strokeWidth="2" />
      </svg>
      <span className="hall-shade" />
      <span className="hall-edge" style={{ background: `linear-gradient(${lo}, ${mid})` }} />
    </span>
  )
}

function Glass({ id, lo }: { id: string; lo: string }) {
  const at = (i: number) => { const a = Math.PI * (1 - i / 8); return `${100 + Math.cos(a) * 120} ${112 - Math.sin(a) * 120}` }
  return <g clipPath={`url(#${id}a)`}><rect x="30" y="20" width="140" height="96" fill={lo} />{GLASS.map((c, i) => <path key={i} d={`M100 112 L${at(i)} L${at(i + 1)} Z`} fill={c} />)}<circle cx="100" cy="112" r="24" fill="#f6d98f" /></g>
}
/** The dark ribs that hold the glass. */
function Bars({ id, lo }: { id: string; lo: string }) {
  return (
    <g clipPath={`url(#${id}a)`} fill="none" stroke={lo} strokeWidth="3">
      {GLASS.slice(1).map((_, i) => { const a = Math.PI * (1 - (i + 1) / 8); return <path key={i} d={`M${100 + Math.cos(a) * 24} ${112 - Math.sin(a) * 24} L${100 + Math.cos(a) * 120} ${112 - Math.sin(a) * 120}`} /> })}
      <path d="M76 112 a24 24 0 0 1 48 0 M54 112 a46 46 0 0 1 92 0" />
    </g>
  )
}

function Door({ d, open }: { d: HallDoor; open: boolean }) {
  const id = useId().replace(/:/g, '')
  const [, mid, lo] = d.wood
  return (
    <span className="hall-box">
      {/* the room, a little further away than the door: a layer of its own, so zooming it redraws nothing */}
      <span className="hall-recess" style={{ background: d.wall }}>
        <svg viewBox="0 0 128 188" preserveAspectRatio="none" className="hall-room absolute inset-0 h-full w-full">{ROOMS[d.room]}</svg>
        <span className="hall-glow" /><span className="hall-jamb" />
      </span>
      <svg viewBox="0 0 200 320" className="absolute inset-0 h-full w-full overflow-visible">
        <defs>
          <clipPath id={`${id}a`}><path d={ARCH} /></clipPath>
          <linearGradient id={`${id}f`} x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#f7ead0" /><stop offset=".5" stopColor="#e2c99f" /><stop offset="1" stopColor="#c7a674" /></linearGradient>
        </defs>
        {/* the plaster surround: a tall panel, a cusped arch, flowers in its corners */}
        <path d={`M8 304 V20 Q8 8 20 8 H180 Q192 8 192 20 V304 H164 V94 C164 84 156 82 154 74 C152 64 142 64 138 57 C133 49 124 52 118 44 C112 37 106 36 100 26 C94 36 88 37 82 44 C76 52 67 49 62 57 C58 64 48 64 46 74 C44 82 36 84 36 94 V304 Z`} fill={`url(#${id}f)`} stroke="#a7824d" strokeOpacity=".7" strokeWidth="1.2" />
        <path d="M14 300 V24 Q14 14 24 14 H176 Q186 14 186 24 V300" fill="none" stroke="#a7824d" strokeOpacity=".55" strokeWidth="1.2" />
        {[1, -1].map((s) => (
          <g key={s} transform={s === 1 ? undefined : 'matrix(-1 0 0 1 200 0)'}>
            <circle cx="38" cy="38" r="11" fill="none" stroke={mid} strokeOpacity=".8" strokeWidth="1.6" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <ellipse key={a} cx="38" cy="31.5" rx="2.2" ry="4.6" transform={`rotate(${a} 38 38)`} fill={mid} fillOpacity=".85" />)}<circle cx="38" cy="38" r="2.6" fill="#e3b558" />
            <path d="M22 58 q8 -4 12 4 q-10 4 -12 -4 Z M58 24 q4 8 13 4 q-5 -9 -13 -4 Z" fill={mid} fillOpacity=".6" />
            <path d="M25 118 V292" stroke={mid} strokeOpacity=".55" strokeWidth="5" strokeDasharray="1 9" strokeLinecap="round" />
          </g>
        ))}
        {/* coloured glass over the doors: dim here, and lit in a layer above that only has to fade in */}
        <g opacity=".42"><Glass id={id} lo={lo} /></g><Bars lo={lo} id={id} />
        <path d={ARCH} fill="none" stroke={lo} strokeWidth="4" /><rect x="32" y="108" width="136" height="7" rx="1" fill={lo} /><path d="M36 115 V300 M164 115 V300" stroke={lo} strokeWidth="4" />
        <rect x="2" y="300" width="196" height="9" rx="2" fill="#d9bf92" /><rect x="-6" y="309" width="212" height="11" rx="2" fill="#c2a271" />
      </svg>
      <svg viewBox="0 0 200 320" className="hall-glass absolute inset-0 h-full w-full"><Glass id={id} lo={lo} /><Bars lo={lo} id={id} /></svg>
      <span className="hall-leaves"><Leaf side="l" wood={d.wood} id={`${id}L`} /><Leaf side="r" wood={d.wood} id={`${id}R`} /></span>
      {open && <span className="hall-motes">{[0, 1, 2, 3, 4].map((i) => <i key={i} style={{ left: `${28 + ((i * 37) % 46)}%`, animationDelay: `${i * -1.1}s` }} />)}</span>}
    </span>
  )
}

export function DoorHall({ doors, at, onPick }: { doors: HallDoor[]; at: number; onPick: (i: number) => void }) {
  const [ref, live] = useLive<HTMLDivElement>('0px')
  const { lang } = useLang()
  const dir = lang === 'ur' ? -1 : 1
  const n = doors.length
  const drag = useRef<{ x: number; y: number; on: boolean; tick: number } | null>(null)
  const moved = useRef(false)
  const first = useRef(true)
  // the latch: a small double knock as the leaves come to rest
  useEffect(() => { if (first.current) { first.current = false; return } const t = setTimeout(() => buzz('latch'), 620); return () => clearTimeout(t) }, [at])
  const go = (step: number) => onPick((at + step * dir + n) % n)
  const set = (px: number) => ref.current?.style.setProperty('--drag', `${px}px`)
  const end = (x: number) => {
    const d = drag.current; drag.current = null
    if (!d?.on) return
    ref.current?.classList.remove('is-dragging'); set(0)
    if (Math.abs(x - d.x) > 44) go(x < d.x ? 1 : -1)
    setTimeout(() => { moved.current = false }, 60)
  }
  return (
    <div ref={ref} dir="ltr" data-noswipe className={`hall ${live ? '' : 'is-asleep'}`} aria-hidden="true"
      onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY, on: false, tick: 0 }; moved.current = false }}
      onPointerMove={(e) => {
        const d = drag.current; if (!d) return
        const dx = e.clientX - d.x
        if (!d.on) {
          if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - d.y)) return
          d.on = true; moved.current = true; ref.current?.classList.add('is-dragging'); try { ref.current?.setPointerCapture(e.pointerId) } catch { /* already gone */ }
        }
        set(Math.max(-150, Math.min(150, dx)))
        const past = Math.abs(dx) > 44 ? Math.sign(dx) : 0
        if (past !== d.tick) { d.tick = past; if (past) buzz('snap') }
      }}
      onPointerUp={(e) => end(e.clientX)} onPointerCancel={() => end(drag.current?.x ?? 0)}>
      <div className="hall-wall" /><div className="hall-floor"><i /></div>
      {doors.map((d, i) => {
        const o = (((i - at + n + 1) % n) - 1) * dir
        return (
          <button key={d.k} type="button" tabIndex={-1} onClick={() => { if (!moved.current && i !== at) onPick(i) }} data-no-haptic
            className={`hall-door ${o === 0 ? 'is-open' : ''}`} style={{ ['--o' as string]: o, ['--a' as string]: Math.abs(o) }}>
            <span className="hall-spill" /><Door d={d} open={o === 0 && live} /><span className="hall-dim" />
          </button>
        )
      })}
    </div>
  )
}
