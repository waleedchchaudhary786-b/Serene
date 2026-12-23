import { useMemo, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Mail, MessageCircle } from 'lucide-react'
import { SourceTag } from '../../components/SourceTag'
import { waHref } from '../../services/care'
import { useLang } from '../../i18n/lang'
import { EXHALE, LIQUID } from '../../utils/motion'
import { buzz } from '../../native'

/* For anyone who cannot speak out loud: a thin wall, a shared room, family in the next bed. Services abroad answer by
   text; here WhatsApp is what people already have. The letter writes itself, in the words and script they choose. */
type Lang = 'en' | 'ur' | 'roman'
const LANGS: [Lang, string][] = [['en', 'English'], ['ur', 'اردو'], ['roman', 'Roman']]
const HELLO: Record<Lang, string> = {
  en: 'Assalam-o-alaikum. I can’t talk out loud where I am. Can we write instead?',
  ur: 'السلام علیکم۔ یہاں بول کر بات کرنا میرے لیے ممکن نہیں۔ کیا ہم لکھ کر بات کر سکتے ہیں؟',
  roman: 'Assalam-o-alaikum. Yahan bol kar baat karna mere liye mumkin nahi. Kya hum likh kar baat kar sakte hain?',
}
const LINES: { k: string; t: string; say: Record<Lang, string> }[] = [
  { k: 'low', t: 'I feel very low', say: { en: 'I have been feeling very low.', ur: 'کچھ عرصے سے میرا دل بہت اداس ہے۔', roman: 'Kuch arse se mera dil bohat udaas hai.' } },
  { k: 'worry', t: 'My worry won’t stop', say: { en: 'My worry won’t stop.', ur: 'میری فکریں رکتی نہیں ہیں۔', roman: 'Meri fikrein rukti nahi hain.' } },
  { k: 'home', t: 'I’m not safe at home', say: { en: 'I don’t feel safe at home.', ur: 'مجھے گھر میں محفوظ محسوس نہیں ہوتا۔', roman: 'Mujhe ghar mein mehfooz mehsoos nahi hota.' } },
  { k: 'nocall', t: 'Please don’t call me', say: { en: 'Please don’t call this number.', ur: 'براہِ کرم اس نمبر پر کال نہ کریں۔', roman: 'Meherbani kar ke is number par call na karein.' } },
]
const TO = [
  { k: 'taskeen', t: 'Taskeen', by: 'WhatsApp', s: 'Free counselling. Its website takes requests on WhatsApp.', tel: '+923168275336', src: ['taskeenWa'] },
  { k: 'rozan', t: 'Rozan', by: 'Email', s: 'Free counselling in Urdu and English.', mail: 'helpline@rozan.org', src: ['rozanMail'] },
  { k: 'mohr', t: 'Human Rights 1099', by: 'WhatsApp', s: 'A government line for violence at home, harassment and free legal advice.', tel: '+923339085709', src: ['mohr1099'] },
]

export function WriteInstead() {
  const { lang: ui } = useLang(), reduce = useReducedMotion()
  const [lang, setLang] = useState<Lang>(ui === 'ur' ? 'ur' : 'en')
  const [on, setOn] = useState<string[]>(['nocall'])
  const [to, setTo] = useState(TO[0])
  const [sent, setSent] = useState(0) // counts sends, so the letter can fold and fly each time
  const lines = useMemo(() => [HELLO[lang], ...LINES.filter((l) => on.includes(l.k)).map((l) => l.say[lang])], [lang, on])
  const text = lines.join(' ')
  const href = to.tel ? waHref(text, to.tel) : `mailto:${to.mail}?body=${encodeURIComponent(text)}`
  const toggle = (k: string) => { setOn((o) => (o.includes(k) ? o.filter((x) => x !== k) : [...o, k])); buzz('snap'); if (k === 'home' && !on.includes(k)) setTo(TO[2]) }
  const send = () => { buzz('done'); setSent((n) => n + 1) }
  return (
    <div>
      <p className="measure">You can get help without saying a word. Pick what is true, and the letter writes itself. In studies, young people often prefer writing because it is more private. <SourceTag ids={['textHelp']} /></p>
      <div className="mt-5 grid gap-6 lg:grid-cols-2">
        <div>
          <p className="label mb-2">write to</p>
          <div className="grid gap-2">
            {TO.map((x) => (
              <button key={x.k} type="button" aria-pressed={to.k === x.k} onClick={() => { setTo(x); buzz('tick') }} className={`relative rounded-2xl border p-4 text-start transition-colors duration-500 ${to.k === x.k ? 'border-accent bg-accent/8' : 'border-line bg-surface'}`}>
                <span className="flex items-baseline justify-between gap-3"><span className="font-semibold">{x.t}</span><span className="text-[0.85rem] text-muted">{x.by}</span></span>
                <span className="mt-0.5 block text-[0.92rem] text-muted">{x.s}</span>
              </button>
            ))}
          </div>
          <p className="label mt-5 mb-2">what is true</p>
          <div className="flex flex-wrap gap-2">
            {LINES.map((l) => <button key={l.k} type="button" aria-pressed={on.includes(l.k)} onClick={() => toggle(l.k)} className={`tap rounded-full border px-4 text-[0.95rem] transition-colors duration-500 ${on.includes(l.k) ? 'border-accent bg-accent text-on-accent' : 'border-line bg-surface'}`}>{l.t}</button>)}
          </div>
        </div>
        <div>
          <div className="flex gap-1 rounded-full border border-line bg-surface p-1" role="group" aria-label="Language of the letter" data-no-tr>
            {LANGS.map(([k, t]) => (
              <button key={k} type="button" aria-pressed={lang === k} onClick={() => { setLang(k); buzz('tick') }} className={`relative min-h-[44px] flex-1 rounded-full px-2 text-[0.92rem] ${lang === k ? 'text-on-accent' : ''} ${k === 'ur' ? 'font-urdu leading-[2]' : ''}`}>
                {lang === k && <motion.span layoutId="letter-lang" className="absolute inset-0 rounded-full bg-accent" transition={LIQUID} />}<span className="relative">{t}</span>
              </button>
            ))}
          </div>
          <div className="letter-stage mt-3" aria-live="polite">
            <motion.div key={sent} className="letter" dir={lang === 'ur' ? 'rtl' : 'ltr'} data-no-tr initial={sent && !reduce ? { opacity: 0, transform: 'translateY(26px) rotate(1.5deg)' } : false} animate={{ opacity: 1, transform: 'translateY(0px) rotate(0deg)' }} transition={{ duration: 0.8, delay: sent ? 1.9 : 0, ease: EXHALE }}>
              <AnimatePresence initial={false} mode="popLayout">
                {lines.map((l) => (
                  <motion.p key={l} layout="position" className={lang === 'ur' ? 'font-urdu text-[1.1rem] leading-[2.3]' : 'text-[1.5rem] leading-[1.45]'} style={lang === 'ur' ? undefined : { fontFamily: 'Caveat, cursive', fontWeight: 500 }}
                    initial={reduce ? false : { clipPath: lang === 'ur' ? 'inset(-12% 0% -12% 100%)' : 'inset(-12% 100% -12% 0%)' }} animate={{ clipPath: 'inset(-12% 0% -12% 0%)' }} exit={{ opacity: 0 }} transition={{ duration: 1.1, ease: [0.4, 0, 0.3, 1], layout: { duration: 0.5, ease: EXHALE } }}>{l}</motion.p>
                ))}
              </AnimatePresence>
            </motion.div>
            {/* on send the letter folds into a paper plane and flies off */}
            {!!sent && !reduce && <svg key={`p${sent}`} viewBox="0 0 64 48" className="letter-plane" aria-hidden="true"><path d="M2 22 L62 2 L30 30Z" fill="#f7f0e4" /><path d="M62 2 L30 30 L34 46Z" fill="#e3cfae" /><path d="M2 22 L62 2 L22 27Z" fill="#fffaf0" /></svg>}
          </div>
          <a href={href} target={to.tel ? '_blank' : undefined} rel="noopener noreferrer" onClick={send} className="btn btn-accent mt-4 h-14 w-full text-base no-underline sm:w-auto sm:px-8">
            {to.tel ? <MessageCircle size={18} aria-hidden="true" /> : <Mail size={18} aria-hidden="true" />}{to.tel ? 'Open in WhatsApp' : 'Open in email'}
          </a>
          <p className="mt-2 text-[0.88rem] text-muted">You can change the words before you press send there. <SourceTag ids={to.src} /></p>
        </div>
      </div>
      <p className="mt-5 rounded-2xl border border-alert/40 p-4 text-[0.95rem]"><strong>In danger now? Don’t wait for a reply.</strong> Call 1122 or 15, or walk to where other people are. <span className="text-muted">Sharing your phone? Delete the chat afterwards, or turn on disappearing messages in WhatsApp.</span></p>
    </div>
  )
}
