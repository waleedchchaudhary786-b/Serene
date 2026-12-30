import type { CSSProperties, ReactNode } from 'react'
import { motion } from '../utils/loop'
import { useTurns } from '../utils/motion'
import { Glow, Hills, Stars, Steam, loop, mid } from './TopicArt'

/* One painted scene for each article, in the same arched window as every other place on Serene. Each shows the moment the
   article is about, with a single slow movement. They rest while off screen. */
const at = (o: string) => ({ transformBox: 'view-box' as const, transformOrigin: o })

export function ArticleArt({ id }: { id: string }) {
  const [ref, live, turn] = useTurns<HTMLDivElement>()
  const [top, foot, draw] = SCENE[id]
  return (
    <div ref={ref} aria-hidden="true" dir="ltr" className="h-full w-full">
      <svg key={turn} viewBox="0 0 240 280" preserveAspectRatio="xMidYMax slice" className="block h-full w-full">
        <defs><linearGradient id={`aa-${id}`} x1="0" x2="0" y1="0" y2="1"><stop offset=".08" stopColor={top} /><stop offset=".72" stopColor={foot} /></linearGradient></defs>
        <rect width="240" height="280" fill={`url(#aa-${id})`} />
        {draw(live)}
      </svg>
    </div>
  )
}

const SCENE: Record<string, [string, string, (l: boolean) => ReactNode]> = {
  // help is on the road: an ambulance crossing the evening, and the beat it is hurrying for
  'panic-attack-or-heart-attack': ['#7d3a34', '#f0b48a', (l) => (
    <>
      <Glow x={182} y={92} r={17} c="#ffe2b6" l={l} />
      <motion.path d="M-4 140H62l10 -20 14 44 16 -66 14 58 9 -16H244" fill="none" stroke="#fff1de" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={l ? { pathLength: [0, 1, 1], opacity: [0.95, 0.95, 0] } : { pathLength: 1, opacity: 0.8 }} transition={{ duration: 5, times: [0, 0.6, 1], repeat: l ? Infinity : 0, ease: 'easeInOut' }} />
      <path d="M0 196C50 180 96 190 140 186S212 180 240 186V280H0Z" fill="#9c5140" /><path d="M0 226H240V280H0Z" fill="#4a2a2b" /><path d="M8 254H40M66 254H98M124 254H156M182 254H214" stroke="#f0b48a" strokeWidth="4" strokeLinecap="round" opacity=".6" />
      <motion.g animate={l ? { x: [-10, 12, -10] } : {}} transition={loop(12)}>
        <path d="M58 176h84v54H52v-46a8 8 0 0 1 6 -8Z" fill="#fff6ea" /><path d="M142 190h22c8 0 14 6 18 14l6 12v14h-46Z" fill="#fff6ea" /><path d="M150 197h13c5 0 9 4 12 10h-25Z" fill="#8fb4b8" /><path d="M52 212H188V220H52Z" fill="#c2452f" />
        <path d="M90 186h12v8h8v12h-8v8H90v-8h-8v-12h8Z" fill="#c2452f" />
        <motion.rect x="106" y="168" width="20" height="9" rx="4" fill="#ff9a6a" animate={l ? { opacity: [0.35, 1, 0.35] } : {}} transition={loop(1.8)} />
        <g fill="#2a1a1c"><circle cx="80" cy="232" r="12" /><circle cx="160" cy="232" r="12" /></g><g fill="#c9b8a6"><circle cx="80" cy="232" r="5" /><circle cx="160" cy="232" r="5" /></g>
      </motion.g>
    </>
  )],
  // three in the morning: the clock, the moon in the window, and someone sitting up on the edge of the bed
  'ghabrahat-at-night': ['#1b2446', '#3f4d80', (l) => (
    <>
      <path d="M22 34H124V164H22Z" fill="#131b38" /><path d="M30 42H116V156H30Z" fill="#3a4a86" /><circle cx="86" cy="80" r="17" fill="#fbeccb" /><circle cx="93" cy="75" r="14" fill="#3a4a86" />
      <Stars l={l} p={[[46, 62, 1.8], [58, 98, 1.5], [102, 116, 1.7], [44, 126, 1.4]]} /><path d="M73 42V156M30 100H116" stroke="#131b38" strokeWidth="5" />
      <motion.path d="M20 30C34 70 26 120 34 172H14V30Z" fill="#8d7fae" animate={l ? { skewX: [0, -4, 0] } : {}} transition={loop(8)} style={at('20px 30px')} />
      <circle cx="184" cy="78" r="27" fill="#f3e6cb" /><circle cx="184" cy="78" r="22" fill="#fffaf0" /><path d="M184 78V60M184 78H197" stroke="#27335a" strokeWidth="4" strokeLinecap="round" />
      <motion.path d="M184 78L170 88" stroke="#c4603f" strokeWidth="2.4" strokeLinecap="round" animate={l ? { rotate: [0, 360] } : {}} transition={{ duration: 60, repeat: Infinity, ease: 'linear' }} style={at('184px 78px')} />
      <path d="M0 252H240V280H0Z" fill="#151d3b" /><path d="M96 212H244V256H96Z" fill="#5d5b92" /><path d="M92 204c0 -8 6 -12 14 -12H244V222H92Z" fill="#e8dff0" /><path d="M150 192C176 180 214 184 244 190V230H142C140 214 142 202 150 192Z" fill="#a08cc0" />
      <path d="M96 256v14M228 256v14" stroke="#39386a" strokeWidth="7" strokeLinecap="round" />
      <motion.g animate={l ? { scaleY: [1, 1.025, 1] } : {}} transition={loop(7)} style={at('112px 206px')}><path d="M96 206C92 176 98 152 112 152S134 176 132 206Z" fill="#d98a5a" /><circle cx="110" cy="138" r="14" fill="#c98f6c" /><path d="M96 138c-2 -16 10 -22 18 -20 10 2 12 12 10 18 -8 -2 -14 -6 -18 -10 -2 6 -6 10 -10 12Z" fill="#241c2c" /></motion.g>
      <path d="M102 204C98 222 92 234 90 254M120 204C116 224 112 236 112 254" stroke="#3b4a80" strokeWidth="13" strokeLinecap="round" />
    </>
  )],
  // a tap left running: the same drop, the same ring, again and again, and a towel waiting for when it is enough
  'waswas-or-ocd': ['#4b3d66', '#cdb6d6', (l) => (
    <>
      <path d="M0 40H240V44H0ZM0 92H240V96H0ZM0 144H240V148H0ZM58 0H62V200H58ZM118 0H122V200H118ZM178 0H182V200H178Z" fill="#fff" opacity=".09" />
      <Glow x={56} y={76} r={14} c="#fbe3c0" l={l} d={9} />
      <path d="M190 84H150c-14 0 -24 8 -24 20v8" fill="none" stroke="#efe4d2" strokeWidth="13" strokeLinecap="round" /><path d="M158 66h22M169 66v16" stroke="#efe4d2" strokeWidth="8" strokeLinecap="round" /><path d="M190 68h50v32h-50Z" fill="#d9c8b4" />
      <motion.path d="M126 124c-5 8 -7 11 -7 15a7 7 0 0 0 14 0c0 -4 -2 -7 -7 -15Z" fill="#bfe0e6" animate={l ? { y: [0, 74], opacity: [0, 1, 1, 0] } : { y: 20 }} transition={l ? { duration: 2.6, repeat: Infinity, ease: 'easeIn', times: [0, 0.2, 0.92, 1] } : { duration: 0 }} />
      <path d="M30 206H222C218 244 186 262 126 262S34 244 30 206Z" fill="#f6eddd" /><ellipse cx="126" cy="207" rx="96" ry="17" fill="#e4d6c2" /><ellipse cx="126" cy="208" rx="84" ry="12.500" fill="#7fa9b8" />
      <g fill="none" stroke="#e6f5f6" strokeWidth="2.6">{[0, 1].map((k) => <motion.ellipse key={k} cx="126" cy="208" rx="66" ry="9.500" animate={l ? { scale: [0.08, 1], opacity: [0.95, 0] } : { scale: 0.4 + k * 0.4, opacity: 0.6 }} transition={l ? { duration: 5.2, repeat: Infinity, delay: 2.5 + k * 2.6, ease: 'easeOut' } : { duration: 0 }} style={mid} />)}</g>
      <path d="M110 258H142V280H110Z" fill="#e4d6c2" /><path d="M10 150H48" stroke="#efe4d2" strokeWidth="6" strokeLinecap="round" /><path d="M14 150H44V198C38 202 20 202 14 198Z" fill="#c4603f" /><path d="M14 184H44M14 190H44" stroke="#f3c9a2" strokeWidth="2.6" />
    </>
  )],
  // the bag is packed by the door, the lamp is low, and the paper is only in the morning
  'night-before-board-exam': ['#1f3f4e', '#5d8790', (l) => (
    <>
      <path d="M26 30H112V128H26Z" fill="#17303c" /><path d="M33 37H105V121H33Z" fill="#35596c" /><Stars l={l} p={[[50, 58, 1.8], [88, 52, 1.6], [70, 84, 1.4], [92, 100, 1.7]]} /><path d="M69 37V121" stroke="#17303c" strokeWidth="5" />
      <motion.path d="M168 92L214 196H122Z" fill="#fbe0a8" animate={l ? { opacity: [0.2, 0.34, 0.2] } : { opacity: 0.26 }} transition={loop(7)} />
      <path d="M150 72h36l14 26h-64Z" fill="#e9a35a" /><path d="M168 98v96" stroke="#e8dcc4" strokeWidth="5" strokeLinecap="round" />
      <path d="M0 192H240V204H0Z" fill="#c98f5f" /><path d="M0 204H240V280H0Z" fill="#21414d" /><path d="M20 204V280M220 204V280" stroke="#b57b4c" strokeWidth="9" />
      <path d="M144 184h52v8h-52Z" fill="#f3e2c4" /><path d="M148 176h46v8h-46Z" fill="#b04a2e" /><path d="M146 168h44v8h-44Z" fill="#dfeae6" />
      <path d="M40 192V148c0 -20 12 -30 30 -30s30 10 30 30v44Z" fill="#b8492f" /><path d="M56 120c0 -14 28 -14 28 0" fill="none" stroke="#8a3524" strokeWidth="6" strokeLinecap="round" /><path d="M48 158h44v26H48Z" fill="#cf6343" /><path d="M48 166H92" stroke="#8a3524" strokeWidth="3" /><rect x="66" y="162" width="8" height="9" rx="2" fill="#f3d9a6" />
      <path d="M88 136l10 -26 6 3 -8 26Z" fill="#f0b45f" /><path d="M98 110l5 -5 1 8Z" fill="#2a1f1c" />
      <g><circle cx="118" cy="180" r="12" fill="#f3e2c4" /><circle cx="118" cy="180" r="8.500" fill="#fffaf0" /><path d="M118 180V174M118 180H122" stroke="#21414d" strokeWidth="2.400" strokeLinecap="round" /></g>
    </>
  )],
  // the road that was planned is closed; two others leave from the same place
  'failed-fsc-or-a-levels': ['#6f7a45', '#f4d9a0', (l) => (
    <>
      <Glow x={120} y={104} r={23} c="#fff0c9" l={l} /><Hills a="#a3a765" b="#7d8748" y={-8} />
      <path d="M0 206C60 190 176 190 240 206V280H0Z" fill="#59652f" />
      <path d="M96 280C100 250 108 232 116 218C100 206 66 204 34 190L42 183C76 194 108 196 124 208C140 194 172 190 206 172L213 180C184 198 148 204 136 220C142 236 146 254 148 280Z" fill="#f2e3bd" />
      <path d="M122 268V256M121 246V236M100 203l-10 -4M78 195l-10 -4M150 200l10 -5M172 189l10 -5" stroke="#b59a5a" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M178 244V146" stroke="#6b4a2c" strokeWidth="8" strokeLinecap="round" /><path d="M178 152h40l12 11 -12 11h-40Z" fill="#c4603f" /><path d="M178 180h-40l-12 11 12 11h40Z" fill="#fff4dc" /><path d="M190 163h22M146 191h22" strokeWidth="4" strokeLinecap="round" stroke="#fff4dc" /><path d="M146 191h22" stroke="#8a7a45" strokeWidth="4" strokeLinecap="round" />
      <motion.g animate={l ? { y: [0, -3, 0] } : {}} transition={loop(6)}><path d="M112 252C110 228 114 216 122 216S136 228 134 252Z" fill="#2f5d50" /><circle cx="123" cy="206" r="9.500" fill="#c98f6c" /><path d="M113 206c-1 -11 7 -14 12 -13 6 1 9 7 8 12 -7 0 -14 -2 -20 1Z" fill="#2a1f1c" /><path d="M114 226h9v15h-9Z" fill="#d49a4a" /></motion.g>
    </>
  )],
  // a bunk that is not yet yours: home in a frame on the wall, and a call coming in
  'hostel-mental-health-guide': ['#8d4a2b', '#e9b487', (l) => (
    <>
      <path d="M20 44H62V84H20Z" fill="#6d3820" /><path d="M25 49H57V79H25Z" fill="#fbe6c2" /><path d="M25 79V68l16 -11 16 11v11Z" fill="#c4603f" /><path d="M37 70h8v9h-8Z" fill="#6d3820" />
      <path d="M92 30V262M222 30V262" stroke="#5c3220" strokeWidth="9" strokeLinecap="round" /><path d="M92 92H222V108H92Z" fill="#7a4429" /><path d="M96 78H218V94H96Z" fill="#f3e2c4" /><path d="M150 70c22 -6 48 -2 68 6v18h-74c-2 -10 0 -18 6 -24Z" fill="#87a08a" />
      <path d="M92 202H222V218H92Z" fill="#7a4429" /><path d="M96 186H218V204H96Z" fill="#f3e2c4" /><path d="M196 186c0 -8 4 -12 12 -12s12 4 12 12Z" fill="#fff8ec" />
      <path d="M104 186C100 160 108 142 122 142S142 160 142 186Z" fill="#2f5d50" /><circle cx="122" cy="128" r="13" fill="#c98f6c" /><path d="M108 130c-3 -16 8 -20 16 -19 9 1 13 9 11 17 -8 0 -12 -4 -16 -8 -3 6 -7 8 -11 10Z" fill="#2a1f1c" /><path d="M112 186c14 -2 32 0 44 4l-2 26M130 186c10 6 10 16 6 30" fill="none" stroke="#3b4a6b" strokeWidth="12" strokeLinecap="round" />
      <path d="M134 158l14 -8" stroke="#c98f6c" strokeWidth="7" strokeLinecap="round" /><rect x="146" y="132" width="15" height="25" rx="3" fill="#2a1f1c" /><motion.rect x="148.500" y="135" width="10" height="18" rx="1.500" fill="#ffe2a8" animate={l ? { opacity: [0.55, 1, 0.55] } : {}} transition={loop(3.4)} />
      <motion.g fill="none" stroke="#fff1d8" strokeWidth="3" strokeLinecap="round" animate={l ? { opacity: [0, 0.9, 0] } : { opacity: 0.6 }} transition={loop(3.4)}><path d="M168 134q6 8 0 17M176 129q10 13 0 27" /></motion.g>
      <path d="M0 262H240V280H0Z" fill="#5c3220" /><path d="M18 214H72V262H18Z" fill="#d49a4a" /><path d="M34 214v-10h22v10" fill="none" stroke="#8a5a26" strokeWidth="5" strokeLinejoin="round" /><path d="M28 214V262M62 214V262" stroke="#8a5a26" strokeWidth="4" />
    </>
  )],
  // two chairs, turned a little towards each other, and tea that is already poured
  'therapy-cost-pakistan': ['#3b7061', '#efd9b0', (l) => (
    <>
      <path d="M84 26H164V136H84Z" fill="#284f44" /><path d="M91 33H157V129H91Z" fill="#f8e6bf" /><path d="M91 129V104c16 -12 40 -12 66 0v25Z" fill="#87a08a" /><circle cx="134" cy="66" r="11" fill="#f0a860" /><path d="M124 33V129" stroke="#284f44" strokeWidth="5" />
      <path d="M0 226H240V280H0Z" fill="#a8683d" /><ellipse cx="120" cy="246" rx="104" ry="20" fill="#c98a5a" />
      <g><path d="M22 160c0 -20 12 -28 28 -28s26 10 26 28v46H22Z" fill="#c4603f" /><path d="M14 186c0 -10 16 -10 16 2v12h42v-12c0 -12 16 -12 16 -2v42H14Z" fill="#a84a2e" /><path d="M22 228v14M80 228v14" stroke="#4a2a1c" strokeWidth="6" strokeLinecap="round" /></g>
      <g><path d="M164 160c0 -20 12 -28 28 -28s26 10 26 28v46h-54Z" fill="#2f5d50" /><path d="M152 186c0 -10 16 -10 16 2v12h42v-12c0 -12 16 -12 16 -2v42h-74Z" fill="#244a3f" /><path d="M160 228v14M218 228v14" stroke="#1a2f28" strokeWidth="6" strokeLinecap="round" /></g>
      <path d="M96 206H144V213H96Z" fill="#5b3a24" /><path d="M120 213V244" stroke="#5b3a24" strokeWidth="6" strokeLinecap="round" /><path d="M102 194h13v8c0 4 -13 4 -13 0ZM126 194h13v8c0 4 -13 4 -13 0Z" fill="#fff8ec" /><Steam l={l} xs={[109, 133]} y={186} />
    </>
  )],
  // a certificate on the wall, and a glass going slowly over the name
  'verify-psychologist-pakistan': ['#2c4663', '#a9c3cf', (l) => (
    <>
      <path d="M0 236H240V280H0Z" fill="#23394f" /><path d="M0 230H240V240H0Z" fill="#c98f5f" />
      <path d="M36 44H204V188H36Z" fill="#8a5a36" /><path d="M45 53H195V179H45Z" fill="#fff8ea" /><path d="M53 61H187V171H53Z" fill="none" stroke="#d8bf8f" strokeWidth="2.600" />
      <path d="M88 82H152" stroke="#34516e" strokeWidth="6" strokeLinecap="round" /><path d="M76 102H164M84 114H156" stroke="#b9c4cb" strokeWidth="4" strokeLinecap="round" /><path d="M70 146c10 -14 16 6 24 -4s10 2 18 -2" fill="none" stroke="#34516e" strokeWidth="3" strokeLinecap="round" />
      <path d="M150 156l-5 22 13 -7 12 7 -5 -22Z" fill="#b8492f" /><circle cx="157" cy="146" r="15" fill="#e0a040" /><circle cx="157" cy="146" r="10" fill="#f3c877" /><path d="M151 146l5 5 8 -9" fill="none" stroke="#8a3524" strokeWidth="3.400" strokeLinecap="round" strokeLinejoin="round" />
      <motion.g animate={l ? { x: [0, 52, 60, 0], y: [0, -4, 38, 0] } : { x: 20 }} transition={{ duration: 13, repeat: l ? Infinity : 0, ease: 'easeInOut' }}><path d="M108 128L132 160" stroke="#5b3a24" strokeWidth="10" strokeLinecap="round" /><circle cx="92" cy="106" r="26" fill="#dff1f5" opacity=".55" /><circle cx="92" cy="106" r="26" fill="none" stroke="#e9d3a6" strokeWidth="6" /><path d="M78 98c2 -7 7 -11 13 -12" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" /></motion.g>
      <path d="M28 230V206c0 -4 24 -4 24 0v24Z" fill="#b04a2e" /><path d="M40 204c-8 -12 -8 -24 -2 -34 8 10 8 22 2 34ZM40 204c6 -10 14 -14 22 -14 -2 10 -10 16 -22 14Z" fill="#6f9a72" />
    </>
  )],
  // prayer beads and a prescription on the same shelf, under the same window
  'depression-and-imaan': ['#18474f', '#e9c79a', (l) => (
    <>
      <path d="M58 168V88C58 54 88 34 120 22C152 34 182 54 182 88V168Z" fill="#123940" /><path d="M67 168V90C67 62 92 44 120 33C148 44 173 62 173 90V168Z" fill="#2f6f78" /><circle cx="134" cy="84" r="17" fill="#fbecc9" /><circle cx="142" cy="79" r="14.500" fill="#2f6f78" />
      <Stars l={l} p={[[90, 92, 1.8], [104, 66, 1.5], [158, 118, 1.6], [84, 126, 1.4]]} /><path d="M67 168V150c10 0 12 -8 18 -8s8 8 18 8v-18c0 -10 34 -10 34 0v18c8 0 12 -8 18 -8s8 8 18 8v18Z" fill="#1d525a" />
      <path d="M0 196H240V208H0Z" fill="#b57b4c" /><path d="M0 208H240V280H0Z" fill="#164048" />
      <motion.g animate={l ? { rotate: [-5, 5, -5] } : {}} transition={loop(7)} style={at('66px 206px')}><path d="M66 206C44 226 44 252 66 256S88 226 66 206Z" fill="none" stroke="#e9c79a" strokeWidth="2" /><g fill="#c4603f">{[[58, 214], [51, 224], [48, 235], [51, 246], [58, 254], [74, 254], [81, 246], [84, 235], [81, 224], [74, 214]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="4.600" />)}</g><path d="M66 258v12M62 270l4 -6 4 6" stroke="#e9c79a" strokeWidth="3" strokeLinecap="round" fill="none" /></motion.g>
      <path d="M126 158h34v38h-34Z" fill="#fff8ec" /><path d="M130 150h26v9h-26Z" fill="#87a08a" /><path d="M126 170h34v16h-34Z" fill="#7ab0a8" /><path d="M143 172v12M137 178h12" stroke="#fff8ec" strokeWidth="4" strokeLinecap="round" />
      <path d="M176 178l36 -6 4 22 -36 4Z" fill="#fff8ec" /><path d="M184 182l22 -4M185 189l16 -3" stroke="#9fb7b4" strokeWidth="3" strokeLinecap="round" /><path d="M84 196c0 -12 8 -20 20 -20h2v20Z" fill="#e0a673" /><path d="M84 196h26" stroke="#8a5a26" strokeWidth="4" strokeLinecap="round" />
    </>
  )],
  // two friends on the same wall at dusk; one has moved closer, and is listening
  'friend-talking-about-suicide': ['#34325c', '#e3a68c', (l) => (
    <>
      <Glow x={120} y={112} r={21} c="#ffe0b4" l={l} d={9} /><Hills a="#7d6890" b="#54497a" y={-6} />
      <path d="M0 230H240V280H0Z" fill="#2f2d52" /><path d="M40 206H200V218H40Z" fill="#b57b4c" /><path d="M54 218V250M186 218V250" stroke="#7a4f30" strokeWidth="8" strokeLinecap="round" />
      <g><path d="M126 206C122 176 130 160 146 160S170 178 168 206Z" fill="#87a08a" /><path d="M130 206c-10 0 -16 4 -16 14v22M150 206c-10 2 -14 8 -14 16v20" fill="none" stroke="#2a3a44" strokeWidth="12" strokeLinecap="round" /><circle cx="140" cy="146" r="13.500" fill="#c08a68" /><path d="M127 150c-3 -16 6 -20 14 -19 10 1 15 9 12 20 -6 -1 -9 -6 -10 -11 -5 5 -10 8 -16 10Z" fill="#231a24" /></g>
      <motion.g animate={l ? { x: [0, 5, 0] } : {}} transition={loop(9)}><path d="M72 206C70 176 78 158 94 158S116 176 114 206Z" fill="#d49a4a" /><path d="M80 206c-6 2 -8 8 -8 16v20M100 206c-6 4 -8 10 -8 18v18" fill="none" stroke="#3b2a4a" strokeWidth="12" strokeLinecap="round" /><circle cx="97" cy="143" r="13.500" fill="#cf9a76" /><path d="M84 146c-4 -16 4 -22 14 -21 9 1 14 8 13 15 -8 1 -13 -2 -17 -6 -2 6 -6 10 -10 12Z" fill="#2a1f1c" /><path d="M106 178c12 -4 26 -4 40 0" fill="none" stroke="#c48a3c" strokeWidth="10" strokeLinecap="round" /></motion.g>
      <motion.g animate={l ? { opacity: [0.5, 1, 0.5] } : {}} transition={loop(6)} style={{} as CSSProperties}><path d="M158 100h38a9 9 0 0 1 9 9v14a9 9 0 0 1 -9 9h-26l-10 9v-9a9 9 0 0 1 -9 -9v-14a9 9 0 0 1 7 -9Z" fill="#fff3e2" opacity=".92" /><g fill="#54497a"><circle cx="168" cy="116" r="3" /><circle cx="179" cy="116" r="3" /><circle cx="190" cy="116" r="3" /></g></motion.g>
    </>
  )],
}
