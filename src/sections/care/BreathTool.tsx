import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react'
import { BuddyFace } from '../../components/chat/Face'
import { SourceTag } from '../../components/SourceTag'
import { useLang } from '../../i18n/lang'
import { buzz, buzzBreath, holdAwake, stopBuzz } from '../../native'
import { markShowedUp } from '../../services/care'
import { LIQUID } from '../../utils/motion'

type Phase = { k: 'in' | 'hold' | 'out' | 'rest'; s: number; label: string }
const PATTERNS: Record<string, { name: string; note: string; src: string[]; phases: Phase[] }> = {
  sigh: { name: 'Cyclic sigh', note: 'Two breaths in through the nose, then a long, slow breath out. In a Stanford study, five minutes a day reduced anxiety and lifted mood.', src: ['cyclicSigh'], phases: [{ k: 'in', s: 3, label: 'Breathe in' }, { k: 'in', s: 1, label: 'One more sip in' }, { k: 'out', s: 6, label: 'Long breath out' }] },
  '478': { name: '4-7-8', note: 'A popular pattern with a long out-breath. It has little research of its own, but slow breathing in general reduces anxiety.', src: ['slowBreath'], phases: [{ k: 'in', s: 4, label: 'Breathe in' }, { k: 'hold', s: 7, label: 'Hold' }, { k: 'out', s: 8, label: 'Breathe out slowly' }] },
  box: { name: 'Box', note: 'Four equal sides, steady and easy to follow. It slows your breathing, which studies link to lower anxiety.', src: ['slowBreath'], phases: [{ k: 'in', s: 4, label: 'Breathe in' }, { k: 'hold', s: 4, label: 'Hold' }, { k: 'out', s: 4, label: 'Breathe out' }, { k: 'rest', s: 4, label: 'Rest' }] },
  long: { name: 'Long exhale', note: 'In for 4, out for 6. Deep, slow breathing like this reduced anxiety after a single session in one study.', src: ['slowBreath'], phases: [{ k: 'in', s: 4, label: 'Breathe in' }, { k: 'out', s: 6, label: 'Breathe out' }] },
}

const breathOrder = ['sigh', '478', 'box', 'long']

const breathCss =
    '.brt{display:grid;gap:2rem 3rem}.brt>*{min-width:0}.brt-ring{cursor:pointer}.brt-steps{display:grid;gap:.75rem;list-style:none;margin:0;padding:0}.brt-bar{display:block;height:4px;border-radius:4px;background:var(--line);transition:background-color .4s}.brt-on .brt-bar{background:var(--accent)}.brt-num{transition:color .4s}.brt-on .brt-num{color:var(--accent)}@media(min-width:1024px){.brt{grid-template-columns:1fr 1.1fr;grid-template-rows:auto auto}.brt-top{align-self:end}.brt-more{align-self:start}.brt-stage{grid-column:2;grid-row:1/3;align-self:center}}'

const breathClock = (e: any) => `${Math.floor(e / 60)}:${String(e % 60).padStart(2, '0')}`

function breathTone(e: any, t: any, n: any) {
  let r = e.currentTime,
    i = e.createOscillator(),
    a = e.createGain(),
    o = e.createGain(),
    s = t === 'in' || t === 'out',
    c = s ? n : Math.min(n, 1.2),
    [l, u] = t === 'in' ? [262, 392] : t === 'out' ? [392, 247] : t === 'hold' ? [392, 392] : [247, 247]
  return (
    (i.type = 'sine'),
    i.frequency.setValueAtTime(l, r),
    i.frequency.linearRampToValueAtTime(u, r + c),
    a.gain.setValueAtTime(0, r),
    a.gain.linearRampToValueAtTime(s ? 0.06 : 0.03, r + c * 0.4),
    a.gain.linearRampToValueAtTime(0, r + c),
    i.connect(a),
    a.connect(o),
    o.connect(e.destination),
    i.start(r),
    i.stop(r + c + 0.05),
    () => {
      o.gain.setTargetAtTime(0, e.currentTime, 0.05)
    }
  )
}

function BreathPills({ id: e, label: t, items: n, value: r, onPick: i, still: a }: any) {
  return (
    <div
      role="group"
      aria-label={t}
      className="relative flex flex-wrap rounded-[1.75rem] border border-line bg-surface/82 shadow-[0_10px_40px_-18px_rgba(20,25,22,0.35)] backdrop-blur-md"
      style={{ isolation: 'isolate', width: 'fit-content', maxWidth: '100%', padding: 4, gap: 2 }}
    >
      {n.map(([t, n]: any) => (
        <button
          key={t}
          type="button"
          aria-pressed={r === t}
          onClick={() => i(t)}
          style={{ animation: 'none', flex: '1 1 auto', paddingInline: 'clamp(.45rem,2.4vw,1.15rem)', fontSize: 'clamp(.8rem,3.9vw,.95rem)' }}
          className={`tap relative rounded-full whitespace-nowrap transition-colors duration-500 ${r === t ? 'text-on-accent' : 'text-ink/[0.88] hover:text-ink'}`}
        >
          {r === t && (
            <motion.span layoutId={e} aria-hidden="true" className="pointer-events-none absolute inset-0" transition={a ? { duration: 0 } : LIQUID}>
              <span className="drop block h-full w-full rounded-full bg-accent" />
            </motion.span>
          )}
          <span className="relative" style={{ zIndex: 1 }}>
            {n}
          </span>
        </button>
      ))}
    </div>
  )
}

/** Breathing with the companion: pick a pattern and a length, tap the ring to begin, and follow by eye, by touch or by ear. */
export function BreathTool() {
  let { lang: e } = useLang(),
    t = (t: any, n: any) => (e === 'ur' ? n : t),
    [n, r] = useState('sigh'),
    [i, s] = useState(3),
    [l, u] = useState(false),
    [d, f] = useState(false),
    [p, m] = useState(0),
    [g, _] = useState(false),
    v = useRef(0),
    y = useRef<any>(null),
    b = useReducedMotion(),
    x = PATTERNS[n].phases,
    S = x.reduce((e, t) => e + t.s, 0),
    C = p % S,
    w = 0
  for (; C >= x[w].s;) ((C -= x[w].s), w++)
  let T = x[w],
    D = Math.floor(p / S),
    O = i ? Math.max(Math.ceil((i * 60) / S), D + +!d) * S : 0,
    z = () => {
      ;((v.current = 0), m(0), f(false))
    },
    H = () => {
      let e = window.AudioContext || (window as any).webkitAudioContext
      e && ((y.current ||= new e()), y.current.resume?.())
    },
    U = () => {
      ;(d && z(), g && H(), u((e) => !e))
    }
  ;(useEffect(
    () => (
      holdAwake(l),
      () => {
        holdAwake(false)
      }
    ),
    [l],
  ),
    useEffect(
      () => () => {
        y.current?.close?.()
      },
      [],
    ),
    useEffect(() => {
      if (l) return (buzzBreath(T.k, T.s - C), stopBuzz)
    }, [l, w, n]),
    useEffect(() => {
      if (l && g && y.current) return breathTone(y.current, T.k, T.s - C)
    }, [l, g, w, n]),
    useEffect(() => {
      if (!l) return
      let e = setInterval(() => {
        let e = ++v.current
        ;(m(e), e % S === 0 && (e === 3 * S && (markShowedUp('breathe'), i || buzz('done')), i && e >= i * 60 && (u(false), f(true), buzz('done'))))
      }, 1e3)
      return () => clearInterval(e)
    }, [l, i, S]))
  let Q = l && (T.k === 'in' || T.k === 'hold'),
    X = 0,
    Z = x.map((e, t) => {
      let n = X / S,
        r = e.s / S - 0.022
      return ((X += e.s), { at: n + 0.011, len: r, f: d || t < w ? 1 : t === w ? (C + +l) / e.s : 0 })
    }),
    ie = d ? 'done' : l ? `${D}-${w}` : p ? 'paused' : 'idle'
  return (
    <div className="brt">
      <style>{breathCss}</style>
      <div className="brt-top">
        <BreathPills
          id="breath-pill"
          label="Breathe"
          still={b}
          value={n}
          onPick={(e: any) => {
            e !== n && (u(false), z(), r(e), buzz('tick'))
          }}
          items={breathOrder.map((e) => [e, PATTERNS[e].name])}
        />
        <div className="mt-5 text-[1.1rem]" style={{ display: 'grid' }}>
          {breathOrder.map((e) => (
            <p
              key={e}
              style={{
                gridArea: '1 / 1',
                opacity: +(e === n),
                visibility: e === n ? 'visible' : 'hidden',
                transition: e === n && !b ? 'opacity .5s var(--ease-exhale) .08s' : 'none',
              }}
            >
              {PATTERNS[e].note} <SourceTag ids={PATTERNS[e].src} />
            </p>
          ))}
        </div>
      </div>
      <div className="brt-stage">
        <div className="brt-ring relative mx-auto grid aspect-square w-full max-w-[28rem] place-items-center" onClick={U}>
          <svg viewBox="0 0 200 200" className="absolute inset-0 -rotate-90" aria-hidden="true">
            {Z.map((e, t) => (
              <circle
                key={`t${t}`}
                cx="100"
                cy="100"
                r="96"
                fill="none"
                stroke="var(--line)"
                strokeWidth="3"
                strokeLinecap="round"
                pathLength={1}
                strokeDasharray={`${e.len} 1`}
                strokeDashoffset={-e.at}
              />
            ))}
            {Z.map((e, t) => (
              <motion.circle
                key={`${n}-${d ? D - 1 : D}-${t}`}
                cx="100"
                cy="100"
                r="96"
                fill="none"
                stroke="var(--glow)"
                strokeWidth="3"
                strokeLinecap="round"
                initial={{ pathLength: 0, pathOffset: e.at, opacity: 0 }}
                animate={{ pathLength: e.f * e.len, pathOffset: e.at, opacity: +(e.f > 0) }}
                transition={{ duration: b ? 0 : 1, ease: 'linear', pathOffset: { duration: 0 }, opacity: { duration: 0.15 } }}
              />
            ))}
          </svg>
          <div className="relative flex flex-col items-center text-center">
            <motion.div
              animate={b ? {} : { y: Q ? -6 : 4 }}
              transition={{ duration: T.k === 'hold' || T.k === 'rest' ? 0.6 : T.s, ease: [0.37, 0, 0.63, 1] }}
            >
              <BuddyFace
                size={210}
                still
                force={d ? 'joy' : l ? (T.k === 'in' ? 'inhale' : T.k === 'out' ? 'exhale' : 'calm') : 'calm'}
                breath={l && !b ? { phase: T.k, s: T.s } : void 0}
              />
            </motion.div>
            <div aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={ie}
                  initial={{ opacity: 0, filter: 'blur(8px)' }}
                  animate={{ opacity: 1, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, transition: { duration: 0.2 } }}
                  transition={{ duration: 0.4 }}
                  className="serif mt-2 text-[1.9rem]"
                >
                  {d ? (
                    <span data-no-tr>{t('Nicely done', 'بہت خوب')}</span>
                  ) : l ? (
                    <span>{T.label}</span>
                  ) : p ? (
                    <span data-no-tr>{t('Paused', 'رکا ہوا ہے')}</span>
                  ) : (
                    <span>Press begin</span>
                  )}
                </motion.p>
              </AnimatePresence>
            </div>
            <p className="font-mono text-lg" aria-hidden="true" style={{ minHeight: '1.75rem' }}>
              {l ? T.s - C : ''}
            </p>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          <button type="button" onClick={U} className="btn btn-accent h-14 px-7">
            {l ? (
              <>
                <Pause size={18} />
                Pause
              </>
            ) : (
              <>
                <Play size={18} />
                {d ? 'Go again' : p ? <span data-no-tr>{t('Carry on', 'جاری رکھیں')}</span> : 'Begin'}
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              ;(u(false), z())
            }}
            className="btn btn-ghost h-14"
            aria-label="Reset"
          >
            <RotateCcw size={18} />
          </button>
          <button
            type="button"
            aria-pressed={g}
            onClick={() => {
              ;(g || H(), _(!g), buzz('tick'))
            }}
            className="btn btn-ghost h-14"
            style={g ? { borderColor: 'var(--accent)', color: 'var(--accent)' } : void 0}
          >
            {g ? <Volume2 size={18} aria-hidden="true" /> : <VolumeX size={18} aria-hidden="true" />}
            <span data-no-tr>{t('Sound', 'آواز')}</span>
          </button>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-center" style={{ gap: '.25rem 1.25rem' }}>
          <p className="label">
            {'rounds completed · '}
            {D}
          </p>
          <p className="label" data-no-tr>
            {i ? `${breathClock(Math.max(0, O - p))} ${t('left', 'باقی')}` : breathClock(p)}
          </p>
        </div>
      </div>
      <div className="brt-more">
        <ol className="brt-steps" style={{ gridTemplateColumns: `repeat(${x.length},minmax(0,1fr))` }}>
          {x.map((e, n) => (
            <li key={n} className={l && n === w ? 'brt-on' : ''} aria-current={l && n === w ? 'step' : void 0}>
              <span className="brt-bar" aria-hidden="true" />
              <span className="brt-num mt-2 flex items-baseline" style={{ gap: '.3rem' }}>
                <span className="serif text-[1.75rem] leading-tight">{e.s}</span>
                <span data-no-tr className="text-[0.85rem]">
                  {t('sec', 'سیکنڈ')}
                </span>
              </span>
              <span className="block text-[0.9rem] leading-snug text-muted" style={{ minHeight: '2.75em' }}>
                {e.label}
              </span>
            </li>
          ))}
        </ol>
        <div className="mt-4">
          <p className="label" data-no-tr style={{ marginBottom: '.5rem' }}>
            {t('how long', 'کتنی دیر')}
          </p>
          <BreathPills
            id="breath-time"
            label={t('How long', 'کتنی دیر')}
            still={b}
            value={i}
            onPick={(e: any) => {
              ;(d && z(), s(e), buzz('tick'))
            }}
            items={[1, 3, 5, 0].map((e) => [e, <span data-no-tr>{e ? `${e} ${t('min', 'منٹ')}` : t('No limit', 'جب تک چاہیں')}</span>])}
          />
        </div>
        <p className="mt-5 text-[0.92rem] text-muted">If you feel light-headed, stop and breathe normally.</p>
        <p className="mt-2 text-[0.92rem] text-muted" data-no-tr>
          {t(
            'Turn the sound on to follow with your eyes closed: the tone rises as you breathe in and falls as you breathe out.',
            'آنکھیں بند کر کے ساتھ چلنے کے لیے آواز کھول لیں: سانس اندر لیتے وقت سُر اوپر جاتا ہے اور باہر نکالتے وقت نیچے آتا ہے۔',
          )}
        </p>
        <p className="touch-only mt-2 text-[0.92rem] text-muted">
          On most Android phones you can close your eyes and follow the vibration: it grows as you breathe in and fades as you breathe out.
        </p>
      </div>
    </div>
  )
}
