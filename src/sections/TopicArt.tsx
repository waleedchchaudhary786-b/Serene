import type { CSSProperties, ReactNode } from 'react'
import { motion } from '../utils/loop'
import { useTurns } from '../utils/motion'
import { Sitter } from '../components/LandFoot'
import type { TopicId } from '../data/topics'

/* One painted place for each deeper guide, seen through the same arched window as every other place on Serene.
   Each keeps a single slow movement that says what the guide is about. They rest while off screen. */
export const loop = (d: number, delay = 0) => ({ duration: d, repeat: Infinity, ease: 'easeInOut' as const, delay })
const C = 'currentColor'
export const mid = { transformBox: 'fill-box' as const, transformOrigin: '50% 50%' }
const at = (o: string) => ({ transformBox: 'view-box' as const, transformOrigin: o })

export function TopicArt({ id }: { id: TopicId }) {
  const [ref, live, turn] = useTurns<HTMLDivElement>()
  const [top, foot, draw] = SCENE[id]
  return (
    <div ref={ref} aria-hidden="true" dir="ltr" className="h-full w-full">
      <svg key={turn} viewBox="0 0 240 280" preserveAspectRatio="xMidYMax slice" className="block h-full w-full">
        <defs><linearGradient id={`tp-${id}`} x1="0" x2="0" y1="0" y2="1"><stop offset=".08" stopColor={top} /><stop offset=".72" stopColor={foot} /></linearGradient></defs>
        <rect width="240" height="280" fill={`url(#tp-${id})`} />
        {draw(live)}
      </svg>
    </div>
  )
}

/** A light with two soft rings round it. */
export const Glow = ({ x, y, r, c, l, d = 7 }: { x: number; y: number; r: number; c: string; l: boolean; d?: number }) => (
  <g>
    <motion.circle cx={x} cy={y} r={r * 2.3} fill={c} opacity=".13" animate={l ? { scale: [1, 1.12, 1] } : {}} transition={loop(d)} style={mid} />
    <circle cx={x} cy={y} r={r * 1.55} fill={c} opacity=".2" /><circle cx={x} cy={y} r={r} fill={c} />
  </g>
)
export const Hills = ({ a, b, y = 0 }: { a: string; b: string; y?: number }) => (
  <g transform={`translate(0 ${y})`}><path d="M0 176C34 152 78 160 120 168S204 150 240 164V280H0Z" fill={a} /><path d="M0 202C46 186 92 200 136 196S208 182 240 192V280H0Z" fill={b} /></g>
)
export const Stars = ({ l, p }: { l: boolean; p: [number, number, number][] }) => <g fill="#fdf0cf">{p.map(([x, y, r], k) => <motion.circle key={x} cx={x} cy={y} r={r} animate={l ? { opacity: [0.35, 1, 0.35] } : { opacity: 0.8 }} transition={loop(4 + (k % 3), k * 0.7)} />)}</g>
export const Steam = ({ l, xs, y, c = '#fff6e4' }: { l: boolean; xs: number[]; y: number; c?: string }) => (
  <g fill="none" stroke={c} strokeWidth="4" strokeLinecap="round">{xs.map((x, k) => <motion.path key={x} d={`M${x} ${y}q-7 -9 0 -18t0 -18`} animate={l ? { opacity: [0, 0.8, 0], y: [6, -8] } : { opacity: 0.55 }} transition={{ duration: 4.2, repeat: l ? Infinity : 0, delay: k * 1.1, ease: 'easeInOut' }} />)}</g>
)

const SCENE: Record<TopicId, [string, string, (l: boolean) => ReactNode]> = {
  // an empty chair on the veranda, a shawl still over its back, and a lamp someone keeps lit
  grief: ['#46577d', '#e9b493', (l) => (
    <>
      <Glow x={86} y={132} r={19} c="#fbe0b4" l={l} d={9} /><Hills a="#8a7f9c" b="#5a6488" />
      <path d="M0 226H240V280H0Z" fill="#2b3654" /><path d="M0 226H240V233H0Z" fill="#3b4a6b" />
      <path d="M58 262V170M60 214H108V262M60 240H108" fill="none" stroke="#c98a5a" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" /><path d="M54 208H114V219H54Z" fill="#e0a673" />
      <path d="M51 168C50 160 68 160 67 168L72 206C66 212 58 209 52 212Z" fill="#b04a2e" /><path d="M52 212l2 8M58 210l1 8M65 209l1 8" stroke="#e8955a" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M172 262V178M154 262H190" stroke="#1d2744" strokeWidth="6" strokeLinecap="round" />
      <motion.path d="M150 178H194L262 280H82Z" fill="#fbdca6" animate={l ? { opacity: [0.14, 0.26, 0.14] } : { opacity: 0.2 }} transition={loop(6)} />
      <path d="M158 144H186L200 180H144Z" fill="#f7c873" /><path d="M144 180H200" stroke="#e39f4e" strokeWidth="4" strokeLinecap="round" />
    </>
  )],
  // a still lake: one stone fell in, and the rings grow quieter the further they travel
  trauma: ['#6b4636', '#eab58c', (l) => (
    <>
      <Glow x={152} y={112} r={22} c="#fbe3b8" l={l} /><path d="M0 150C40 118 84 132 124 144S206 124 240 140V280H0Z" fill="#9b6448" />
      <path d="M0 168H240V280H0Z" fill="#5f4a4a" /><path d="M0 168H240V174H0Z" fill="#7c5c52" />
      <path d="M134 182H170M126 194H178M140 206H164" stroke="#fbe3b8" strokeWidth="4" strokeLinecap="round" opacity=".5" />
      <g fill="none" stroke="#fbe9d2" strokeWidth="3">{[0, 1, 2].map((k) => <motion.ellipse key={k} cx="92" cy="226" rx="86" ry="27" animate={l ? { scale: [0.1, 1], opacity: [0.95, 0] } : { scale: 0.3 + k * 0.3, opacity: 0.6 - k * 0.18 }} transition={l ? { duration: 7, repeat: Infinity, delay: k * 2.33, ease: 'easeOut' } : { duration: 0 }} style={mid} />)}</g>
      <ellipse cx="92" cy="226" rx="8" ry="3.4" fill="#3c2c2c" /><path d="M0 280V244C22 236 34 252 58 262S96 272 110 280Z" fill="#3b2a26" /><path d="M20 246c-4 -22 0 -40 6 -54M28 250c0 -20 8 -34 16 -42M12 246c-6 -12 -8 -24 -8 -36" fill="none" stroke="#86624a" strokeWidth="3.4" strokeLinecap="round" />
    </>
  )],
  // a road that keeps circling the same hill, and the one that leaves it
  ocd: ['#33586a', '#cfe0cf', (l) => (
    <>
      <Glow x={184} y={98} r={17} c="#fbe6c2" l={l} /><path d="M0 170C40 142 90 156 130 162S208 140 240 154V280H0Z" fill="#7ea39a" />
      <path d="M0 196C56 170 184 170 240 196V280H0Z" fill="#3f6b70" />
      <path d="M150 214C168 194 190 184 204 162" fill="none" stroke="#f3e6cb" strokeWidth="9" strokeLinecap="round" strokeDasharray="1 14" />
      <ellipse cx="106" cy="230" rx="68" ry="25" fill="none" stroke="#f3e6cb" strokeWidth="13" /><ellipse cx="106" cy="230" rx="68" ry="25" fill="none" stroke="#c98a5a" strokeWidth="2" strokeDasharray="6 8" />
      <path d="M78 232C82 214 130 214 134 232C126 240 86 240 78 232Z" fill="#2f5359" /><path d="M106 222V194" stroke="#20393f" strokeWidth="5" strokeLinecap="round" /><circle cx="106" cy="186" r="17" fill="#2f6b5a" /><circle cx="95" cy="194" r="10" fill="#2f6b5a" /><circle cx="118" cy="194" r="10" fill="#28594c" />
      <motion.g style={{ offsetPath: "path('M174 230A68 25 0 1 1 38 230A68 25 0 1 1 174 230')", offsetRotate: '0deg' } as CSSProperties} animate={l ? { offsetDistance: ['0%', '100%'] } : { offsetDistance: '8%' }} transition={l ? { duration: 11, repeat: Infinity, ease: 'linear' } : { duration: 0 }}>
        <path d="M-6 0C-7 -14 7 -14 6 0Z" fill="#c4603f" /><circle cy="-15" r="5.400" fill="#2a1f1c" /></motion.g>
    </>
  )],
  // a jhoola on the old tree, rocked by the night air
  baby: ['#5e3a55', '#f0b8a0', (l) => (
    <>
      <Stars l={l} p={[[40, 60, 1.8], [90, 40, 1.4], [150, 66, 1.8], [118, 92, 1.3]]} /><path d="M196 44a24 24 0 1 0 17 37a20 20 0 0 1 -17 -37z" fill="#fdeccb" />
      <Hills a="#b8778a" b="#8a4f5e" y={14} /><path d="M0 246C70 234 160 244 240 236V280H0Z" fill="#5b3141" />
      <path d="M22 262C34 214 26 170 30 124C32 104 60 96 104 98C150 100 190 96 222 104" fill="none" stroke="#3a2230" strokeWidth="13" strokeLinecap="round" />
      <g fill="#6d8a6a"><circle cx="38" cy="98" r="26" /><circle cx="72" cy="84" r="20" /><circle cx="14" cy="112" r="20" /></g><g fill="#87a57f"><circle cx="50" cy="84" r="13" /><circle cx="24" cy="96" r="12" /></g>
      <motion.g animate={l ? { rotate: [-5, 5, -5] } : {}} transition={loop(5)} style={at('142px 100px')}>
        <path d="M112 100L104 186M172 100L180 186" stroke="#f3d9b8" strokeWidth="3.6" /><path d="M94 184H190C188 220 170 232 142 232S96 220 94 184Z" fill="#e39f68" /><path d="M94 184H190L188 198H96Z" fill="#f3c791" />
        <path d="M108 186C110 166 130 160 146 168C160 160 176 170 178 186Z" fill="#fff3e2" /><circle cx="122" cy="176" r="9" fill="#c98a6a" /><path d="M118 178q2 2 4 0M123 178q2 2 4 0" stroke="#5a3324" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        <path d="M108 212l6 -6 6 6 -6 6zM136 216l6 -6 6 6 -6 6zM164 212l6 -6 6 6 -6 6z" fill="#b04a2e" /></motion.g>
    </>
  )],
  // the messages keep coming, and none of them gets past the shield
  online: ['#17303f', '#4f8390', (l) => (
    <>
      <Stars l={l} p={[[36, 52, 1.6], [204, 44, 1.8], [186, 96, 1.3]]} /><Hills a="#33616c" b="#1f4452" y={16} />
      <ellipse cx="120" cy="252" rx="74" ry="9" fill="#0f2430" opacity=".6" /><rect x="74" y="74" width="92" height="178" rx="18" fill="#0f2430" /><rect x="81" y="82" width="78" height="162" rx="12" fill="#e9f0ee" /><rect x="81" y="82" width="78" height="56" rx="12" fill="#c9dcd6" />
      <path d="M120 116C134 124 146 126 152 126C154 164 142 188 120 200C98 188 86 164 88 126C94 126 106 124 120 116Z" fill="#2f5d50" /><path d="M120 116C134 124 146 126 152 126C154 164 142 188 120 200Z" fill="#26493f" />
      <motion.path d="M104 158L116 171L138 145" fill="none" stroke="#f7c873" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.1, delay: 0.5 }} />
      <path d="M98 220H142M106 230H134" stroke="#9cb9b2" strokeWidth="5" strokeLinecap="round" />
      {([[26, 120, -1], [214, 150, 1], [30, 190, -1]] as const).map(([x, y, s], k) => (
        <motion.g key={y} animate={l ? { x: [0, -s * 24, 0], opacity: [0, 1, 0] } : { opacity: 0.8 }} transition={{ duration: 4.4, repeat: l ? Infinity : 0, delay: k * 1.4, times: [0, 0.4, 1], ease: 'easeOut' }}><path d={`M${x - 17} ${y - 12}H${x + 17}V${y + 9}H${x + (s < 0 ? -2 : 6)}L${x} ${y + 17}L${x - 6} ${y + 9}H${x - 17}Z`} fill="#c4603f" /><path d={`M${x - 7} ${y - 6}l5 5m0 -5l-5 5M${x + 3} ${y - 6}l5 5m0 -5l-5 5`} stroke="#ffe3cf" strokeWidth="2.4" strokeLinecap="round" /></motion.g>
      ))}
    </>
  )],
  // a warm bowl on the cloth, and a head full of knots
  food: ['#74834f', '#f3dcae', (l) => (
    <>
      <Glow x={188} y={100} r={16} c="#fff0cf" l={l} /><Hills a="#a9b178" b="#6f7f4f" />
      <motion.g animate={l ? { y: [0, -5, 0] } : {}} transition={loop(6)}><path d="M58 98c-16 0 -20 -20 -4 -24c2 -18 30 -20 36 -6c16 -6 28 14 14 24c-4 8 -14 8 -20 4c-8 6 -20 6 -26 2z" fill="#fff6e4" /><motion.path d="M62 86C64 66 98 70 92 86S60 96 68 80S98 72 100 88" fill="none" stroke="#b04a2e" strokeWidth="3.4" strokeLinecap="round" animate={l ? { pathLength: [0.35, 1, 0.35] } : {}} transition={loop(9)} /><circle cx="84" cy="112" r="4.500" fill="#fff6e4" /><circle cx="84" cy="124" r="2.800" fill="#fff6e4" /></motion.g>
      <path d="M0 238C80 224 170 236 240 228V280H0Z" fill="#46532f" /><Sitter x={84} y={246} s={1.55} shirt="#d99a4e" seat="#2f3d22" hair="#2a1f1c" />
      <path d="M128 258L148 232H230L240 258Z" fill="#b04a2e" /><path d="M142 240H236" stroke="#f3d9b8" strokeWidth="2.400" strokeDasharray="4 5" />
      <Steam l={l} xs={[178, 194]} y={214} /><path d="M160 218H212C212 236 202 246 186 246S160 236 160 218Z" fill="#f3e6cb" /><ellipse cx="186" cy="218" rx="26" ry="6" fill="#e0a24e" /><path d="M212 220q12 0 8 10q-3 6 -12 6" fill="none" stroke="#f3e6cb" strokeWidth="4" />
    </>
  )],
  // two friends on a wall at dusk, chai between them, and one of them is talking at last
  men: ['#4a4038', '#e59a62', (l) => (
    <>
      <Glow x={120} y={130} r={26} c="#fbd9a0" l={l} d={9} /><Hills a="#8f5f42" b="#5f4334" y={6} />
      <path d="M0 226H240V280H0Z" fill="#33291f" /><path d="M0 218H240V230H0Z" fill="#76563e" /><path d="M36 246H66M96 262H132M168 246H204M20 268H44" stroke="#4a3a2c" strokeWidth="4" strokeLinecap="round" />
      <Sitter x={72} y={222} s={1.5} shirt="#4e7565" seat="#33291f" /><Sitter x={170} y={222} s={1.5} shirt="#f3e2c4" seat="#33291f" hair="#3a2a20" />
      {[112, 130].map((x) => <g key={x}><path d={`M${x - 7} 202H${x + 7}L${x + 5} 219H${x - 5}Z`} fill="#c98a4e" /><path d={`M${x - 7} 202H${x + 7}V206H${x - 7}Z`} fill="#fff0d8" /></g>)}<Steam l={l} xs={[112, 130]} y={194} />
      <g transform="translate(2 -42)"><motion.path d="M100 104h34a10 10 0 0 1 10 10v6a10 10 0 0 1 -10 10h-22l-14 10 4 -12a10 10 0 0 1 -8 -10v-4a10 10 0 0 1 6 -10z" fill="#fff6e4" initial={{ opacity: 0 }} animate={l ? { opacity: [0, 1, 1, 0] } : { opacity: 0.95 }} transition={{ duration: 7, repeat: l ? Infinity : 0, times: [0, 0.2, 0.8, 1] }} /></g>
    </>
  )],
  // a lit hostel window here, and home, small and far, at the other end of the thread
  away: ['#26405a', '#9fbccb', (l) => (
    <>
      <Stars l={l} p={[[30, 44, 1.8], [84, 66, 1.4], [132, 38, 1.8], [220, 74, 1.4]]} /><Glow x={196} y={66} r={14} c="#fdeccb" l={l} />
      <path d="M0 168C44 138 92 156 136 158S210 134 240 150V280H0Z" fill="#6f93a8" /><path d="M46 146L58 135L70 146V160H46Z" fill="#f0dcc0" /><path d="M42 147L58 132L74 147Z" fill="#b04a2e" /><rect x="54" y="149" width="8" height="11" fill="#f7c873" />
      <path d="M0 196C50 178 110 198 150 192S214 176 240 186V280H0Z" fill="#3f6680" />
      <path id="aw" d="M58 156C80 196 40 214 92 224S150 226 166 218" fill="none" stroke="#f7e0b4" strokeWidth="4" strokeLinecap="round" strokeDasharray="1 10" />
      <motion.circle r="5.500" fill="#f7c873" style={{ offsetPath: "path('M166 218C150 226 144 234 92 224S80 196 58 156')" } as CSSProperties} animate={l ? { offsetDistance: ['0%', '100%'], opacity: [0, 1, 1, 0] } : { offsetDistance: '40%' }} transition={l ? { duration: 8, repeat: Infinity, ease: 'easeInOut' } : { duration: 0 }} />
      <path d="M142 280V150H226V280Z" fill="#1d3247" /><path d="M136 146H232V156H136Z" fill="#2d4a63" />
      {[[154, 168], [178, 168], [202, 168], [154, 200], [202, 200], [154, 232], [178, 232], [202, 232]].map(([x, y]) => <rect key={`${x}${y}`} x={x} y={y} width="14" height="19" rx="7" fill="#35546e" />)}
      <rect x="175" y="196" width="20" height="26" rx="10" fill="#f7c873" /><path d="M181 222c0 -12 8 -12 8 0z" fill="#33221c" /><circle cx="185" cy="209" r="3.800" fill="#33221c" />
    </>
  )],
  // a cage with its door open, and the bird that was in it on its way to the sun
  habit: ['#513546', '#e8a983', (l) => (
    <>
      <circle cx="184" cy="104" r="46" fill="#fbe0b4" opacity=".16" /><circle cx="184" cy="104" r="30" fill="#fbe0b4" opacity=".85" /><Hills a="#a26a6c" b="#6e4553" y={6} />
      <path d="M0 250C70 238 160 250 240 242V280H0Z" fill="#3d2632" />
      <g transform="translate(20 42) scale(1.3)" fill="none" stroke={C} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#f0c489', '--glow': '#fff3e2', '--g': '#2a1f1c' } as CSSProperties}>
      <g className="hb" data-on={l ? '' : undefined}>
        <g className="hb-sun" fill={C} stroke="none"><circle className="hb-halo" cx="126" cy="50" r="35" fillOpacity=".09" /><circle cx="126" cy="50" r="25" fillOpacity=".2" /></g>
        <path d="M2 17 C26 7 58 12 98 5" />
        <path d="M26 11 q3 -10 13 -11 q-1 10 -13 11 z M84 8 q8 2 10 11 q-10 -1 -10 -11 z M14 13 q-1 9 6 14 q4 -9 -6 -14 z" fill={C} fillOpacity=".3" strokeWidth="2" />
        <g className="hb-cage">
          <path d="M62 10 V36" strokeWidth="2" /><circle cx="62" cy="42" r="6" strokeWidth="2.4" />
          <path d="M32 124 V78 A30 30 0 0 1 92 78 V124 Z" fill={C} fillOpacity=".08" />
          <path d="M62 48 V124 M62 48 C50 52 47 64 47 78 V124 M62 48 C74 52 77 64 77 78 V84 M32 84 H92" strokeWidth="2" opacity=".75" />
          <rect x="26" y="124" width="72" height="9" rx="4.5" fill={C} fillOpacity=".28" />
          <path className="hb-door" d="M92 84 H118 V124 H92 M105 84 V124 M92 104 H118" strokeWidth="2.2" />
        </g>
        {[[105.5, 99], [110, 90], [113.6, 81], [117, 72]].map(([x, y], k) => <circle key={x} className="hb-dot" cx={x} cy={y} r="1.5" fill={C} stroke="none" style={{ '--k': k } as CSSProperties} />)}
        {[[92, 30, 1], [106, 17, 0.72]].map(([x, y, s], k) => <g key={x} transform={`translate(${x} ${y}) scale(${s})`}><g className="hb-far" style={{ '--k': k } as CSSProperties}><path className="hb-farwing" d="M-9 -3 Q-4 -7 0 0 Q4 -7 9 -3" strokeWidth="2.4" /></g></g>)}
        <g className="hb-fly"><g className="hb-soar" fill="var(--glow)" stroke="none">
          <path className="hb-wing" d="M6 -4 C8 -13 4 -20 -3 -23 C-5 -15 -3 -7 0 -1 Z" opacity=".6" />
          <path d="M-15 7 L-9 0 C-5 -5 0 -7 5 -7 C7 -11 13 -11 14 -6 L18 -4.4 L14 -3 C13 4 5 8 -3 6 Z" /><circle cx="10.4" cy="-6.2" r="1.1" fill="var(--g)" />
          <path className="hb-wing" d="M4 -2 C1 -13 -8 -19 -17 -19 C-14 -11 -9 -3 -4 1 Z" />
        </g></g>
      </g>
      </g>
    </>
  )],
  // milk about to boil over: the flame is what you can reach
  anger: ['#8a3a28', '#f0a468', (l) => (
    <>
      <path d="M0 120C50 92 100 104 150 112S214 96 240 104V280H0Z" fill="#c4603f" /><Steam l={l} xs={[92, 116, 140]} y={104} c="#ffe9d2" />
      <motion.g animate={l ? { scaleY: [0.35, 0.5, 1.12, 0.35] } : { scaleY: 0.7 }} transition={loop(7)} style={at('114px 152px')}><path d="M66 150C60 126 82 120 92 126C100 110 126 110 134 124C146 116 168 126 162 150Z" fill="#fff3e2" /><circle cx="90" cy="138" r="5" fill="#f3d9b8" /><circle cx="118" cy="132" r="7" fill="#f3d9b8" /><circle cx="142" cy="140" r="4" fill="#f3d9b8" /></motion.g>
      <path d="M58 146H170V196C170 210 160 216 148 216H80C68 216 58 210 58 196Z" fill="#3f3a3a" /><path d="M58 146H170V158H58Z" fill="#5a5250" /><path d="M170 162H222" stroke="#2a2424" strokeWidth="11" strokeLinecap="round" /><path d="M72 168V194" stroke="#756a66" strokeWidth="5" strokeLinecap="round" />
      <path d="M62 226H166" stroke="#2a1512" strokeWidth="6" strokeLinecap="round" />
      {[76, 100, 126, 150].map((x, k) => <motion.g key={x} animate={l ? { scaleY: [1, 1.35, 0.85, 1] } : {}} transition={loop(1.3 + k * 0.2, k * 0.15)} style={at(`${x}px 250px`)}><path d={`M${x} 226C${x + 12} 238 ${x + 9} 250 ${x} 250S${x - 12} 238 ${x} 226Z`} fill="#f7a23a" /><path d={`M${x} 236C${x + 5} 242 ${x + 4} 250 ${x} 250S${x - 5} 242 ${x} 236Z`} fill="#fdeab4" /></motion.g>)}
      <path d="M0 250H240V280H0Z" fill="#5a2318" /><circle cx="206" cy="264" r="10" fill="#f3c791" /><path d="M206 264l6 -6" stroke="#5a2318" strokeWidth="3.400" strokeLinecap="round" />
    </>
  )],
  // the same house drawn twice, a little apart, and a window that stays where it is
  real: ['#2f2950', '#a996c9', (l) => (
    <>
      <Stars l={l} p={[[34, 58, 1.8], [70, 34, 1.4], [196, 52, 2], [168, 88, 1.4], [212, 112, 1.6]]} /><path d="M52 92a22 22 0 1 0 32 -20a18 18 0 0 1 -32 20z" fill="#f4ecd6" />
      <Hills a="#7a6aa6" b="#4f4580" /><path d="M0 238C70 226 160 238 240 230V280H0Z" fill="#2b2547" />
      {([[-9, '#c79ad0', 0], [10, '#8fb6d8', 1.5]] as const).map(([dx, c, d]) => <motion.path key={dx} d="M78 240V168L126 128L174 168V240Z" fill="none" stroke={c} strokeWidth="4" strokeLinejoin="round" animate={l ? { x: [dx, -dx * 0.3, dx], y: [-4, 3, -4], opacity: [0.85, 0.3, 0.85] } : { x: dx, y: -4, opacity: 0.6 }} transition={loop(7, d)} />)}
      <path d="M78 240V168L126 128L174 168V240Z" fill="#5d5194" /><path d="M126 128L174 168V240H126Z" fill="#514684" /><path d="M66 172L126 120L186 172" fill="none" stroke="#2b2547" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
      <motion.circle cx="126" cy="196" r="46" fill="#f7c873" animate={l ? { opacity: [0.12, 0.26, 0.12] } : { opacity: 0.18 }} transition={loop(5)} /><path d="M108 218V194a18 18 0 0 1 36 0V218Z" fill="#f7c873" /><path d="M126 176V218M108 198H144" stroke="#5d5194" strokeWidth="4" />
      <path d="M126 240C120 252 138 262 128 280H156C160 264 138 254 140 240Z" fill="#6a5ea0" />
    </>
  )],
  // the one who sits by the bed all night, with a shawl round their own shoulders
  carer: ['#35554a', '#dfc49a', (l) => (
    <>
      <path d="M74 150V84a42 42 0 0 1 84 0V150Z" fill="#223c42" /><path d="M126 66a17 17 0 1 0 13 26a14 14 0 0 1 -13 -26z" fill="#f4ecd6" /><Stars l={l} p={[[92, 78, 1.5], [104, 112, 1.3], [142, 116, 1.5]]} /><path d="M74 150V84a42 42 0 0 1 84 0V150M116 44V150M74 104H158" fill="none" stroke="#f3e2c4" strokeWidth="5" /><path d="M66 150H166V158H66Z" fill="#f3e2c4" />
      <path d="M0 230H240V280H0Z" fill="#2b4238" /><path d="M0 230H240V237H0Z" fill="#446a5b" />
      <path d="M100 262V196M232 262V214M100 224H234" stroke="#8a5a2b" strokeWidth="8" strokeLinecap="round" /><path d="M108 220C108 204 126 206 140 206C160 190 214 194 230 220Z" fill="#c4603f" /><path d="M150 201C158 208 158 214 156 220M182 197C190 206 190 214 188 220" stroke="#e8955a" strokeWidth="3.600" fill="none" strokeLinecap="round" /><ellipse cx="122" cy="208" rx="17" ry="9" fill="#fff6e4" /><circle cx="122" cy="199" r="9.500" fill="#a86c4c" /><path d="M112 198a10 10 0 0 1 20 -2c-6 -4 -14 -3 -20 2z" fill="#e8e4dc" />
      <Sitter x={58} y={262} s={1.75} shirt="#d49a4a" seat="#1f332b" /><path d="M24 214C36 192 80 192 92 214L88 228C70 214 46 214 28 228Z" fill="#7b2f2a" />
      <g><path d="M208 170H226V188H208Z" fill="#fff6e4" /><path d="M211 163H223V170H211Z" fill="#b04a2e" /><path d="M200 188H238V195H200Z" fill="#8a5a2b" /></g><motion.circle cx="190" cy="176" r="24" fill="#f7c873" animate={l ? { opacity: [0.16, 0.36, 0.16] } : { opacity: 0.24 }} transition={loop(5)} />
    </>
  )],
}
