import { useHashSpot } from '../utils/hash'
import { Jump } from '../components/Jump'
import { useEffect, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Copy, Check as Tick, MessageCircle } from 'lucide-react'
import { PageHeader } from '../components/PageHeader'
import { SourceTag } from '../components/SourceTag'
import { NextRoom } from '../components/NextRoom'
import { LandFoot, Sitter } from '../components/LandFoot'
import { Steps } from '../components/Steps'
import { FlipCards } from '../components/FlipCards'
import { BuddyFace } from '../components/chat/Face'
import { waHref } from '../services/care'
import { useLang } from '../i18n/lang'
import { EXHALE, Reveal, LIQUID } from '../utils/motion'
import { buzz } from '../native'

/* Talking with family: why it can feel so hard here, the beliefs you may meet and what is true,
   and a message builder that writes the first words in English, Urdu or Roman Urdu, with Urdu verbs that match who is speaking. */
type L = 'en' | 'ur' | 'ru'
type Line = Record<L, string> | ((g: (m: string, f: string) => string) => Record<L, string>)
const WHO = [
  { k: 'ammi', en: 'Ammi', ur: 'امی', ru: 'Ammi' }, { k: 'abbu', en: 'Abbu', ur: 'ابو', ru: 'Abbu' },
  { k: 'baji', en: 'Baji', ur: 'باجی', ru: 'Baji' }, { k: 'bhai', en: 'Bhai', ur: 'بھائی', ru: 'Bhai' },
  { k: 'khala', en: 'Khala', ur: 'خالہ', ru: 'Khala' }, { k: 'phuppo', en: 'Phuppo', ur: 'پھپھو', ru: 'Phuppo' },
  { k: 'sir', en: 'Sir', ur: 'سر', ru: 'Sir' }, { k: 'miss', en: 'Miss', ur: 'مس', ru: 'Miss' },
]
const FEEL: { k: string; t: string; line: Line }[] = [
  { k: 'low', t: 'Feeling low', line: (g) => ({ en: 'I’ve been feeling really low for a while now, and it isn’t going away on its own.', ur: `میں کچھ عرصے سے بہت اداس ${g('رہتا', 'رہتی')} ہوں، اور یہ خود سے ٹھیک نہیں ہو رہا۔`, ru: `Main kuch arsay se bohat udaas ${g('rehta', 'rehti')} hoon, aur yeh khud se theek nahi ho raha.` }) },
  { k: 'anx', t: 'Anxious', line: { en: 'I’ve been anxious and on edge most days, and it’s hard to switch off.', ur: 'زیادہ تر دن مجھے گھبراہٹ اور بےچینی رہتی ہے، اور دماغ کو سکون نہیں ملتا۔', ru: 'Zyada tar din mujhe ghabrahat aur bechaini rehti hai, aur dimagh ko sukoon nahi milta.' } },
  { k: 'sleep', t: 'Not sleeping', line: { en: 'I haven’t been sleeping properly for weeks, and it’s affecting everything.', ur: 'کئی ہفتوں سے میری نیند ٹھیک نہیں ہو رہی، اور اس کا اثر ہر چیز پر پڑ رہا ہے۔', ru: 'Kai hafton se meri neend theek nahi ho rahi, aur is ka asar har cheez par par raha hai.' } },
  { k: 'exam', t: 'Exam pressure', line: { en: 'The pressure about studies and results has become too much for me.', ur: 'پڑھائی اور نتیجوں کا دباؤ میرے لیے بہت زیادہ ہو گیا ہے۔', ru: 'Parhai aur results ka dabao mere liye bohat zyada ho gaya hai.' } },
  { k: 'dark', t: 'Dark thoughts', line: { en: 'Sometimes I have thoughts of not wanting to be alive, and it scares me.', ur: 'کبھی کبھی میرے ذہن میں خیال آتا ہے کہ میں زندہ نہ رہوں، اور اس سے مجھے ڈر لگتا ہے۔', ru: 'Kabhi kabhi mere zehan mein khayal aata hai ke main zinda na rahoon, aur is se mujhe dar lagta hai.' } },
]
const NEED: { k: string; t: string; line: Line }[] = [
  { k: 'listen', t: 'Just listen', line: { en: 'You don’t need to fix it. I just need you to listen.', ur: 'آپ کو کچھ ٹھیک کرنے کی ضرورت نہیں، بس میری بات سن لیں۔', ru: 'Aap ko kuch theek karne ki zaroorat nahi, bas meri baat sun lein.' } },
  { k: 'help', t: 'Help me find someone', line: (g) => ({ en: 'I’d like to talk to a counsellor or a doctor. Can you help me find one?', ur: `میں کسی کاؤنسلر یا ڈاکٹر سے بات کرنا ${g('چاہتا', 'چاہتی')} ہوں۔ کیا آپ ڈھونڈنے میں میری مدد کریں گے؟`, ru: `Main kisi counsellor ya doctor se baat karna ${g('chahta', 'chahti')} hoon. Kya aap dhoondne mein meri madad karenge?` }) },
  { k: 'marks', t: 'Less talk of marks', line: { en: 'It would really help if we talked less about marks for a while.', ur: 'اگر کچھ عرصہ نمبروں کی بات کم ہو تو مجھے بہت مدد ملے گی۔', ru: 'Agar kuch arsa numbers ki baat kam ho to mujhe bohat madad milegi.' } },
  { k: 'come', t: 'Come with me', line: { en: 'If I go to see someone, could you come with me?', ur: 'اگر میں کسی سے ملنے جاؤں تو کیا آپ میرے ساتھ چلیں گے؟', ru: 'Agar main kisi se milne jaun to kya aap mere saath chalenge?' } },
]
const OPEN = (n: Record<L, string>): Record<L, string> => ({ en: `${n.en}, can we talk for a few minutes? There’s something I want to tell you.`, ur: `${n.ur}، کیا ہم تھوڑی دیر بات کر سکتے ہیں؟ مجھے آپ کو کچھ بتانا ہے۔`, ru: `${n.ru}, kya hum thori der baat kar sakte hain? Mujhe aap ko kuch batana hai.` })
const CLOSE: Line = (g) => ({ en: 'This isn’t anyone’s fault, and it isn’t me being weak. I’m telling you because I trust you.', ur: `یہ کسی کا قصور نہیں، اور نہ ہی میں کمزور ہوں۔ میں آپ کو اس لیے بتا ${g('رہا', 'رہی')} ہوں کیونکہ مجھے آپ پر بھروسہ ہے۔`, ru: `Yeh kisi ka qasoor nahi, aur na hi main kamzor hoon. Main aap ko is liye bata ${g('raha', 'rahi')} hoon kyunke mujhe aap par bharosa hai.` })

const MYTHS: [string, string, string[]?][] = [
  ['“It’s just weak faith.”', 'Low mood and anxiety are health conditions, like asthma or diabetes. Many people find strength in faith and also see a doctor or counsellor. You don’t have to choose one.', ['whoDep']],
  ['“It’s nazar or jadoo.”', 'Researchers in Peshawar found that beliefs like black magic or divine punishment are a big reason people put off getting help. Low mood, anxiety and poor sleep have known causes and treatments that work.', ['pkStigma']],
  ['“Log kya kahenge?”', 'Fear for the family’s name is one of the most common reasons young people in Pakistan stay quiet. Helplines don’t need your name, and counsellors keep what you say private.', ['pkAttrib', 'pkStigma']],
  ['“Only pagal people need help.”', 'About 1 in 7 people worldwide live with a mental health condition. Getting help early is like seeing a doctor for a fever before it turns into something worse.', ['whoOneIn7']],
  ['“Everyone has exam stress. Just study harder.”', 'Pressure is common, but when it stops you sleeping, eating or enjoying anything, it needs care, not more pressure. Doctors in Punjab describe exam-related depression in teenagers.', ['examPk']],
  ['“Asking about suicide puts the idea in their head.”', 'It doesn’t. Asking directly does not increase suicidal thoughts, and it can bring relief.', ['askReview']],
]
const IF_BAD: [string, string][] = [
  ['Give it a day or two', 'First reactions are often worry or shock, not the final answer. Many parents come round once the news settles.'],
  ['Try another adult', 'An older cousin, an aunt, a teacher or the school counsellor can help you, and sometimes help your parents understand.'],
  ['Show them, don’t only tell them', 'Share this page or a helpline’s number. Hearing it from a doctor or counsellor can land differently.'],
  ['You still deserve support', 'If home doesn’t feel safe to talk, the helplines are free and don’t need anyone’s permission.'],
]
const PARENTS: [string, string][] = [
  ['Thank them for telling you', 'It took courage. How you react in the first minute decides whether they come to you again.'],
  ['Listen before you advise', 'Let them finish. Don’t compare them with other people’s children.'],
  ['Keep it away from marks and the family’s name', 'They need to hear that they matter more than results or what people will say.'],
  ['Ask what would help', 'Offer to find a counsellor together, or to come along. Small, practical steps.'],
  ['If they mention suicide or self-harm', 'Stay with them, take it seriously, and get help today.'],
]

export default function Family() {
  useHashSpot()
  const { lang } = useLang()
  const [who, setWho] = useState(WHO[0])
  const [feel, setFeel] = useState<string[]>(['low'])
  const [need, setNeed] = useState('help')
  const [boy, setBoy] = useState(true)
  const [out, setOut] = useState<L>(lang === 'ur' ? 'ur' : 'en')
  const [copied, setCopied] = useState(false)
  useEffect(() => { setOut(lang === 'ur' ? 'ur' : 'en') }, [lang])
  const g = (m: string, f: string) => (boy ? m : f)
  const L = (x: Line) => (typeof x === 'function' ? x(g) : x)[out]
  const msg = [OPEN(who)[out], ...FEEL.filter((f) => feel.includes(f.k)).map((f) => L(f.line)), L(NEED.find((n) => n.k === need)!.line), L(CLOSE)].join(' ')
  const dark = feel.includes('dark')
  const toggle = (k: string) => setFeel((f) => (f.includes(k) ? (f.length > 1 ? f.filter((x) => x !== k) : f) : [...f, k]))
  const chip = (on: boolean) => `tap relative rounded-full border px-4 text-[0.92rem] transition-colors duration-300 ${on ? 'border-accent bg-accent text-on-accent' : 'border-line bg-surface hover:border-ink/30'}`

  return (
    <div className="zone min-h-full">
      <PageHeader art="family" label="Family and home" title="Telling family can be the hardest part."
        purpose="Why it can feel so heavy here, what people may say and what is true, and words you can use, in English, Urdu or Roman Urdu." />
      <Jump className="pb-10" items={[['hear', 'Things people say'], ['badly', 'If it doesn’t go well'], ['parents', 'For parents']]} />
      <div className="mx-auto max-w-[84rem] space-y-16 px-5 pb-20">

        {/* the message builder */}
        <Reveal><section className="card overflow-hidden">
          <div className="grid gap-8 p-5 sm:p-8 lg:grid-cols-[1fr_1.1fr]">
            <div className="space-y-6">
              <div>
                <p className="label">1 · who do you want to tell</p>
                <div className="mt-3 flex flex-wrap gap-2">{WHO.map((w) => <button key={w.k} type="button" onClick={() => setWho(w)} className={chip(who.k === w.k)}>{w.en}</button>)}</div>
              </div>
              <div>
                <p className="label">2 · what’s been happening · pick any</p>
                <div className="mt-3 flex flex-wrap gap-2">{FEEL.map((f) => <button key={f.k} type="button" aria-pressed={feel.includes(f.k)} onClick={() => toggle(f.k)} className={chip(feel.includes(f.k))}>{f.t}</button>)}</div>
              </div>
              <div>
                <p className="label">3 · what would help</p>
                <div className="mt-3 flex flex-wrap gap-2">{NEED.map((n) => <button key={n.k} type="button" onClick={() => setNeed(n.k)} className={chip(need === n.k)}>{n.t}</button>)}</div>
              </div>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                <div>
                  <p className="label">write it in</p>
                  <div className="mt-2 flex gap-1 rounded-full border border-line bg-surface p-1">
                    {([['en', 'English'], ['ur', 'اردو'], ['ru', 'Roman Urdu']] as [L, string][]).map(([k, t]) => (
                      <button key={k} type="button" onClick={() => setOut(k)} className={`relative tap rounded-full px-3 text-[0.9rem] ${out === k ? 'text-on-accent' : 'text-muted'}`}>
                        {out === k && <motion.span layoutId="fam-lang" className="absolute inset-0 rounded-full bg-accent" transition={LIQUID} />}
                        <span className={`relative ${k === 'ur' ? 'font-urdu' : ''}`}>{t}</span>
                      </button>
                    ))}
                  </div>
                </div>
                {out !== 'en' && (
                  <div>
                    <p className="label">for the verbs, I am</p>
                    <div className="mt-2 flex gap-2"><button type="button" onClick={() => setBoy(true)} className={chip(boy)}>a boy</button><button type="button" onClick={() => setBoy(false)} className={chip(!boy)}>a girl</button></div>
                  </div>
                )}
              </div>
            </div>

            <div className="relative">
              <div className="flex items-end gap-3">
                <BuddyFace size={70} force={dark ? 'caring' : 'listening'} still />
                <p className="hand mb-2 text-[1.3rem] text-muted">Change any word so it sounds like you.</p>
              </div>
              <AnimatePresence mode="wait">
                <motion.div key={out} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.35, ease: EXHALE }}
                  className="mt-3 rounded-[1.5rem] rounded-tl-md border border-line bg-surface p-5">
                  <p dir={out === 'ur' ? 'rtl' : 'ltr'} lang={out === 'ur' ? 'ur' : out === 'ru' ? 'ur-Latn' : 'en'} data-no-tr
                    className={out === 'ur' ? 'font-urdu text-[1.25rem] leading-[2.3]' : 'text-[1.08rem] leading-relaxed'}>{msg}</p>
                </motion.div>
              </AnimatePresence>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" onClick={() => { navigator.clipboard?.writeText(msg); setCopied(true); buzz('tick'); setTimeout(() => setCopied(false), 2000) }} className="btn btn-ghost h-11 px-4">{copied ? <><Tick size={16} />Copied</> : <><Copy size={16} />Copy</>}</button>
                <a href={waHref(msg)} target="_blank" rel="noopener noreferrer" className="btn btn-accent h-11 px-4 no-underline"><MessageCircle size={16} />Send on WhatsApp</a>
              </div>
              <p className="mt-4 text-[0.92rem] text-muted">Pick a calm moment, not during an argument or the night before an exam. If saying it out loud feels too hard, sending it as a message is completely fine.</p>
              {dark && (
                <p className="mt-3 rounded-2xl bg-alert/10 p-3 text-[0.92rem]">If you might act on these thoughts, please don’t wait for the right moment. <Link to="/safe" className="font-semibold text-alert">Open the I’m not safe page</Link> or call 1122.</p>
              )}
            </div>
          </div>
        </section></Reveal>

        {/* what people may say */}
        <section>
          <Reveal><p className="label">what you might hear</p></Reveal>
          <Reveal delay={0.08}><h2 id="hear" className="mt-3 max-w-[22ch] text-[2.2rem] sm:text-[3rem]">Things people say, and <span className="ital text-accent">what is true.</span></h2></Reveal>
          <p className="mt-4 max-w-[60ch] text-muted">In Pakistan, stigma is often tied to the family’s name and to beliefs about what causes mental illness. Knowing this can help you not take every reaction to heart. <SourceTag ids={['pkStigma', 'pkAttrib']} /></p>
          <div className="mt-6"><FlipCards items={MYTHS} labels={['what you might hear', 'what is true']} /></div>
        </section>

        {/* if it goes badly / for parents */}
        <Reveal as="section" stagger={0.12} className="grid gap-6 lg:grid-cols-2">
          <div className="dg-in relative isolate h-full overflow-hidden rounded-[2rem] border border-[var(--gl)] bg-[var(--gt)] p-5 pb-40 sm:p-8 sm:pb-48" style={{ '--g': '#2c4a63', '--gf': '#e6eef4' } as CSSProperties}>
            {/* the lights are still on at home */}
            <LandFoot far="color-mix(in oklab, var(--g) 34%, var(--gt))" near="color-mix(in oklab, var(--g) 82%, #101a18)" className="-z-10 h-32 sm:h-40"><circle className="cl-glow" cx="664" cy="150" r="48" fill="#f7c873" opacity=".3" /><path d="M620 190V136H708V190Z" fill="#8a6552" /><path d="M608 140L664 100L720 140Z" fill="#b04a2e" /><path d="M652 190V162a12 12 0 0 1 24 0V190Z" fill="#f7c873" /><rect x="630" y="146" width="15" height="15" rx="2" fill="#f7c873" /><rect x="683" y="146" width="15" height="15" rx="2" fill="#f7c873" /><Sitter x={540} y={196} s={1.1} shirt="#e8955a" seat="#1d3247" /></LandFoot>
            <p className="label">if it doesn’t go well</p>
            <h3 id="badly" className="mt-3 text-[1.8rem]">One hard conversation is not the end of it.</h3>
            <Steps items={IF_BAD} className="mt-6" />
            <Link to="/helplines" className="mt-6 inline-block font-semibold text-[var(--gi)]">Free helplines, including one for young people →</Link>
          </div>
          <div className="dg-in relative isolate h-full overflow-hidden rounded-[2rem] border border-[var(--gl)] bg-[var(--gt)] p-5 pb-40 sm:p-8 sm:pb-48" style={{ '--g': '#7a4a2c', '--gf': '#fbe9d8' } as CSSProperties}>
            {/* the one listening, and the one being heard */}
            <LandFoot far="color-mix(in oklab, var(--g) 34%, var(--gt))" near="color-mix(in oklab, var(--g) 82%, #101a18)" className="-z-10 h-32 sm:h-40"><circle className="cl-glow" cx="610" cy="120" r="54" fill="#f7cf95" opacity=".35" /><circle cx="610" cy="120" r="32" fill="#f0a868" /><Sitter x={570} y={198} s={1.3} shirt="#4e7565" seat="#4a2b1a" hair="#5b4a40" /><Sitter x={652} y={198} s={0.95} shirt="#f3e2c4" seat="#4a2b1a" /></LandFoot>
            <p className="label">for parents and elders</p>
            <h3 id="parents" className="mt-3 text-[1.8rem]">If your child tells you they are struggling.</h3>
            <Steps items={PARENTS} className="mt-6" />
            <Link to="/someone" className="mt-6 inline-block font-semibold text-[var(--gi)]">Five steps to help someone, with words to use →</Link>
          </div>
        </Reveal>
      </div>
      <NextRoom from="/someone" />
    </div>
  )
}
