import type { ReactNode } from 'react'
import { motion } from '../utils/loop'
import { useTurns } from '../utils/motion'
import { Sitter } from '../components/LandFoot'

/* Five windows for the five steps, telling one story: two friends, from the first question at dusk to chai the next week.
   They sit a little closer in each one. */
const loop = (d: number, delay = 0) => ({ duration: d, repeat: Infinity, ease: 'easeInOut' as const, delay })
const Two = ({ gap, y = 250 }: { gap: number; y?: number }) => <><Sitter x={120 - gap} y={y} s={1.25} shirt="#d49a4a" seat="#22392f" /><Sitter x={120 + gap} y={y} s={1.25} shirt="#f3e2c4" seat="#22392f" hair="#3a2a20" /></>
const Hills = ({ a, b }: { a: string; b: string }) => <><path d="M0 178C44 152 92 166 136 168S208 150 240 160V280H0Z" fill={a} /><path d="M0 226C60 210 140 232 240 216V280H0Z" fill={b} /></>

const SCENE: [string, string, (l: boolean) => ReactNode][] = [
  // ask: a small question, said out loud
  ['#3b5670', '#e8b48c', (l) => <><circle cx="58" cy="112" r="34" fill="#fbe0b4" opacity=".3" /><circle cx="58" cy="112" r="20" fill="#f7c873" /><Hills a="#7c8f96" b="#355747" /><Two gap={56} />
    <motion.g animate={l ? { y: [0, -5, 0] } : {}} transition={loop(4)}><path d="M84 96H146a14 14 0 0 1 14 14V130a14 14 0 0 1 -14 14H104L86 160L90 144a14 14 0 0 1 -14 -14V110a14 14 0 0 1 8 -14Z" fill="#fff6e4" /><path d="M110 112a9 9 0 1 1 13 9q-5 2 -5 7" fill="none" stroke="#b04a2e" strokeWidth="5" strokeLinecap="round" /><circle cx="118" cy="136" r="3" fill="#b04a2e" /></motion.g></>],
  // be there: one of them talks for a long time, and the other stays
  ['#24304f', '#8d86ae', (l) => <><circle cx="72" cy="88" r="36" fill="#f4ecd6" opacity=".14" /><circle cx="72" cy="88" r="19" fill="#f4ecd6" /><g fill="#fdf0cf">{[[36, 130], [120, 52], [200, 74], [168, 44]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.900" />)}</g><Hills a="#5c6290" b="#2f3a60" /><Two gap={40} />
    <path d="M112 104H196a12 12 0 0 1 12 12V142a12 12 0 0 1 -12 12H176L166 168L160 154H112a12 12 0 0 1 -12 -12V116a12 12 0 0 1 12 -12Z" fill="#fff6e4" />{[118, 129, 140].map((y, k) => <motion.path key={y} d={`M114 ${y}H${k === 2 ? 160 : 194}`} stroke="#c98b6b" strokeWidth="4.500" strokeLinecap="round" initial={{ pathLength: 1 }} animate={l ? { pathLength: [0.05, 1, 1] } : { pathLength: 1 }} transition={{ duration: 6, repeat: l ? Infinity : 0, times: [0, 0.6, 1], delay: k * 0.7 }} />)}</>],
  // keep them safe: a box, closed and locked, put up out of the way together
  ['#3f6f60', '#d8c79a', (l) => <><path d="M0 0H240V206H0Z" fill="#4e7565" /><path d="M0 206H240V280H0Z" fill="#6b3d2c" /><path d="M0 206H240V213H0Z" fill="#9d5f43" /><motion.circle cx="70" cy="70" r="56" fill="#f7c873" animate={l ? { opacity: [0.14, 0.3, 0.14] } : { opacity: 0.2 }} transition={loop(5)} /><path d="M70 0V44" stroke="#22392f" strokeWidth="3" /><path d="M56 44H84L96 68H44Z" fill="#f7c873" />
    <path d="M124 128H222V137H124Z" fill="#8a5a2b" /><path d="M138 137V150M208 137V150" stroke="#8a5a2b" strokeWidth="6" strokeLinecap="round" /><rect x="142" y="86" width="62" height="42" rx="5" fill="#c4603f" /><path d="M142 98H204" stroke="#8d3a23" strokeWidth="4" /><rect x="164" y="93" width="18" height="17" rx="3.500" fill="#f7c873" /><path d="M168 94V88a5 5 0 0 1 10 0V94" fill="none" stroke="#f7c873" strokeWidth="3.600" /><Two gap={33} y={262} /></>],
  // help them connect: the call, made with someone next to you
  ['#1f3a4d', '#e39f68', (l) => <><Hills a="#8a6552" b="#33291f" /><motion.circle cx="120" cy="140" r="58" fill="#f7cf95" animate={l ? { opacity: [0.16, 0.34, 0.16] } : { opacity: 0.24 }} transition={loop(4)} />
    <rect x="98" y="92" width="44" height="76" rx="9" fill="#142a23" /><rect x="103" y="99" width="34" height="59" rx="5" fill="#e9f0ee" /><g transform="translate(106.500 114) scale(1.12)"><path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384Z" fill="#2f5d50" /></g>
    <g fill="none" stroke="#fff6e4" strokeWidth="4" strokeLinecap="round">{[0, 1].map((k) => <motion.path key={k} d={`M${152 + k * 11} ${112 - k * 7}q${9 + k * 5} ${18 + k * 7} 0 ${36 + k * 14}M${88 - k * 11} ${112 - k * 7}q${-9 - k * 5} ${18 + k * 7} 0 ${36 + k * 14}`} animate={l ? { opacity: [0.2, 1, 0.2] } : { opacity: 0.7 }} transition={loop(2.4, k * 0.4)} />)}</g><Two gap={36} y={254} /></>],
  // follow up: another day, two cups
  ['#8db3a4', '#fbe3b0', (l) => <><motion.g animate={l ? { y: [4, -4, 4] } : {}} transition={loop(9)}><circle cx="120" cy="112" r="56" fill="#f9b52e" opacity=".2" /><circle cx="120" cy="112" r="34" fill="#f7a94a" /></motion.g><Hills a="#7ea58f" b="#4e7565" /><Two gap={42} y={240} />
    <path d="M0 252H240V280H0Z" fill="#6b3d2c" /><path d="M0 246H240V254H0Z" fill="#9d5f43" />{[108, 132].map((x, k) => <g key={x}><path d={`M${x - 9} 224H${x + 9}L${x + 7} 246H${x - 7}Z`} fill="#c4603f" /><path d={`M${x - 9} 224H${x + 9}V229H${x - 9}Z`} fill="#fff0d8" /><motion.path d={`M${x} 216q-6 -7 0 -14t0 -14`} fill="none" stroke="#fff6e4" strokeWidth="3.600" strokeLinecap="round" animate={l ? { opacity: [0, 0.9, 0], y: [5, -6] } : { opacity: 0.6 }} transition={{ duration: 4, repeat: l ? Infinity : 0, delay: k * 1.3 }} /></g>)}</>],
]

export function BesideArt({ step }: { step: number }) {
  const [ref, live, turn] = useTurns<HTMLSpanElement>()
  const [top, foot, draw] = SCENE[step]
  return (
    <span ref={ref} aria-hidden="true" dir="ltr" className="beside-win">
      <svg key={turn} viewBox="0 0 240 280" preserveAspectRatio="xMidYMax slice" className="block h-full w-full">
        <defs><linearGradient id={`bs-${step}`} x1="0" x2="0" y1="0" y2="1"><stop offset=".06" stopColor={top} /><stop offset=".72" stopColor={foot} /></linearGradient></defs>
        <rect width="240" height="280" fill={`url(#bs-${step})`} />{draw(live)}
      </svg>
    </span>
  )
}
