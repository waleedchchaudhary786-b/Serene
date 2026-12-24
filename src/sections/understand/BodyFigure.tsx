import type { SVGProps } from 'react'
import { useLive } from '../../utils/motion'
import { SPOTS, type SpotId } from './spots'

/* A figure sitting cross-legged, as if to breathe: the part you tap lights up and does what anxiety does to it (thoughts
   rising, quick breaths, hands shaking, shoulders braced), with the valley and its low sun behind. Its styles are the .bx rules in index.css. */
const MIRROR = 'translate(320 0) scale(-1 1)'
const warm = 'var(--glow)', pale = '#f3ecdf', ARCH = 'M10 352 V160 A150 150 0 0 1 310 160 V352Z'
const FIGURE = 'M160 38 C177 38 187 50 187 68 C192 67 194 74 192 81 C191 86 188 88 186 87 C184 97 179 104 174 109 C173 112 173 116 173 120 C173 132 183 137 199 142 C217 147 227 156 231 172 C236 193 241 212 248 230 C255 246 263 259 272 270 C286 274 298 288 298 305 C298 322 284 332 262 336 C232 343 196 346 160 346 C124 346 88 343 58 336 C36 332 22 322 22 305 C22 288 34 274 48 270 C57 259 65 246 72 230 C79 212 84 193 89 172 C93 156 103 147 121 142 C137 137 147 132 147 120 C147 116 147 112 146 109 C141 104 136 97 134 87 C132 88 129 86 128 81 C126 74 128 67 133 68 C133 50 143 38 160 38Z M207 186 C211 204 219 222 228 237 C236 250 245 262 254 272 C240 270 224 272 212 279 C203 264 200 247 201 230 C202 214 205 200 207 186Z M113 186 C109 204 101 222 92 237 C84 250 75 262 66 272 C80 270 96 272 108 279 C117 264 120 247 119 230 C118 214 115 200 113 186Z'
const FOLDS = 'M146 109 C151 116 169 116 174 109 M145 137 Q160 154 175 137 M113 188 C113 180 111 174 107 168 M207 188 C207 180 209 174 213 168 M252 307 C220 307 180 314 132 338 M68 307 C98 307 128 314 152 328'
const PALM = 'M48 270 C38 280 36 292 42 298 C48 303 58 298 62 290 C65 284 67 278 66 272'
const out: SVGProps<SVGPathElement> = { fill: 'none', stroke: 'var(--alert)', strokeWidth: 3, strokeLinecap: 'round' }
/** drawn once, and once more in the mirror */
const both = (f: () => React.ReactNode) => [0, 1].map((t) => <g key={t} transform={t ? MIRROR : undefined}>{f()}</g>)
const delay = (s: number) => ({ animationDelay: `${s}s` })

export function BodyFigure({ at, pick }: { at: SpotId; pick: (id: SpotId) => void }) {
  const [box, live] = useLive<SVGSVGElement>('10%')
  const spot = SPOTS.find((x) => x.id === at)!
  return (
    <svg ref={box} viewBox="0 0 320 370" className={`bx block w-full ${live?'bx-on':''}`}><defs><linearGradient id="bx-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--sky-1)" />
<stop offset=".45" stopColor="var(--sky-2)" />
<stop offset=".75" stopColor="var(--sky-3)" /></linearGradient>
<linearGradient id="bx-body" gradientUnits="userSpaceOnUse" x1="0" y1="150" x2="0" y2="346"><stop offset="0" stopColor="var(--bx-fig)" />
<stop offset="1" stopColor="var(--bx-leg)" /></linearGradient>
<clipPath id="bx-arch"><path d={ARCH} /></clipPath>
<pattern id="bx-jaali" width="72" height="72" patternUnits="userSpaceOnUse" patternTransform="translate(160 0) scale(.5)"><path d="M36 6 45 27 66 36 45 45 36 66 27 45 6 36 27 27Z M15 15 57 15 57 57 15 57Z M0 0 15 15M72 0 57 15M0 72 15 57M72 72 57 57" fill="none" stroke="var(--lattice)" strokeWidth="1.4" /></pattern></defs>
<defs><radialGradient id="bx-aura"><stop offset="0" stopColor={warm} stopOpacity=".6" />
<stop offset="1" stopColor={warm} stopOpacity="0" /></radialGradient></defs>
<rect width="320" height="370" fill="url(#bx-jaali)" opacity=".22" />
<g clipPath="url(#bx-arch)"><rect width="320" height="370" fill="url(#bx-sky)" />
{[[62,92,1.3],[88,58,1],[118,34,1.4],[46,140,1],[204,34,1],[284,136,1.3],[96,104,.9]].map(([e,t,n])=><circle key={e} cx={e} cy={t} r={n} fill="var(--star)" />)}
<circle cx="244" cy="84" r="44" fill="var(--disc-halo)" opacity=".28" />
<circle className="bx-sun bx-c" cx="244" cy="84" r="29" fill="var(--disc)" />
<path d="M0 214 C54 184 108 192 166 208 S270 190 320 200 V370 H0Z" fill="var(--hill-1)" />
<path d="M0 246 C62 236 104 216 170 232 S278 246 320 226 V370 H0Z" fill="var(--hill-2)" />
<path d="M0 292 C60 270 116 276 172 286 S276 276 320 284 V370 H0Z" fill="var(--hill-3)" /></g>
<path d={ARCH} fill="none" stroke="var(--line)" strokeWidth="2" />
<ellipse cx="160" cy="340" rx="124" ry="13" fill="var(--peach)" />
<rect x="3" y="351" width="314" height="7" rx="3.5" fill="var(--bx-leg)" />
<g className={`bx-breath ${at==='chest'?'bx-quick':''}`}><path d={FIGURE} fillRule="evenodd" fill="url(#bx-body)" />
<path d={FOLDS} fill="none" stroke="var(--bx-line)" strokeWidth="2" strokeLinecap="round" opacity=".6" />
{both(()=><g className={at==='hands'?'bx-shake':''}><path className="bx-t" d={PALM} fill={at==='hands'?warm:'transparent'} stroke="var(--bx-line)" strokeWidth="2" strokeLinecap="round" strokeOpacity={at==='hands'?0:.6} /></g>)}
{[spot.x,320-spot.x].map((x,i)=><circle key={i} className="bx-aura" r="48" fill="url(#bx-aura)" style={{transform:`translate(${x}px, ${spot.y}px)`}} />)}
{at==='head'&&<g className="bx-in">{[[132,30,4,0],[150,20,6,-.9],[172,24,4.5,-1.7],[190,32,3.5,-.5],[161,34,3,-2.1]].map(([e,t,n,r])=><circle key={e} className="bx-rise" style={delay(r)} cx={e} cy={t} r={n} fill="var(--alert)" />)}</g>}
{at==='hands'&&<g className="bx-in">{both(()=><><path {...out} className="bx-arc" d="M38 261 Q25 267 18 281" />
<path {...out} className="bx-arc" style={delay(-.45)} strokeWidth={2.4} d="M34 250 Q19 257 11 273" /></>)}</g>}
{at==='body'&&<g className="bx-in">{both(()=><><path {...out} className="bx-arc" d="M86 150 Q91 135 106 130" />
<path {...out} className="bx-arc" style={delay(-.45)} strokeWidth={2.4} d="M75 147 Q82 126 102 119" /></>)}</g>}</g>
{SPOTS.map((n,r)=><g key={n.id} onClick={()=>pick(n.id)} className="cursor-pointer" role="button" tabIndex={0} aria-label={n.t} aria-pressed={at===n.id} onKeyDown={e=>{(e.key==='Enter'||e.key===' ')&&(e.preventDefault(),pick(n.id))}}>{at!==n.id&&<circle className="bx-ring bx-c" style={delay(r*.45)} cx={n.x} cy={n.y} r="22" fill="none" stroke={pale} strokeWidth="2" />}
{at!==n.id&&(n.id==='hands'||n.id==='body'?[n.x,320-n.x]:[n.x]).map(t=><circle key={t} cx={t} cy={n.y} r="4" fill={pale} opacity=".7" />)}
<circle cx={n.x} cy={n.y} r="28" fill="transparent" />
{(n.id==='hands'||n.id==='body')&&<circle cx={320-n.x} cy={n.y} r="28" fill="transparent" />}</g>)}</svg>
  )
}
