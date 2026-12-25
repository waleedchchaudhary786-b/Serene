import { useId, useState, type CSSProperties } from 'react'
import { AnimatePresence, motion as still } from 'motion/react'
import { RefreshCw } from 'lucide-react'
import { motion } from '../../utils/loop'
import { EXHALE, LIQUID } from '../../utils/motion'
import { useLang } from '../../i18n/lang'
import { randomName } from '../../services/community'
import { Avatar } from './bits'
import { castOf, MOODS, MOOD_KEYS, NAMES } from './creatures'

/* The ten characters and ten moods behind every made-up name: [in English, its name in Urdu, in Urdu]. */
const CAST: Record<string, [string, string, string]> = {
  Heron:['Stands still and takes its time.','بگلا','سکون سے کھڑا رہتا ہے اور اپنا وقت لیتا ہے۔'],
  Willow:['Bends in the wind and stays rooted.','بید','ہوا میں جھکتا ہے مگر جڑیں قائم رہتی ہیں۔'],
  Lantern:['Keeps a small light on for others.','لالٹین','دوسروں کے لیے ایک چھوٹی سی روشنی جلائے رکھتی ہے۔'],
  River:['Keeps moving, even on slow days.','دریا','سست دنوں میں بھی بہتا رہتا ہے۔'],
  Sparrow:['Small, cheerful and never far away.','چڑیا','چھوٹی، خوش مزاج اور ہمیشہ آس پاس۔'],
  Moon:['Good company on sleepless nights.','چاند','جاگتی راتوں کا اچھا ساتھی۔'],
  Cedar:['Grows slowly and stands through winter.','دیودار','آہستہ بڑھتا ہے اور سردیوں میں بھی کھڑا رہتا ہے۔'],
  Pebble:['Smoothed by water, steady underneath.','کنکر','پانی نے اسے ہموار کیا، اندر سے مضبوط ہے۔'],
  Tide:['Goes out, and always comes back.','لہر','جاتی ہے، مگر ہمیشہ لوٹ آتی ہے۔'],
  Fern:['Unfurls a little at a time.','فرن','تھوڑا تھوڑا کر کے کھلتا ہے۔']
}
const MOOD: Record<string, [string, string, string]> = {
  Quiet:['Here to listen more than talk.','خاموش','آج بولنے سے زیادہ سننے کا دل ہے۔'],
  Gentle:['Going easy on yourself and others.','نرم دل','اپنے اور دوسروں کے ساتھ نرمی۔'],
  Steady:['Taking one thing at a time.','ثابت قدم','ایک وقت میں ایک ہی کام۔'],
  Soft:['A little tender today.','نازک','آج دل ذرا نازک ہے۔'],
  Brave:['Ready to say the hard thing.','بہادر','مشکل بات کہہ دینے کا حوصلہ ہے۔'],
  Calm:['Breathing easy for now.','پُرسکون','فی الحال دل کو سکون ہے۔'],
  Slow:['In no hurry to be anywhere.','دھیما','کہیں پہنچنے کی جلدی نہیں۔'],
  Warm:['Has some comfort to share.','گرم جوش','بانٹنے کے لیے تھوڑا سا دلاسا ہے۔'],
  Kind:['Looking out for other people.','مہربان','دوسروں کا خیال رکھنے کا دل ہے۔'],
  Patient:['Happy to wait for an answer.','صابر','جواب کا انتظار کرنے میں کوئی جلدی نہیں۔']
}
const own = (ur: boolean) => ur || undefined // this Urdu is written here, so the translator leaves it alone
const say = (mood: string, who: string, ur: boolean) => `${CAST[who][ur ? 2 : 0]} ${MOOD[mood][ur ? 2 : 0]}`

function CastRow({ mood, current, onPick, ur }: { mood: string; current: string; onPick: (n: string) => void; ur: boolean }) {
  const id = useId()
  return (
    <div role="group" aria-label={ur ? 'کردار' : 'Characters'} data-no-tr={own(ur)} className="cm-cast">
      {NAMES.map((n) => (
        <button key={n} type="button" onClick={() => onPick(n)} aria-pressed={current === n} className="cm-char">
          {current === n && <motion.span aria-hidden layoutId={`cast${id}`} layoutDependency={current} style={{ borderRadius: 16 }} className="cm-pick cm-glide" transition={LIQUID} />}
          <Avatar name={`${mood} ${n}`} size={40} />
          <span>{ur ? CAST[n][1] : n}</span>
        </button>
      ))}
    </div>
  )
}

function MoodFace({ m }: { m: string }) {
  const l = MOODS[m], ink = '#26302c'
  return (
    <span aria-hidden className="cm-mf" style={{ background: l.sky[1] }}>
      <svg viewBox="0 0 28 28">
        <circle cx="14" cy="15" r="10.5" fill={l.sky[0]} />
        {l.blush && [-1, 1].map((s) => <circle key={s} cx={14 + s * 7} cy="17.6" r="1.9" fill="#ee6f57" fillOpacity=".6" />)}
        {[-1, 1].map((s) => l.eyes === 'closed' ? <path key={s} d={`M${14 + s * 4.2 - 2} 13.4 q2 2 4 0`} fill="none" stroke={ink} strokeWidth="1.5" strokeLinecap="round" />
          : l.eyes === 'half' ? <g key={s}><ellipse cx={14 + s * 4.2} cy="14.2" rx="1.7" ry="1.5" fill={ink} /><path d={`M${14 + s * 4.2 - 2.4} 12.8 h4.8`} stroke={ink} strokeWidth="1.2" strokeLinecap="round" /></g>
          : <ellipse key={s} cx={14 + s * 4.2} cy="14" rx="1.7" ry="2.2" fill={ink} />)}
        <path d="M11.8 18.4 q2.2 2.2 4.4 0" fill="none" stroke={ink} strokeWidth="1.4" strokeLinecap="round" />
        {l.scarf && <path d="M5.6 22 q8.4 4.4 16.8 0" fill="none" stroke="#cf4a33" strokeWidth="3.4" strokeLinecap="round" />}
      </svg>
    </span>
  )
}

function MoodRow({ current, onPick, ur }: { current: string; onPick: (m: string) => void; ur: boolean }) {
  const id = useId()
  return (
    <div className="cm-moods" data-no-tr={own(ur)}>
      <p id={`mood${id}`} className="cm-moods-t">{ur ? 'مزاج چنیں' : 'Choose a mood'}</p>
      <div role="group" aria-labelledby={`mood${id}`} className="cm-mood-row">
        {MOOD_KEYS.map((m) => (
          <button key={m} type="button" onClick={() => onPick(m)} aria-pressed={current === m} className="cm-mood">
            {current === m && <motion.span aria-hidden layoutId={`moodpick${id}`} layoutDependency={current} style={{ borderRadius: 99 }} className="cm-pick cm-glide" transition={LIQUID} />}
            <MoodFace m={m} />
            <span>{ur ? MOOD[m][1] : m}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

/** Who you post as, while writing: type a name, or choose a character and a mood. */
export function CastPick({ name, setName }: { name: string; setName: (n: string) => void }) {
  const ur = useLang().lang === 'ur', full = name.trim() || 'Quiet Visitor', [mood, who] = castOf(full)
  return (
    <div className="cm-who">
      <div className="cm-me">
        <still.span key={`${mood}${who}`} className="block shrink-0" initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.45, ease: EXHALE }}><Avatar name={full} size={68} /></still.span>
        <div className="min-w-0 flex-1">
          <div className="cm-name">
            <label className="min-w-0 flex-1 text-[0.9rem] text-muted">
              <span className="block">posting as</span>
              <input value={name} onChange={(e) => setName(e.target.value.slice(0, 40))} className="cm-name-in rounded-full border border-line bg-bg px-3 py-1.5 text-ink focus:border-accent focus:outline-none" />
            </label>
            <button type="button" onClick={() => setName(randomName())} className="tap inline-flex items-center justify-center rounded-full text-muted hover:text-ink" aria-label="New random name"><RefreshCw size={16} /></button>
          </div>
          <p aria-live="polite" data-no-tr={own(ur)} className="cm-say text-[0.85rem] text-muted">{say(mood, who, ur)}</p>
        </div>
      </div>
      <CastRow mood={mood} current={who} ur={ur} onPick={(n) => setName(`${mood} ${n}`)} />
      <MoodRow current={mood} ur={ur} onPick={(m) => setName(`${m} ${who}`)} />
    </div>
  )
}

/** Meet the characters, and choose who to post as. */
export function CastMeet({ name, setName }: { name: string; setName: (n: string) => void }) {
  const ur = useLang().lang === 'ur'
  const [pick, setPick] = useState<string | null>(null), [won, setWon] = useState<string | null>(null), [md, setMd] = useState<string | null>(null)
  const full = name.trim() || 'Quiet Visitor', [m0, w0] = castOf(full), who = pick ?? w0, mood = md ?? m0, you = who === w0 && mood === m0, shown = you ? full : `${mood} ${who}`
  return (
    <section aria-labelledby="cm-meet-t" className="cm-meet-wrap">
      <div className="cm-meet">
        <Hills />
        <div className="relative" data-no-tr={own(ur)}>
          <h2 id="cm-meet-t" className="serif text-[1.7rem] leading-tight">{ur ? 'کرداروں سے ملیں' : 'Meet the characters'}</h2>
          <p className="cm-meet-p text-[0.95rem] text-muted">{ur ? 'یہاں ہر کوئی ان دس میں سے کسی ایک کردار کے ساتھ لکھتا ہے، اس لیے اصلی نام کی ضرورت نہیں۔ نام کا پہلا لفظ مزاج بتاتا ہے اور دوسرا کردار۔' : 'Everyone here posts as one of these ten, so nobody needs a real name. The first word of a name sets the mood, the second is the character.'}</p>
          <CastRow mood={mood} current={who} ur={ur} onPick={(n) => { setPick(n); setWon(null) }} />
          <MoodRow current={mood} ur={ur} onPick={(m) => { setMd(m); setWon(null) }} />
          <div className="cm-meet-now" aria-live="polite">
            <still.div key={shown} className={`cm-me min-w-0 flex-1 ${you && won === shown ? 'cm-claimed' : ''}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EXHALE }}>
              <span key={you ? 'you' : 'meet'} className="cm-face">
                <Avatar name={shown} size={60} />
                {you && won === shown && <span aria-hidden className="cm-sparks">{[0, 1, 2, 3, 4, 5, 6, 7].map((k) => <i key={k} style={{ '--a': `${k * 45}deg` } as CSSProperties} />)}</span>}
              </span>
              <div className="min-w-0 flex-1">
                <p><strong>{shown}</strong>{you && <span className="cm-you text-[0.85rem] text-accent">{ur ? 'یہ آپ ہیں' : 'this is you'}</span>}</p>
                <p className="text-[0.95rem] text-muted">{say(mood, who, ur)}</p>
              </div>
            </still.div>
            <AnimatePresence initial={false}>
              {!you && (
                <still.div key="go" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1, x: 0 }} exit={{ opacity: 0, scale: 0.45, x: ur ? 90 : -90 }} transition={{ duration: 0.4, ease: EXHALE }}>
                  <button type="button" onClick={() => { setWon(shown); setName(shown); setPick(null); setMd(null) }} className="btn btn-accent">{ur ? `${shown} کے نام سے لکھیں` : `Post as ${shown}`}</button>
                </still.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}

export function Hills() {
  return (
    <svg viewBox="0 0 600 120" preserveAspectRatio="none" aria-hidden="true" className="cm-hills">
      <path d="M0 62 C80 22 170 30 260 58 S440 14 600 44 V120 H0Z" fill="currentColor" fillOpacity=".08" />
      <path d="M0 96 C120 62 240 92 350 84 S520 62 600 80 V120 H0Z" fill="currentColor" fillOpacity=".1" />
    </svg>
  )
}
