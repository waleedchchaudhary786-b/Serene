import type { SVGProps } from 'react'
import { useLive } from '../../utils/motion'
import { SPOTS, type SpotId } from './spots'

/* A figure sitting cross-legged, as if to breathe: the part you tap lights up and does what anxiety does to it (thoughts
   rising, the heart racing, the stomach turning, hands shaking, shoulders braced). Its styles are the .bx rules in index.css. */
const HEART = 'M0 14 C-21 0 -17 -16 -7 -15 C-3 -15 0 -11 0 -8 C0 -11 3 -15 7 -15 C17 -16 21 0 0 14Z', MIRROR = 'translate(320 0) scale(-1 1)'
const skin = '#35675a', leg = '#284f45', warm = '#f6a862', pale = '#f3ecdf', shin = 'M62 304 C92 318 140 326 192 326'
type Look = SVGProps<SVGPathElement>
const out: Look = { fill: 'none', stroke: 'var(--alert)', strokeWidth: 3, strokeLinecap: 'round' }, limb: Look = { fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' }
/** drawn once, and once more in the mirror */
const both = (f: () => React.ReactNode) => [0, 1].map((t) => <g key={t} transform={t ? MIRROR : undefined}>{f()}</g>)
const delay = (s: number) => ({ animationDelay: `${s}s` })

export function BodyFigure({ at, pick }: { at: SpotId; pick: (id: SpotId) => void }) {
  const [box, live] = useLive<SVGSVGElement>('10%')
  const spot = SPOTS.find((x) => x.id === at)!
  const ln = (id: SpotId): Look => ({ className: 'bx-t', fill: 'none', stroke: at === id ? warm : pale, strokeOpacity: at === id ? 1 : 0.55, strokeWidth: 2.6, strokeLinecap: 'round', strokeLinejoin: 'round' })
  return (
    <svg ref={box} viewBox="0 0 320 370" className={`bx block w-full ${live?'bx-on':''}`}><defs><radialGradient id="bx-aura"><stop offset="0" stopColor={warm} stopOpacity=".42" />
<stop offset="1" stopColor={warm} stopOpacity="0" /></radialGradient></defs>
<circle className="bx-sun bx-c" cx="160" cy="134" r="112" style={{fill:'color-mix(in oklab, var(--glow) 34%, var(--surface))'}} />
<path d="M0 312 C60 290 116 296 172 306 S276 296 320 304 V370 H0Z" style={{fill:'color-mix(in oklab, var(--accent) 20%, var(--surface))'}} />
<ellipse cx="160" cy="341" rx="126" ry="15" style={{fill:'color-mix(in oklab, var(--glow) 72%, var(--surface))'}} />
{both(()=><path {...limb} d="M136 284 C104 284 78 292 62 304" stroke={leg} strokeWidth="36" />)}
<path {...limb} transform={MIRROR} d={shin} stroke={leg} strokeWidth="30" />
<path {...limb} d={shin} stroke="#1f3f37" strokeWidth="34" />
<path {...limb} d={shin} stroke={leg} strokeWidth="30" />
<g className="bx-breath"><ellipse cx="160" cy="76" rx="31" ry="37" fill={skin} />
{both(()=><circle cx="129" cy="80" r="6" fill={skin} />)}
<path d="M146 100 V120 C146 132 132 137 116 141 C104 144 98 152 98 164 L112 200 C117 224 118 246 110 288 C140 298 180 298 210 288 C202 246 203 224 208 200 L222 164 C222 152 216 144 204 141 C188 137 174 132 174 120 V100Z" fill={skin} />
{both(()=><path {...limb} d="M110 154 C98 182 87 204 81 228 C76 246 70 260 65 272" stroke={skin} strokeWidth="24" />)}
{both(()=><g className={at==='hands'?'bx-shake':''}><ellipse className="bx-t" cx="62" cy="281" rx="14" ry="10" fill={at==='hands'?warm:'#4a8071'} /></g>)}
{[spot.x,320-spot.x].map((x,i)=><circle key={i} className="bx-aura" r="48" fill="url(#bx-aura)" style={{transform:`translate(${x}px, ${spot.y}px)`}} />)}
<g className={at==='head'?'bx-pulse bx-c':''}>{both(()=><path {...ln('head')} d="M160 51 C153 44 142 49 142 57 C134 60 134 71 140 75 C141 85 153 88 160 81 V51 M142 57 C146 57 149 59 150 62 M140 75 C145 76 149 73 150 69 M160 71 C156 70 154 72 153 76" />)}</g>
<path {...ln('chest')} d="M160 138 V154 M160 154 L151 163 M160 154 L169 163" />
{both(()=><path {...ln('chest')} className={`bx-t bx-lung bx-c ${at==='chest'?'bx-quick':''}`} d="M151 160 C143 152 130 162 126 180 C123 194 123 203 128 205 C136 207 149 203 151 195Z" fill={at==='chest'?warm:pale} fillOpacity=".12" />)}
<g transform="translate(160 184) scale(.85)">{at==='chest'&&[0,.95].map(e=><path key={e} className="bx-wave bx-c" style={delay(e)} d={HEART} fill="none" stroke={warm} strokeWidth="1.6" />)}
<path className={`bx-t bx-c ${at==='chest'?'bx-beat':''}`} d={HEART} fill={at==='chest'?warm:'#a9bdb0'} stroke={skin} strokeWidth="3.5" /></g>
<g className={at==='gut'?'bx-squirm bx-c':''}><path {...ln('gut')} strokeWidth={4.5} d="M160 215 C160 225 138 222 138 232 C138 243 182 233 182 245 C182 256 138 246 138 258 C138 269 160 264 160 273" /></g>
{both(()=><g className={at==='body'?'bx-arc':''}><path {...ln('body')} d="M138 136 C130 142 120 145 112 150 M104 156 C96 176 88 194 82 214 M112 160 C104 180 96 198 90 217" /></g>)}
{at==='head'&&<g className="bx-in">{[[132,30,4,0],[150,20,6,-.9],[172,24,4.5,-1.7],[190,32,3.5,-.5],[161,34,3,-2.1]].map(([e,t,n,r])=><circle key={e} className="bx-rise" style={delay(r)} cx={e} cy={t} r={n} fill="var(--alert)" />)}</g>}
{at==='hands'&&<g className="bx-in">{both(()=><><path {...out} className="bx-arc" d="M39 270 Q32 281 39 292" />
<path {...out} className="bx-arc" style={delay(-.45)} strokeWidth={2.4} d="M29 264 Q19 281 29 298" /></>)}</g>}
{at==='body'&&<g className="bx-in">{both(()=><><path {...out} className="bx-arc" d="M86 150 Q91 135 106 130" />
<path {...out} className="bx-arc" style={delay(-.45)} strokeWidth={2.4} d="M75 147 Q82 126 102 119" /></>)}</g>}</g>
{SPOTS.map((n,r)=><g key={n.id} onClick={()=>pick(n.id)} className="cursor-pointer" role="button" tabIndex={0} aria-label={n.t} aria-pressed={at===n.id} onKeyDown={e=>{(e.key==='Enter'||e.key===' ')&&(e.preventDefault(),pick(n.id))}}>{at!==n.id&&<circle className="bx-ring bx-c" style={delay(r*.45)} cx={n.x} cy={n.y} r="22" fill="none" stroke={pale} strokeWidth="2" />}
<circle cx={n.x} cy={n.y} r="28" fill="transparent" />
{(n.id==='hands'||n.id==='body')&&<circle cx={320-n.x} cy={n.y} r="28" fill="transparent" />}</g>)}</svg>
  )
}
