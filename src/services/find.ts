/* How Serene finds things. One index and one way of matching, used by the search window, the menu and the "page not found" page.
   Nothing that is typed leaves the device, and nothing is kept after the page is closed. */
import type { IcoName } from '../components/Ico'
import { HELPLINES } from '../data/helplines'
import { CITIES, SERVICES } from '../data/services'
import { ALL_FAQ, type Faq } from '../data/faq'
import { PLACES } from '../data/places'
import { ARTICLES } from '../data/articles'
import { TOPICS } from '../data/topics'
import { PROGRAMS } from '../data/programs'
import { SPACES } from './forum'
import { detectCrisis } from '../utils/safety'
import { romanTerms, hasWord } from '../utils/roman'
import { openStatus } from './care'

/** What kind of thing a result is. Results are shown under these headings. */
export type Kind = 'guide' | 'tool' | 'help' | 'answer' | 'near' | 'page'
export type Entry = {
  t: string; sub: string; g: IcoName; to?: string; state?: object; href?: string; kw?: string; act?: 'reset' | 'space' | 'chai'
  k?: Kind; c?: string; w?: number; call?: string; tel?: string; city?: string; line?: string; faq?: Faq
}
/** Each article's small drawing, and the words people might type for it. */
const ARTICLE_LOOK: Record<string, [Entry['g'], string]> = {
  'panic-attack-or-heart-attack': ['spiral', 'chest pain heart attack panic seene dard dil 1122 ambulance'],
  'ghabrahat-at-night': ['asleep', 'ghabrahat night 3am wake sleep raat'],
  'waswas-or-ocd': ['cycle', 'waswas waswasa ocd wudu repeating checking'],
  'night-before-board-exam': ['shoulders', 'exam board paper study matric fsc imtihan'],
  'failed-fsc-or-a-levels': ['tunnel', 'fail failed result fsc a levels marks supply'],
  'hostel-mental-health-guide': ['roots', 'hostel homesick university alone ghar'],
  'therapy-cost-pakistan': ['jar', 'therapy cost fee price cheap free therapist'],
  'verify-psychologist-pakistan': ['mirror', 'verify fake psychologist licence licensed registration pmdc'],
  'depression-and-imaan': ['beads', 'depression faith imaan iman prayer namaz islam religion'],
  'friend-talking-about-suicide': ['hope', 'friend suicide suicidal die dost khudkushi worried'],
}
export const INDEX: Entry[] = [
  { t: 'Understand', sub: 'Guides to suicidal thoughts, low mood, anxiety and insomnia', g: 'mind', to: '/understand' },
  { t: 'Suicidal thoughts guide', sub: 'Understand · warning signs, the next hour, safety plan', g: 'tunnel', to: '/understand/suicidal-thoughts', kw: 'suicide die hopeless warning signs friend safety plan' },
  { t: 'Low mood guide', sub: 'Understand · sadness or depression, the spiral, what helps', g: 'rain', to: '/understand/depression', kw: 'depression depressed sad empty hopeless low mood udaas udasi numb' },
  { t: 'Anxiety guide', sub: 'Understand · body map, panic, what helps', g: 'alarm', to: '/understand/anxiety', kw: 'panic attack worry worried anxious nervous heart chest tension stress' },
  { t: 'Insomnia guide', sub: 'Understand · bedtime builder, sleep resets', g: 'bed', to: '/understand/insomnia', kw: 'sleep sleeping sleepless cant sleep night awake bedtime tired' },
  { t: 'The Loop', sub: 'How stress, worry and poor sleep feed each other', g: 'cycle', to: '/loop', kw: 'cycle quiz week stress stressed burnout tired exhausted' },
  { t: 'One-minute reset', sub: 'Breathe, ground, one kind line. Sixty seconds.', g: 'timer', act: 'reset', kw: 'calm now panic quick fast minute anxious heart racing' },
  { t: 'One cup of chai', sub: 'Ten minutes to sit out an urge: a smoke, a message, a fight', g: 'coffee', act: 'chai', kw: 'urge craving smoke vape cigarette quit text ex regret impulse anger fight stop myself wait delay' },
  { t: 'Your space', sub: 'Text size, calmer motion, vibration, reminders, your data', g: 'settings', act: 'space', kw: 'settings text size font bigger motion animation vibration haptics reminder notification delete erase export data privacy dark mode night theme language urdu' },
  { t: 'Calm Toolkit', sub: 'Six tools: breathe, ground, thought check, worry jar, unclench, sounds', g: 'lotus', to: '/toolkit', kw: 'urge craving wave surf calm' },
  { t: 'Breathing exercise', sub: 'Toolkit · cyclic sigh, box, long exhale, slow breathing', g: 'wind', to: '/toolkit', state: { tool: 'breathe' }, kw: 'breathe breath breathing calm saans' },
  { t: '5-4-3-2-1 grounding', sub: 'Toolkit · come back to the room', g: 'roots', to: '/toolkit', state: { tool: 'ground' }, kw: 'panic senses present' },
  { t: 'I’m not safe right now', sub: 'One calm page: emergency numbers, your people, your plan', g: 'help', to: '/safe', kw: 'suicide suicidal kill myself end my life hurt myself self harm danger emergency crisis unsafe die helpline', w: 2.05 },
  { t: 'Mood and worry check', sub: 'Private two-minute check-in · PHQ-9 and GAD-7', g: 'checkin', to: '/check', kw: 'test quiz check am i depressed anxiety depression screening phq gad self assessment' },
  { t: 'Talking with family', sub: 'Words for Ammi and Abbu, myths and what is true', g: 'family', to: '/family', kw: 'parents family ammi abbu tell mum dad nazar jadoo stigma log kya kahenge message' },
  { t: 'Worried about someone', sub: 'Five steps to help a friend or family member', g: 'support', to: '/someone', kw: 'friend family brother sister child parent help someone suicidal what to say ask' },
  { t: 'Thought check', sub: 'Toolkit · catch it, check it, change it', g: 'thought', to: '/toolkit', state: { tool: 'thought' }, kw: 'negative thoughts reframe cbt thinking traps overthinking' },
  { t: 'Name it (feelings wheel)', sub: 'Toolkit · not sure what you feel? Start here', g: 'happy', to: '/toolkit', state: { tool: 'feel' }, kw: 'emotion feeling wheel sad angry numb ashamed label' },
  { t: 'Worry jar', sub: 'Toolkit · park worries for a set worry time', g: 'jar', to: '/toolkit', state: { tool: 'worry' }, kw: 'worry anxious overthinking later postpone' },
  { t: 'Can’t sleep', sub: 'Toolkit route · breathe, unclench, sounds', g: 'asleep', to: '/toolkit', state: { route: 'sleep' }, kw: 'insomnia awake night fall asleep', w: 1.3 },
  { t: 'Panicking', sub: 'Toolkit route · breathe, then ground', g: 'panic', to: '/toolkit', state: { route: 'panic' }, kw: 'panic attack heart racing cant breathe' },
  { t: 'Angry', sub: 'Toolkit route · unclench, breathe, release', g: 'angry', to: '/toolkit', state: { route: 'angry' }, kw: 'anger rage furious' },
  { t: 'Numb', sub: 'Toolkit route · ground, then unclench', g: 'numb', to: '/toolkit', state: { route: 'numb' }, kw: 'empty flat nothing disconnected' },
  { t: 'Spiralling', sub: 'Toolkit route · worry jar, thought check', g: 'spiral', to: '/toolkit', state: { route: 'spiral' }, kw: 'overthinking racing thoughts spiral' },
  { t: 'Untangle a problem', sub: 'Toolkit · one problem, a few ideas, one next step', g: 'tangle', to: '/toolkit', state: { tool: 'untangle' }, kw: 'problem solving stuck decision money exam plan masla' },
  { t: 'Kinder words', sub: 'Toolkit · talk to yourself like a friend', g: 'kind', to: '/toolkit', state: { tool: 'kind' }, kw: 'self compassion hate myself failure critic guilt shame kind' },
  { t: 'Practise a hard conversation', sub: 'Worried about someone · try the words before you need them', g: 'vent', to: '/someone#prac-h', kw: 'friend suicide ask talk practise what to say' },
  { t: 'If-then plan', sub: 'Daily Shifts · tie one small habit to something you already do', g: 'plan', to: '/lifestyle#ift-h', kw: 'habit plan routine motivation' },
  { t: 'Brain dump', sub: 'Toolkit · write it out and let it go', g: 'write', to: '/toolkit', state: { tool: 'release' }, kw: 'racing thoughts write' },
  { t: 'Muscle relaxation', sub: 'Toolkit · tense, then let go', g: 'shoulders', to: '/toolkit', state: { tool: 'unclench' }, kw: 'tension body pmr scan relax' },
  { t: 'Sounds and bedtime stories', sub: 'Toolkit · rain, waves, deep hum, three slow stories, sleep timer', g: 'sound', to: '/toolkit', state: { tool: 'sound' }, kw: 'noise music sleep story kahani train rain boat bedtime' },
  { t: 'Hope box', sub: 'Your mirror · reasons, people and memories', g: 'hope', to: '/mirror#hope', kw: 'reasons live hope' },
  { t: 'One sitting', sub: 'Fifteen quiet minutes to feel a little lighter, and one small plan', g: 'quarter', to: '/sitting', kw: 'low mood fifteen minutes plan single session motivation stuck' },
  { t: 'Your first visit', sub: 'Who does what, questions to ask, and a note to take', g: 'care', to: '/care', kw: 'therapist psychiatrist psychologist doctor appointment first session what to say register pmdc fee note' },
  { t: 'Articles', sub: 'Ten short reads for the questions people carry quietly', g: 'write', to: '/articles', kw: 'article articles read blog mazmoon' },
  ...ARTICLES.map((a) => ({ t: a.t[0], sub: `Article · ${a.r[0]}`, g: ARTICLE_LOOK[a.id][0], to: `/articles/${a.id}`, c: a.bg, kw: ARTICLE_LOOK[a.id][1], w: 0.9 })),
  { t: 'Deeper guides', sub: 'Grief, trauma, OCD, anger, voices, caring for someone and more', g: 'book', to: '/topics', kw: 'topics guides more' },
  { t: 'Grief and loss', sub: 'Deeper guide · when someone, or something, is gone', g: 'loss', to: '/topics/grief', kw: 'death died bereavement breakup loss miss ghum' },
  { t: 'After something frightening', sub: 'Deeper guide · flashbacks, nightmares, being on guard', g: 'shock', to: '/topics/trauma', kw: 'trauma ptsd flashback nightmare accident assault abuse flood violence' },
  { t: 'Thoughts that get stuck', sub: 'Deeper guide · OCD and waswas', g: 'repeat', to: '/topics/ocd', kw: 'ocd waswas washing checking intrusive obsessive wudu' },
  { t: 'After a baby', sub: 'Deeper guide · low mood in pregnancy and the first year', g: 'baby', to: '/topics/baby', kw: 'postnatal postpartum depression mother pregnant baby blues' },
  { t: 'Blackmail and harassment online', sub: 'Deeper guide · what to do, and who to call', g: 'phonealert', to: '/topics/online', kw: 'blackmail photos leaked nudes fake account deepfake cyber harassment nccia fia bully' },
  { t: 'Food and body worries', sub: 'Deeper guide · when eating fills your mind', g: 'food', to: '/topics/food', kw: 'eating disorder anorexia bulimia binge body image' },
  { t: 'Men who carry it quietly', sub: 'Deeper guide · when low mood looks like anger', g: 'men', to: '/topics/men', kw: 'men man boys mard anger husband father brother' },
  { t: 'Far from home', sub: 'Deeper guide · hostels, new cities, working abroad', g: 'away', to: '/topics/away', kw: 'homesick hostel abroad overseas university lonely pardes', w: 0.95 },
  { t: 'When a habit takes over', sub: 'Deeper guide · vapes, pills, charas, ice, alcohol', g: 'habit', to: '/topics/habit', kw: 'addiction drugs smoking vape nasha ice charas alcohol pills rehab' },
  { t: 'Anger that flares up', sub: 'Deeper guide · shouting, breaking things, regret after', g: 'flame', to: '/topics/anger', kw: 'anger angry rage temper shout hit gussa ghussa fight violent' },
  { t: 'When the world feels different', sub: 'Deeper guide · voices, or fears others don’t share', g: 'mind', to: '/topics/real', kw: 'psychosis schizophrenia bipolar hearing voices jinn saya jadoo paranoid paranoia delusion hallucination watching me' },
  { t: 'When you are the carer', sub: 'Deeper guide · looking after someone ill', g: 'giving', to: '/topics/carer', kw: 'caregiver carer looking after parent mother father sick burnout tired hospital' },
  { t: 'Forward something kinder', sub: 'Worried about someone · a picture for the family group', g: 'photo', to: '/someone#forward', kw: 'whatsapp card picture good morning forward share status message image' },
  { t: 'Exam calm', sub: 'Program · two weeks of small steps for exam season', g: 'exam', to: '/programs/exams', kw: 'exam exams paper papers matric fsc study stress o level a level ib mdcat ecat entry test board' },
  { t: 'Ramadan with care', sub: 'Program · ten gentle steps through the holy month', g: 'ramadan', to: '/programs/ramadan', kw: 'ramadan ramzan roza fasting sehri iftar taraweeh' },
  { t: 'Results week', sub: 'Program · seven steps around results day', g: 'results', to: '/programs/results', kw: 'result results failed fail marks grades nateeja supply' },
  { t: 'Sleep better, one week at a time', sub: 'The Loop · a sleep course with a diary', g: 'bed', to: '/loop#course-h', kw: 'sleep course diary insomnia cbti sleep window routine', w: 0.95 },
  { t: 'Say it out loud', sub: 'Daily Shifts · talk to a lantern, then let it go', g: 'journal', to: '/lifestyle#say-h', kw: 'talk speak voice vent aloud mic record rant bolna baat dil ki' },
  { t: 'A light for your lock screen', sub: 'Helplines · the numbers as a picture, no signal needed', g: 'photo', to: '/helplines#lock-h', kw: 'wallpaper lock screen picture numbers offline helpline save' },
  { t: 'Early signs plan', sub: 'Daily Shifts · notice sooner when things start to slip', g: 'plan', to: '/lifestyle#wp-h', kw: 'relapse warning signs staying well plan early signs' },
  { t: 'What matters to you', sub: 'Daily Shifts · one small thing that matters, first', g: 'compass', to: '/lifestyle#values-h', kw: 'values meaning motivation purpose flat stuck' },
  { t: 'If money is the worry', sub: 'Your first visit · free and low-cost care', g: 'care', to: '/care#cost-h', kw: 'money cost fee fees free cheap afford price expensive therapy' },
  { t: 'Things people say, and what is true', sub: 'Talking with family · myths about mental illness', g: 'family', to: '/family#hear', kw: 'myth myths stigma nazar jadoo jinn weak faith log kya kahenge crazy pagal' },
  { t: 'Programs', sub: 'A small step each day for exams, Ramadan and results', g: 'calendar', to: '/programs', kw: 'exam ramadan results matric fsc' },
  { t: 'Your mirror', sub: 'Patterns in your days, and your hope box', g: 'mirror', to: '/mirror', kw: 'patterns recap mood insight' },
  { t: 'Your progress', sub: 'Your garden, streak and badges', g: 'pot', to: '/progress', kw: 'garden streak badges points flame' },
  { t: 'Daily Shifts', sub: 'Small habits for however much energy you have', g: 'sprout', to: '/lifestyle', kw: 'habits energy journal mood' },
  { t: 'Daily check-in', sub: 'Daily Shifts · mood and sleep journal', g: 'journal', to: '/lifestyle#journal-h', kw: 'journal mood track' },
  { t: 'Community forum', sub: 'Threads, replies and support', g: 'people', to: '/community', kw: 'forum post talk people lonely alone friends' },
  ...SPACES.map((s) => ({ t: s.t, sub: `Forum space · ${s.d}`, g: s.g, to: '/community', state: { space: s.key }, c: s.c, w: 0.6 })),
  { t: 'Support companion', sub: 'Talk about how you feel', g: 'kiran', to: '/companion', kw: 'chat ai talk bot lonely alone someone listen kiran mahtab', w: 1.15 },
  { t: 'Not sure who to call?', sub: 'Helplines · three taps to the right number', g: 'call', to: '/helplines#who-h', kw: 'who call which helpline choose unsure number' },
  { t: 'Who is answering now', sub: 'Helplines · lines that should pick up at this hour', g: 'call', to: '/helplines#awake-h', kw: 'open now tonight late night 24 hours helpline' },
  { t: 'Your people', sub: 'Helplines · two or three people you could call', g: 'people', to: '/helplines#mine-h', kw: 'contacts trusted friend family call my people' },
  { t: 'All helplines', sub: 'Free, confidential support', g: 'call', to: '/helplines', kw: 'call help number crisis' },
  ...HELPLINES.map((h) => ({ t: h.name, sub: `${h.phone ?? 'findahelpline.com'} · ${h.hours}`, g: 'phone' as const, href: h.tel ? `tel:${h.tel}` : h.url, call: h.phone, k: 'help' as const, c: h.kind === 'emergency' ? '#9c2f24' : '#9c3f26', line: h.id, kw: `call helpline number phone ${h.kind === 'emergency' ? 'emergency ambulance danger' : h.kind}` })),
  ...SERVICES.map((v) => ({ t: v.name, sub: `${v.city} · ${v.phone ?? v.address ?? 'website'}`, g: 'hospital' as const, to: '/helplines', state: { city: v.city }, k: 'near' as const, c: '#4e7565', tel: v.tel, call: v.phone, city: v.city, kw: `${v.city} hospital psychiatrist psychologist therapist clinic near me care` })),
  { t: 'Questions people ask', sub: 'Short answers about feelings, sleep, exams, family and therapy', g: 'thought', to: '/questions', kw: 'faq questions answers sawal jawab help' },
  { t: 'Our sources', sub: 'Where our advice comes from', g: 'sources', to: '/evidence', kw: 'research evidence' },
  { t: 'About & safety policy', sub: 'What Serene is and isn’t', g: 'info', to: '/about' },
  { t: 'Privacy policy', sub: 'What Serene stores and where', g: 'lock', to: '/privacy' },
]

/* ---- what kind, and which colour: every result wears the colour of the page it opens ---- */
const base = (p: string) => '/' + (p.split(/[/#]/)[1] ?? '')
const TOOLS = new Set(['/toolkit', '/lifestyle', '/sitting', '/programs', '/check', '/mirror'])
const GUIDES = new Set(['/understand', '/articles', '/topics', '/loop', '/family', '/someone', '/care'])
export const kindOf = (e: Entry): Kind => e.k ?? (e.faq ? 'answer' : e.act && e.act !== 'space' ? 'tool' : !e.to ? 'page' : e.to === '/safe' || base(e.to) === '/helplines' ? 'help' : TOOLS.has(base(e.to)) ? 'tool' : GUIDES.has(base(e.to)) ? 'guide' : 'page')
export function colourOf(e: Entry): string {
  if (e.c) return e.c
  if (e.faq) return '#d49a4a'
  if (e.act === 'chai') return '#b04a2e'
  if (!e.to) return '#4e7565'
  if (e.to === '/safe') return '#9c2f24'
  const id = e.to.split('/')[2]
  return (base(e.to) === '/topics' && TOPICS.find((x) => x.id === id)?.bg) || (base(e.to) === '/programs' && PROGRAMS.find((x) => x.id === id)?.bg) || PLACES.find((p) => p.to === base(e.to!))?.bg || '#4e7565'
}
/** The questions people often bring, already answered. In search they open where they are, without leaving the page. */
export const ANSWERS: Entry[] = ALL_FAQ.filter((f) => !/^(What’s your name|Am I talking|Is this chat|What can you help)/.test(f.q)).map((f) => ({ t: f.q, sub: f.a, g: 'thought', faq: f, kw: f.kw.join(' '), w: 0.8 }))

/* ---- words ---- */
const COMMON = new Set('i im ive a an the my me to of and or is am are do does dont cant can how what why when who where which for in on it its with feel feels feeling about need want get got getting so very really too much more no not be been have has had this that was will would should could keep im just some any at by as if hai hain nahi nahin mujhe mera meri mere ka ki ke ko se aur bohat bahut ho raha rahi main mein kya kyun please gaya gayi gaye aati aata aa rahe hota hoti lagta lagti lag karna karun kare kaise par bhi'.split(' '))
/* everyday Urdu, so a search in Urdu script works in either language */
const URDU: [RegExp, string][] = [
  [/نیند|سو نہیں|جاگ/, 'sleep'], [/گھبراہٹ|گھبرا|بے چین|پریشان|فکر|ٹینشن/, 'anxi'], [/پینک|دورہ/, 'panic'], [/ڈر|خوف/, 'anxi'], [/اداس|مایوس|رونا|ڈپریشن|دل نہیں لگ/, 'low mood'],
  [/غصہ|غصے/, 'anger'], [/اکیل|تنہا/, 'lonely'], [/امتحان|پرچ|پڑھائی/, 'exam'], [/نتیج/, 'result'], [/امی|ابو|والد|گھر والے|خاندان/, 'family'], [/دوست/, 'friend'],
  [/انتقال|وفات|غم|جدائی/, 'grief'], [/نشہ|نشے|سگریٹ|چرس/, 'habit'], [/وسوس|وہم/, 'waswas'], [/جادو|نظر|جن|سایہ/, 'jadoo'], [/سانس/, 'breath'], [/ڈاکٹر|علاج|ہسپتال|تھراپ|ماہر/, 'doctor'],
  [/بچہ|بچے|حمل/, 'baby'], [/بلیک میل|تصویریں/, 'blackmail'], [/رمضان|روزہ/, 'ramadan'], [/مدد|ہیلپ لائن|نمبر/, 'helpline'], [/چائے/, 'chai'], [/کہانی/, 'story'],
  [/کراچی/, 'karachi'], [/لاہور/, 'lahore'], [/اسلام آباد/, 'islamabad'], [/راولپنڈی|پنڈی/, 'rawalpindi'], [/پشاور/, 'peshawar'], [/کوئٹہ/, 'quetta'], [/حیدرآباد/, 'hyderabad'], [/فیصل آباد/, 'faisalabad'], [/ملتان/, 'multan'],
]
const ALIAS: Record<string, string> = { panick: 'panic', pindi: 'rawalpindi', khi: 'karachi', lhr: 'lahore', isb: 'islamabad', fsd: 'faisalabad', insomnia: 'sleep', sleepless: 'sleep', depressed: 'depression', stressed: 'stress', anxious: 'anxiety', suicidal: 'suicide', mum: 'mother', mom: 'mother', mama: 'mother', papa: 'father', dad: 'father', gf: 'breakup', bf: 'breakup', meds: 'medicine', psychiatry: 'psychiatrist', counsellor: 'therapist', counselor: 'therapist', counselling: 'therapist', therapy: 'therapist' }
/* words that name half the site: they still count, but the other words in a search count for more */
const SOFT = new Set(['understand', 'help', 'support', 'someone', 'myself', 'guide', 'page', 'now', 'talk', 'tell'])
const cut = (s: string) => s.toLowerCase().normalize('NFKC').replace(/[’'`‘]/g, '').split(/[^\p{L}\p{N}\p{M}]+/u).filter(Boolean)
/** One form for sleep, sleeps, sleeping; worry, worries, worried. */
const stem = (w: string) => w.length < 5 || !/^[a-z]+$/.test(w) ? w : w.replace(/(ies|ied)$/, 'y').replace(/(ing|ed|es|s)$/, '').replace(/([^aeiou])\1$/, '$1')

/** How far apart two words are, counting a swapped pair of letters as one slip. */
export function slips(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return 9
  let p2: number[] = [], p = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    const row = [i]
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(p[j] + 1, row[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], p2[j - 2] + 1)
    }
    if (Math.min(...row) > max) return 9
    p2 = p; p = row
  }
  return p[b.length]
}

type Doc = { e: Entry; title: string; T: string[]; K: string[]; S: string[] }
type T = (s: string) => string
let made: { lang: string; docs: Doc[]; vocab: Set<string>; known: Set<string> } | null = null
/** The index broken into words, once per language. */
function docs(lang: string, t: T) {
  if (made?.lang === lang) return made
  const ur = lang === 'ur', both = (s: string) => (ur ? `${s} ${t(s)}` : s), vocab = new Set<string>()
  const list = [...INDEX, ...ANSWERS].map((e) => {
    const d = { e, title: both(e.t).toLowerCase(), T: cut(both(e.t)).map(stem), K: cut(`${e.kw ?? ''} ${ur && e.kw && !e.faq ? t(e.kw) : ''}`).map(stem), S: cut(both(e.sub)).map(stem) }
    // a word can only be suggested as a correction if it names something here
    for (const w of [...cut(e.t), ...cut(e.kw ?? '')]) if (w.length > 3 && /^[a-z]+$/.test(w)) vocab.add(w)
    return d
  })
  Object.keys(ALIAS).forEach((w) => { if (w.length > 4) vocab.add(w) })
  made = { lang, docs: list, vocab, known: new Set(list.flatMap((d) => [...d.T, ...d.K, ...d.S])) }
  // the first Urdu search can come before the Urdu words have arrived; do not remember that one
  if (ur && t('Understand') === 'Understand') { const x = made; made = null; return x }
  return made
}

const hit = (words: string[], w: string) => (words.includes(w) ? 2 : w.length > 1 && words.some((x) => x.startsWith(w)) ? 1 : 0)
export type Group = { k: Kind; items: Entry[] }
export type Found = { crisis: boolean; best: Entry | null; groups: Group[]; count: number; fixed: string | null; city: string | null; marks: string[] }
/** The lines to show in a crisis: people who should be answering at this hour come first. */
const crisisLines = () => HELPLINES.filter((h) => h.kind === 'counselling' && h.tel).map((h) => ({ h, open: openStatus(h.id, /round the clock|24/i.test(h.hours))?.open ? 1 : 0 })).sort((a, b) => b.open - a.open).slice(0, 3).map(({ h }) => INDEX.find((e) => e.line === h.id)!)
const NONE: Found = { crisis: false, best: null, groups: [], count: 0, fixed: null, city: null, marks: [] }

export function find(q: string, lang: string, t: T): Found {
  const typed = q.trim().toLowerCase()
  if (!typed) return NONE
  // “help” on its own means people, not every page with the word in it
  const n = /^(help|help me|help now|madad|مدد)$/.test(typed) ? 'helpline' : typed
  // Words that sound like a crisis always bring the safe page and people to call, and nothing else competes with them.
  if (detectCrisis(n)) return { ...NONE, crisis: true, count: 3, groups: [{ k: 'help', items: crisisLines() }, { k: 'guide', items: INDEX.filter((e) => e.to === '/someone') }] }
  const { docs: every, vocab, known } = docs(lang, t)
  const raw = cut(n), roman = romanTerms(n)?.flatMap((x) => x.split(' ')) ?? [], urdu = URDU.filter(([re]) => re.test(n)).flatMap(([, w]) => w.split(' '))
  const plain = raw.filter((w) => !COMMON.has(w)), typing = !/\s$/.test(q)
  /* each word can be found as itself, as a word that means the same, or as the nearest word we know */
  let fixed: string | null = null
  const words = (plain.length ? plain : raw).map((w, i, arr) => {
    const s = stem(w), alt = ALIAS[w] ? [stem(ALIAS[w])] : [], last = typing && i === arr.length - 1
    const seen = known.has(s) || alt.length > 0 || (last && [...known].some((k) => k.startsWith(s)))
    if (seen || roman.length || urdu.length || w.length < 5 || !/^[a-z]+$/.test(w)) return { w: s, alt, off: 1 }
    let near = '', d = 9
    const max = w.length > 6 ? 2 : 1
    for (const v of vocab) { const x = slips(w, v, max) + (v[0] === w[0] ? 0 : 0.5); if (x < d || (x === d && v.length < near.length)) { d = x; near = v } }
    if (d > max + 0.5) return { w: s, alt, off: 1 }
    fixed = (fixed ?? n).replace(w, near)
    return { w: stem(near), alt: ALIAS[near] ? [stem(ALIAS[near])] : [], off: 0.9 }
  })
  const tiny = !plain.length && words.length < 2 // one very short or everyday word: only names that begin with it
  const extra = [...new Set([...roman, ...urdu])].map(stem)
  const city = CITIES.find((c) => c !== 'Online' && [...raw.map((w) => ALIAS[w] ?? w), ...urdu, ...(fixed ? cut(fixed) : [])].some((w) => w.length > 4 && c.toLowerCase().startsWith(w))) ?? null
  const wantsLine = words.some((x) => /^(call|helplin|number|phone|umang|rozan|taskeen)/.test(x.w)) || extra.includes('helplin'), wantsCare = words.some((x) => /^(doctor|hospital|psych|therap|clinic|near)/.test(x.w)) || extra.includes('doctor')
  const phrase = (fixed ?? n).replace(/[’'`‘]/g, '’')
  const list = every.map((d) => {
    let sum = 0, got = 0, all = 0
    for (const { w, alt, off } of words) {
      let best = 0
      for (const [x, f] of [[w, off], ...alt.map((a) => [a, 0.95])] as [string, number][]) best = Math.max(best, f * Math.max([0, 6, 10][hit(d.T, x)], [0, 3.5, 6][hit(d.K, x)], [0, 1, 2][hit(d.S, x)]))
      const much = SOFT.has(w) && words.length > 1 ? 0.35 : 1
      all += much
      if (best) got += much
      sum += best * much
    }
    let share = all ? got / all : 0
    if (extra.length) {
      const e = extra.map((x) => Math.max([0, 6, 8][hit(d.T, x)], [0, 4, 6][hit(d.K, x)], [0, 1, 1.5][hit(d.S, x)])), s = e.reduce((a, b) => a + b, 0)
      if (s > sum) { sum = s; share = e.filter(Boolean).length / extra.length }
    }
    if (!sum || (tiny && !d.title.startsWith(n))) return { e: d.e, s: 0 }
    const k = kindOf(d.e)
    let s = (sum / Math.max(1, all)) * share ** 1.3 + (d.title.startsWith(phrase) ? 5 : phrase.length > 3 && d.title.includes(phrase) ? 3 : 0)
    s *= d.e.w ?? { guide: 1.15, tool: 1.08, help: wantsLine ? 1.2 : 0.7, near: city || wantsCare ? 1 : 0.45, answer: 0.8, page: 1 }[k]
    if (d.e.faq?.kw.some((x) => x.includes(' ') && hasWord(phrase, x.replace(/'/g, '’')))) s += 4
    if (d.e.line && s) s += openStatus(d.e.line, d.e.kw?.includes('ambulance'))?.open ? 0.4 : 0 // someone who will answer now comes first
    if (city && d.e.city) s = d.e.city === city ? s + 6 : 0
    return { e: d.e, s }
  }).filter((x) => x.s > 0.3).sort((a, b) => b.s - a.s)
  const top = list[0]?.s ?? 0
  const keep = list.filter((x) => x.s > top * 0.16).slice(0, 28)
  const best = keep.find((x) => !x.e.faq && !x.e.call && !x.e.line)?.e ?? null
  // the strongest match leads, unless the strongest is really a phone number, a clinic or an answer
  const lead = best && keep[0] && (keep[0].e === best || (keep.find((x) => x.e === best)!.s > top * 0.72)) && !city ? best : null
  const groups: Group[] = []
  for (const { e } of keep) { if (e === lead) continue; const k = kindOf(e), g = groups.find((x) => x.k === k); if (g) g.items.push(e); else groups.push({ k, items: [e] }) }
  return { crisis: false, best: lead, groups, count: keep.length, fixed, city, marks: [...words.flatMap((x) => [x.w, ...x.alt]), ...extra].filter((x) => x.length > 1) }
}

/** Splits a title into plain and matched pieces, so the reason it was found is easy to see. */
export function marked(text: string, marks: string[]): { s: string; on: boolean }[] {
  return text.split(/([^\p{L}\p{N}\p{M}’']+)/u).filter(Boolean).map((s) => { const w = stem(cut(s).join('')); return { s, on: !!w && marks.some((m) => w === m || (m.length > 2 && w.startsWith(m))) } })
}
