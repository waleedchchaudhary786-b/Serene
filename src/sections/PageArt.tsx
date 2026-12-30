import { motion } from '../utils/loop'
import { EXHALE, useTurns } from '../utils/motion'

/* A small living drawing for each of the quieter pages, the same family as the room drawings: one idea per page,
   slow movement, still when it is off screen or when motion is turned down. */
export type PageArtKind = 'helplines' | 'evidence' | 'about' | 'privacy' | 'check' | 'someone' | 'family' | 'mirror' | 'programs' | 'progress' | 'care' | 'topics' | 'sitting' | 'questions' | 'articles'

const A = 'var(--accent)', G = 'var(--glow)', P = 'var(--peach)', D = 'var(--disc)', S = 'var(--surface)', I = 'var(--ink)'
const ease = 'easeInOut' as const
const loop = (d: number, delay = 0) => ({ duration: d, repeat: Infinity, ease, delay })
const box = { transformBox: 'fill-box' as const }

export function PageArt({ kind }: { kind: PageArtKind }) {
  const [ref, live, turn] = useTurns<HTMLDivElement>()
  return (
    <div ref={ref} className="h-full w-full" aria-hidden="true">
      <svg key={turn} viewBox="0 0 220 220" className="h-full w-full overflow-visible">{ART[kind](live)}</svg>
    </div>
  )
}

const draw = (delay = 0, d = 1.4) => ({ initial: { pathLength: 0 }, animate: { pathLength: 1 }, transition: { duration: d, delay, ease: EXHALE } })

const ART: Record<PageArtKind, (l: boolean) => React.ReactNode> = {
  // an open book under a lamp, one page lifting as if someone has just begun to read
  articles: (l) => (
    <>
      <motion.path d="M74 34 H146 L196 160 H24Z" fill={G} animate={l ? { opacity: [0.16, 0.3, 0.16] } : { opacity: 0.22 }} transition={loop(7)} />
      <path d="M110 0 V18" stroke={I} strokeWidth="4" strokeLinecap="round" opacity=".5" /><path d="M86 18 H134 L148 44 H72Z" fill={A} /><circle cx="110" cy="48" r="9" fill={G} />
      <motion.g initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.1, ease: EXHALE }}>
        <path d="M110 188 C86 170 50 168 20 176 V112 C50 104 86 106 110 124Z" fill={S} /><path d="M110 188 C134 170 170 168 200 176 V112 C170 104 134 106 110 124Z" fill={S} />
        <path d="M34 126 C54 121 78 124 96 133 M34 140 C54 135 78 138 96 147 M34 154 C50 150 66 151 80 156" fill="none" stroke={A} strokeWidth="4" strokeLinecap="round" opacity=".45" />
        <path d="M140 152 a22 22 0 0 1 44 -4Z" fill={P} /><path d="M128 156 C146 146 170 144 188 150" fill="none" stroke={A} strokeWidth="4" strokeLinecap="round" opacity=".6" />
        <motion.path d="M110 124 C122 112 142 104 164 102 V164 C142 166 122 174 110 188Z" fill={S} stroke={A} strokeWidth="1.5" strokeOpacity=".35" animate={l ? { scaleX: [1, 0.45, 1], opacity: [0.95, 0.8, 0.95] } : {}} transition={loop(8, 1)} style={{ transformBox: 'view-box' as const, transformOrigin: '110px 150px' }} />
        <path d="M110 188 V124 M14 184 C48 174 88 176 110 194 C132 176 172 174 206 184" fill="none" stroke={I} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" opacity=".7" />
      </motion.g>
    </>
  ),
  // a question goes up as a cloud, and the answer comes back with a small light inside it
  questions: (l) => (
    <>
      <motion.g initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.1, ease: EXHALE }}>
        <motion.g animate={l ? { y: [0, -5, 0] } : {}} transition={loop(8)}>
          <path d="M34 40 H118 a16 16 0 0 1 16 16 V88 a16 16 0 0 1 -16 16 H70 L50 122 V104 H34 a16 16 0 0 1 -16 -16 V56 a16 16 0 0 1 16 -16Z" fill={S} opacity=".55" />
          <motion.path d="M65 64 a11 11 0 1 1 15 10 c-4 2 -4 5 -4 8" fill="none" stroke={A} strokeWidth="5" strokeLinecap="round" {...draw(0.4, 1.2)} /><circle cx="76" cy="91" r="3.4" fill={A} />
        </motion.g>
      </motion.g>
      <motion.g initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.1, delay: 0.5, ease: EXHALE }}>
        <motion.g animate={l ? { y: [0, -4, 0] } : {}} transition={loop(9, 1)}>
          <path d="M116 112 H186 a16 16 0 0 1 16 16 V156 a16 16 0 0 1 -16 16 H178 V190 L158 172 H116 a16 16 0 0 1 -16 -16 V128 a16 16 0 0 1 16 -16Z" fill={A} opacity=".9" />
          <circle cx="151" cy="142" r="13" fill={G} /><motion.circle cx="151" cy="142" r="20" fill={G} opacity=".25" animate={l ? { opacity: [0.14, 0.34, 0.14] } : {}} transition={loop(6)} />
        </motion.g>
      </motion.g>
    </>
  ),
  // a street at night: someone's window is always lit
  helplines: (l) => (
    <>
      <motion.circle cx="168" cy="52" r="20" fill={D} opacity=".9" animate={l ? { y: [0, -5, 0] } : {}} transition={loop(8)} />
      {[[18, 96, 44, 84], [70, 70, 50, 110], [128, 104, 40, 76], [174, 84, 34, 96]].map(([x, y, w, h], i) => (
        <g key={i}>
          <path d={`M${x} ${y + h} V${y + 10} L${x + w / 2} ${y - 8} L${x + w} ${y + 10} V${y + h} Z`} fill={A} opacity={0.35 + i * 0.13} />
          {[0, 1].map((r) => [0, 1].map((c) => {
            const k = i * 4 + r * 2 + c
            return <motion.rect key={`${r}${c}`} x={x + 8 + c * (w - 26)} y={y + 22 + r * 26} width="10" height="13" rx="2" fill={k % 3 === 0 ? G : S}
              initial={{ opacity: 0.25 }} animate={k % 3 === 0 && l ? { opacity: [0.35, 1, 1, 0.35] } : { opacity: k % 3 === 0 ? 1 : 0.28 }} transition={k % 3 === 0 && l ? { ...loop(9, k * 0.7), times: [0, 0.2, 0.75, 1] } : { duration: 0.6 }} />
          }))}
        </g>
      ))}
      <path d="M6 181 H214" stroke={A} strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  // pages, a thread from each line to where it came from
  evidence: (l) => (
    <>
      {[0, 1, 2].map((k) => (
        <motion.g key={k} initial={{ opacity: 0, rotate: 0 }} animate={{ opacity: 1, rotate: (k - 1) * 9 }} transition={{ duration: 1.2, delay: k * 0.12, ease: EXHALE }} style={{ originX: '50%', originY: '100%', ...box }}>
          <rect x="62" y="40" width="96" height="128" rx="10" fill={S} stroke={A} strokeOpacity=".45" strokeWidth="2" />
          {k === 2 && [0, 1, 2, 3, 4].map((r) => <motion.path key={r} d={`M78 ${66 + r * 18} H${r % 2 ? 128 : 142}`} stroke={A} strokeWidth="4" strokeLinecap="round" opacity=".45" {...draw(0.5 + r * 0.12)} />)}
        </motion.g>
      ))}
      <motion.g animate={l ? { x: [0, 26, 6, 0], y: [0, 14, 44, 0] } : {}} transition={loop(12)}>
        <circle cx="104" cy="82" r="22" fill={G} fillOpacity=".22" stroke={G} strokeWidth="4" />
        <path d="M120 99 L138 118" stroke={G} strokeWidth="7" strokeLinecap="round" />
      </motion.g>
    </>
  ),
  // a small arch of checked stones
  about: (l) => (
    <>
      <motion.path d="M48 176 V112 a62 62 0 0 1 124 0 V176" fill="none" stroke={A} strokeWidth="5" strokeLinecap="round" {...draw()} />
      <motion.circle cx="110" cy="128" r="30" fill={D} initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 1.6, ease: EXHALE, delay: 0.4 }} />
      <path d="M28 178 H192" stroke={A} strokeWidth="5" strokeLinecap="round" />
      {[[74, 70], [110, 50], [146, 70]].map(([x, y], k) => (
        <motion.g key={k} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 160, damping: 13, delay: 0.9 + k * 0.18 }} style={{ originX: '50%', originY: '50%', ...box }}>
          <circle cx={x} cy={y} r="13" fill={S} stroke={G} strokeWidth="3" /><path d={`M${x - 5} ${y} l4 4 l7 -8`} fill="none" stroke={A} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </motion.g>
      ))}
      <motion.g animate={l ? { opacity: [0.35, 0.8, 0.35] } : {}} transition={loop(5)}><path d="M88 196 H132 M98 208 H122" stroke={D} strokeWidth="4" strokeLinecap="round" /></motion.g>
    </>
  ),
  // a padlock that settles shut, with the light kept inside
  privacy: (l) => (
    <>
      <motion.path d="M78 104 V78 a32 32 0 0 1 64 0 V104" fill="none" stroke={A} strokeWidth="10" strokeLinecap="round" initial={{ y: -16 }} animate={{ y: 0 }} transition={{ type: 'spring', stiffness: 120, damping: 11, delay: 0.7 }} />
      <rect x="56" y="100" width="108" height="86" rx="20" fill={A} />
      <motion.circle cx="110" cy="138" r="26" fill={G} animate={l ? { opacity: [0.15, 0.4, 0.15], scale: [0.9, 1.15, 0.9] } : { opacity: 0.25 }} transition={loop(5)} style={{ originX: '50%', originY: '50%', ...box }} />
      <circle cx="110" cy="134" r="9" fill={S} /><path d="M110 138 V156" stroke={S} strokeWidth="7" strokeLinecap="round" />
      {[[30, 70], [190, 62], [24, 150], [198, 150]].map(([x, y], k) => <motion.circle key={k} cx={x} cy={y} r="4" fill={G} animate={l ? { opacity: [0.2, 0.9, 0.2] } : {}} transition={loop(4 + k, k * 0.6)} />)}
    </>
  ),
  // two weeks of days, filling one by one round a quiet face of a clock
  check: (l) => (
    <>
      <circle cx="110" cy="110" r="56" fill={S} stroke={A} strokeOpacity=".3" strokeWidth="2" />
      {Array.from({ length: 14 }, (_, k) => {
        const a = (k / 14) * Math.PI * 2 - Math.PI / 2, x = 110 + Math.cos(a) * 84, y = 110 + Math.sin(a) * 84
        return <motion.circle key={k} cx={x} cy={y} r="8" fill={k % 4 === 1 ? G : k % 5 === 3 ? P : A} initial={{ opacity: 0.15, scale: 0.6 }} animate={l ? { opacity: [0.18, 1, 1, 0.18], scale: [0.7, 1.12, 1, 0.7] } : { opacity: 0.9, scale: 1 }}
          transition={l ? { duration: 11, repeat: Infinity, delay: k * 0.35, times: [0, 0.12, 0.7, 1], ease } : { duration: 0 }} style={{ originX: '50%', originY: '50%', ...box }} />
      })}
      <motion.path d="M80 112 Q95 92 110 112 T140 112" fill="none" stroke={A} strokeWidth="5" strokeLinecap="round" {...draw(0.4)} />
    </>
  ),
  // the double doors of an old house, swinging open on a lit room
  care: (l) => (
    <>
      <motion.path d="M66 196 L34 216 H186 L154 196 Z" fill={G} animate={l ? { opacity: [0.2, 0.42, 0.2] } : { opacity: 0.3 }} transition={loop(6)} />
      <path d="M40 196 V22 a8 8 0 0 1 8 -8 H172 a8 8 0 0 1 8 8 V196 Z" fill={S} stroke={A} strokeOpacity=".5" strokeWidth="3" />
      <path d="M66 196 V92 H154 V196 Z" fill="#ffdf9e" /><motion.circle cx="110" cy="146" r="36" fill="#fff4d6" animate={l ? { opacity: [0.45, 0.95, 0.45] } : { opacity: 0.7 }} transition={loop(6)} />
      <path d="M82 196 v-24 q0 -10 9 -10 q8 0 9 10 v6 h14 q5 0 5 5 v13 Z" fill={P} /><path d="M132 196 v-46 M124 196 h16" stroke={A} strokeWidth="3" strokeLinecap="round" /><path d="M122 152 l4 -14 h12 l4 14 Z" fill={G} />
      {['#d8573b', '#efb23f', '#3f9a83', '#4a7fb8', '#efb23f', '#c44f6d'].map((c, k) => { const a = Math.PI * (1 - k / 6), b = Math.PI * (1 - (k + 1) / 6), q = (t: number) => `${(110 + Math.cos(t) * 44).toFixed(1)} ${(88 - Math.sin(t) * 50).toFixed(1)}`
        return <motion.path key={k} d={`M110 88 L${q(a)} L${q(b)} Z`} fill={c} stroke={S} strokeWidth="2" initial={{ opacity: 0.35 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.9 + k * 0.09 }} /> })}
      <path d="M96 88 a14 14 0 0 1 28 0 Z" fill="#ffe7ae" /><path d="M62 90 H158" stroke={A} strokeWidth="5" strokeLinecap="round" />
      {[1, -1].map((s) => (
        <g key={s} transform={s === 1 ? undefined : 'matrix(-1 0 0 1 220 0)'}>
          <motion.g initial={{ scaleX: 1 }} animate={{ scaleX: -0.42 }} transition={{ duration: 1.7, delay: 0.7, ease: EXHALE }} style={{ transformBox: 'view-box', transformOrigin: '66px 140px' }}>
            <path d="M66 92 H110 V196 H66 Z" fill={A} /><path d="M73 124 v-16 q0 -4 7 -5 q6 -1 8 -5 q2 4 8 5 q7 1 7 5 v16 Z M73 131 h30 v26 h-30 Z M73 164 h30 v24 h-30 Z" fill="none" stroke={S} strokeOpacity=".45" strokeWidth="2" /><circle cx="105" cy="144" r="3" fill={G} />
          </motion.g>
        </g>
      ))}
      <path d="M24 196 H196" stroke={A} strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  // the little clay lamp that burns brighter through the session
  sitting: (l) => (
    <>
      <motion.circle cx="110" cy="112" r="62" fill={G} animate={l ? { opacity: [0.14, 0.34, 0.14], scale: [0.9, 1.08, 0.9] } : { opacity: 0.24 }} transition={loop(6)} style={{ originX: '50%', originY: '50%', ...box }} />
      <motion.g animate={l ? { rotate: [-3, 4, -2, 3, -3], scaleY: [1, 1.08, 0.96, 1.05, 1] } : {}} transition={loop(3.4)} style={{ transformBox: 'view-box', transformOrigin: '110px 146px' }}>
        <path d="M110 66 C136 100 134 134 110 146 C86 134 84 100 110 66Z" fill="#e8955a" /><path d="M110 94 C124 114 122 134 110 142 C98 134 96 114 110 94Z" fill="#ffe2ae" />
      </motion.g>
      <path d="M36 142 C52 204 168 204 184 142 C166 156 54 156 36 142Z" fill="#b04a2e" /><path d="M36 142 C60 126 160 126 184 142 C166 157 54 157 36 142Z" fill="#8d3a23" /><path d="M78 188 h64 l10 14 H68Z" fill="#8d3a23" /><path d="M106 148 h8 v-14 h-8z" fill="#4a2f1c" />
    </>
  ),
  // six leaves on one stem, opening in turn
  topics: (l) => (
    <>
      <motion.path d="M110 204 C 106 160 116 120 110 44" fill="none" stroke={A} strokeWidth="5" strokeLinecap="round" {...draw(0.1, 1.6)} />
      {[[110, 168, -1, A], [111, 146, 1, G], [112, 122, -1, P], [112, 100, 1, A], [111, 78, -1, G], [110, 58, 1, P]].map(([x, y, s, c], k) => (
        <motion.path key={k} d={`M${x} ${y} q${(s as number) * 26} -30 ${(s as number) * 62} -14 q${(s as number) * -22} 30 ${(s as number) * -62} 14 z`} fill={c as string}
          initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.5 + k * 0.16, type: 'spring', stiffness: 120, damping: 11 }} style={{ transformBox: 'view-box', transformOrigin: `${x}px ${y}px` }} />
      ))}
      <motion.circle cx="110" cy="38" r="9" fill={D} animate={l ? { scale: [0.85, 1.2, 0.85] } : {}} transition={loop(5)} style={{ originX: '50%', originY: '50%', ...box }} />
    </>
  ),
  // two people under one umbrella
  someone: (l) => (
    <>
      {Array.from({ length: 9 }, (_, k) => <motion.path key={k} d={`M${22 + k * 22} ${18 + (k % 3) * 10} l-4 14`} stroke={A} strokeWidth="3" strokeLinecap="round" opacity=".45"
        animate={l ? { y: [0, 40], x: [0, -11], opacity: [0, 0.6, 0] } : { opacity: 0.3 }} transition={l ? { duration: 1.7, repeat: Infinity, delay: k * 0.21, ease: 'linear' } : { duration: 0 }} />)}
      <motion.g animate={l ? { rotate: [-2, 2, -2] } : {}} transition={loop(6)} style={{ originX: '110px', originY: '150px', transformBox: 'view-box' }}>
        <path d="M34 98 a76 62 0 0 1 152 0 q-12 -12 -25 0 q-13 -12 -26 0 q-12 -12 -25 0 q-13 -12 -25 0 q-13 -12 -26 0 q-12 -12 -25 0 Z" fill={G} />
        <path d="M110 36 V148 q0 12 11 12" fill="none" stroke={I} strokeOpacity=".6" strokeWidth="4" strokeLinecap="round" />
      </motion.g>
      <motion.g initial={{ x: -14 }} animate={{ x: 0 }} transition={{ duration: 1.8, ease: EXHALE, delay: 0.3 }}><circle cx="82" cy="136" r="15" fill={P} /><path d="M58 196 q0 -42 24 -42 t24 42 Z" fill={A} /></motion.g>
      <motion.g initial={{ x: 14 }} animate={{ x: 0 }} transition={{ duration: 1.8, ease: EXHALE, delay: 0.3 }}><circle cx="140" cy="132" r="15" fill={P} /><path d="M115 196 q0 -46 25 -46 t25 46 Z" fill={A} opacity=".65" /></motion.g>
      <path d="M36 197 H186" stroke={A} strokeWidth="3" strokeLinecap="round" opacity=".5" />
    </>
  ),
  // two cups of chai, talking
  family: (l) => (
    <>
      {[[62, 1], [146, 0.72]].map(([x, o], i) => (
        <g key={i}>
          {[0, 1].map((k) => <motion.path key={k} d={`M${x - 8 + k * 16} 104 q-9 -14 0 -26 t0 -26`} fill="none" stroke={G} strokeWidth="4" strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }} animate={l ? { pathLength: [0, 1, 1], opacity: [0, 0.75, 0], y: [6, 0, -12] } : { pathLength: 1, opacity: 0.5 }} transition={l ? { duration: 4.4, repeat: Infinity, delay: i * 1.1 + k * 0.6, ease } : { duration: 0 }} />)}
          <path d={`M${x - 30} 114 h60 v24 a30 30 0 0 1 -60 0 Z`} fill={A} opacity={o} />
          <path d={i ? `M${x - 30} 122 a13 13 0 0 0 0 26` : `M${x + 30} 122 a13 13 0 0 1 0 26`} fill="none" stroke={A} strokeOpacity={o} strokeWidth="6" />
          <ellipse cx={x} cy="114" rx="30" ry="7" fill={P} />
        </g>
      ))}
      <path d="M20 178 H200" stroke={A} strokeWidth="5" strokeLinecap="round" />
      <motion.path d="M46 194 H92 M126 194 H170" stroke={G} strokeWidth="4" strokeLinecap="round" opacity=".6" {...draw(0.6)} />
    </>
  ),
  // the sun and its reflection
  mirror: (l) => (
    <>
      <defs><clipPath id="pm-top"><rect x="0" y="0" width="220" height="112" /></clipPath><clipPath id="pm-bot"><rect x="0" y="114" width="220" height="100" /></clipPath></defs>
      <g clipPath="url(#pm-top)"><motion.circle cx="110" cy="112" r="46" fill={D} initial={{ y: 50 }} animate={l ? { y: [6, -8, 6] } : { y: 0 }} transition={loop(10)} /></g>
      <g clipPath="url(#pm-bot)" opacity=".45"><motion.circle cx="110" cy="112" r="46" fill={D} animate={l ? { y: [-6, 8, -6] } : { y: 0 }} transition={loop(10)} /></g>
      <path d="M16 113 H204" stroke={A} strokeWidth="4" strokeLinecap="round" />
      {[[70, 150, 130], [58, 162, 144], [80, 140, 158], [94, 126, 172]].map(([a, b, y], k) => <motion.path key={k} d={`M${a} ${y} H${b}`} stroke={S} strokeWidth="4" strokeLinecap="round" animate={l ? { x: [-9, 9, -9], opacity: [0.4, 0.95, 0.4] } : { opacity: 0.7 }} transition={loop(5 + k, k * 0.3)} />)}
    </>
  ),
  // a path of steps, one lit each day
  programs: (l) => (
    <>
      <motion.path d="M34 190 C 90 180 60 140 112 132 S 150 92 122 72 S 150 34 186 32" fill="none" stroke={A} strokeOpacity=".35" strokeWidth="4" strokeDasharray="2 11" strokeLinecap="round" />
      {[[34, 190], [80, 160], [116, 131], [140, 98], [122, 68], [150, 42], [186, 32]].map(([x, y], k) => (
        <motion.g key={k} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 170, damping: 13, delay: 0.2 + k * 0.13 }} style={{ originX: '50%', originY: '50%', ...box }}>
          <ellipse cx={x} cy={y} rx={17 - k * 1.2} ry={9 - k * 0.6} fill={A} opacity=".8" />
          <motion.ellipse cx={x} cy={y} rx={17 - k * 1.2} ry={9 - k * 0.6} fill={G} initial={{ opacity: 0 }} animate={l ? { opacity: [0, 1, 0] } : { opacity: k < 3 ? 1 : 0 }} transition={l ? { duration: 2.1, repeat: Infinity, repeatDelay: 5.2, delay: 1.6 + k * 0.75, ease } : { duration: 0 }} />
        </motion.g>
      ))}
    </>
  ),
  // a sprout that opens as you arrive
  progress: (l) => (
    <motion.g animate={l ? { rotate: [-1.6, 1.6, -1.6] } : {}} transition={loop(7)} style={{ originX: '110px', originY: '184px', transformBox: 'view-box' }}>
      <ellipse cx="110" cy="188" rx="62" ry="12" fill={P} />
      <motion.path d="M110 184 C 110 150 114 120 108 70" fill="none" stroke={A} strokeWidth="7" strokeLinecap="round" {...draw(0.1, 1.6)} />
      {[[111, 146, 1], [112, 120, -1], [110, 96, 1]].map(([x, y, s], k) => (
        <motion.path key={k} d={`M${x} ${y} q ${s * 34} -4 ${s * 46} -34 q ${s * -36} 0 ${s * -46} 34 Z`} fill={A} opacity={1 - k * 0.14} initial={{ scale: 0 }} animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 90, damping: 11, delay: 0.7 + k * 0.22 }} style={{ originX: s > 0 ? 0 : 1, originY: 1, ...box }} />
      ))}
      <motion.circle cx="108" cy="62" r="15" fill={D} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 100, damping: 10, delay: 1.5 }} style={{ originX: '50%', originY: '50%', ...box }} />
    </motion.g>
  ),
}
