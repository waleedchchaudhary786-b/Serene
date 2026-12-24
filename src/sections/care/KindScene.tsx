import { motion } from '../../utils/loop'
import { EXHALE } from '../../utils/motion'

/* Two people looking out over the hills. Alone at first, with a tangled thought; then the homes across the valley light up
   (you are not the only one awake), someone sits down beside you, and at the last step an arm goes round you and the day breaks. */
const HOMES = [[30, 194], [60, 187], [244, 186], [272, 178]], STARS = [[62, 70, 1.3], [98, 38, 1.1], [150, 30, 1.4], [204, 44, 1.1], [242, 82, 1.4], [180, 72, 1]]

export function KindScene({ step, chosen, still }: { step: number; chosen: boolean; still: boolean }) {
  const by = <T,>(v: T[]) => v[Math.min(step, 3)]
  const go = (duration = 1.8, delay = 0) => (still ? { duration: 0 } : { duration, delay, ease: EXHALE })
  const loop = (duration: number, delay = 0) => ({ duration, delay, repeat: Infinity, ease: 'easeInOut' as const })
  const arm = step > 1
  const person = (shirt: string, seat: string, lean: number, bow: number) => <g transform="scale(1.15)"><ellipse cx={0} cy={2} rx={40} ry={5} fill="#14251f" opacity={.3} />
<path d="M-36 2C-38 -12 -18 -17 0 -15C18 -17 38 -12 36 2Z" fill={seat} />
<path d="M-25 -3C-30 -30 -21 -47 0 -47C21 -47 30 -30 25 -3Q0 4 -25 -3Z" fill={shirt} />
<motion.g initial={false} animate={{x:lean,y:bow}} transition={go(1.4)}><path d="M0 -54V-46" stroke="#a86c4c" strokeWidth={11} strokeLinecap="round" />
<circle cx={-14.5} cy={-60} r={3.4} fill="#b97a58" />
<circle cx={14.5} cy={-60} r={3.4} fill="#b97a58" />
<circle cx={0} cy={-63} r={15} fill="#2a1f1c" /></motion.g></g>
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[20rem]" aria-hidden="true"><svg viewBox="0 0 300 300" className="block h-full w-full"><defs><clipPath id="ks-arch"><path d="M14 146A136 136 0 0 1 286 146V262A26 26 0 0 1 260 288H40A26 26 0 0 1 14 262Z" /></clipPath></defs>
<g clipPath="url(#ks-arch)"><motion.rect width={300} height={300} initial={false} animate={{fill:by(['#232f3d','#3a4560','#b07a66','#e9b48c'])}} transition={go(2.2)} />
<motion.g initial={false} animate={{opacity:by([1,.8,.2,0])}} transition={go(1.8)}>{STARS.map(([t,n,r],i)=><motion.circle key={t} cx={t} cy={n} r={r} fill="#f3ecdf" initial={false} animate={still?{opacity:.7}:{opacity:[.3,.95,.3]}} transition={still?{duration:0}:loop(3.4+i%3,i*.5)} />)}</motion.g>
{[[34,.14],[17,.2],[0,1]].map(([e,t])=><motion.circle key={e} cx={204} fill="#f7cf95" opacity={t} initial={false} animate={{cy:by([222,192,142,110]),r:by([28,30,34,38])+e}} transition={go(2.4)} />)}
<motion.path d="M0 190Q70 156 140 178Q210 198 300 158V300H0Z" initial={false} animate={{fill:by(['#2b3f45','#365257','#4e7565','#6f9384'])}} transition={go(2.2)} />
{HOMES.map(([e,n],r)=><g key={e} transform={`translate(${e} ${n})`}><path d="M-7 1V-7L0 -13L7 -7V1Z" fill="#1f3a33" />
<motion.g initial={false} animate={{opacity:step>0?1:0}} transition={go(.9,.3+r*.25)}><g fill="#f7cf95"><circle cx={0} cy={-4} r={11} opacity={.22} />
<rect x={-2.2} y={-7} width={4.4} height={5} rx={.8} /></g></motion.g></g>)}
<motion.path d="M0 214Q80 190 150 198Q224 206 300 188V300H0Z" initial={false} animate={{fill:by(['#1f3a33','#264a40','#2f5d50','#3a6f5f'])}} transition={go(2.2)} />
<motion.g initial={false} animate={{y:still?0:[0,-1.6,0]}} transition={still?{duration:0}:loop(5)}><motion.g initial={false} animate={{x:by([34,12,0,0]),opacity:step>0?1:0}} transition={go(1.5)}><g transform="translate(178 220)">{person('#f2b47e','#8a4a34',by([0,0,-3,-8]),by([0,0,0,3]))}</g></motion.g>
<g transform="translate(120 220)">{person('#f3ecdf','#4e7565',by([-3,0,2,8]),by([10,6,2,2]))}</g>
<motion.path d="M164 180C148 173 124 173 104 184" fill="none" stroke="#e39f68" strokeWidth={13} strokeLinecap="round" initial={false} animate={{pathLength:+arm,opacity:+arm}} transition={{pathLength:go(1.1,arm?.5:0),opacity:go(.25,arm?.5:0)}} />
<motion.circle cx={101} cy={186} r={6.5} fill="#b97a58" initial={false} animate={{opacity:+arm}} transition={go(.35,arm?1.35:0)} /></motion.g>
<motion.g initial={false} animate={{y:still?0:[0,-3,0]}} transition={still?{duration:0}:loop(6)}><motion.g initial={false} animate={{fill:by(['#4b3a42','#6a5257','#fff6e4','#fff6e4'])}} transition={go(1.6)}><rect x={54} y={62} width={92} height={50} rx={25} />
<circle cx={103} cy={120} r={4.6} />
<circle cx={109} cy={130} r={2.8} />
<motion.path fill="none" stroke="#e2674f" strokeWidth={3.2} strokeLinecap="round" initial={false} animate={{d:step?'M70 88C78 80 88 82 90 88S102 96 108 88S120 82 130 88':'M72 90C80 64 96 70 90 88S104 112 106 84S122 70 126 92',pathLength:chosen?1:.55,opacity:arm?0:1}} transition={go(1.2)} />
<g transform="translate(100 89)"><motion.path d="M0 14C-21 -1 -18 -16 -9 -16C-4 -16 0 -12 0 -9C0 -12 4 -16 9 -16C18 -16 21 -1 0 14Z" fill="#d9694c" initial={false} animate={{scale:arm?1:0,opacity:+arm}} transition={go(.8,arm?.8:0)} /></g></motion.g></motion.g>
<path d="M0 256Q150 230 300 250V300H0Z" fill="#1f3a33" opacity={.55} />
{step>2&&!still&&[96,126,152,184,208].map((e,t)=><motion.circle key={e} cx={e} r={t%2?2:2.8} fill="#fff6e4" initial={{cy:214,opacity:0}} animate={{cy:[214,96],opacity:[0,.9,0]}} transition={{duration:5,delay:.6+t*.9,repeat:Infinity,ease:'easeOut'}} />)}</g></svg></div>
  )
}
