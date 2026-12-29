import { isNightNow, nameFor } from '../services/buddyName'
/* Reflective listening companion. Runs entirely in the browser by default:
   it reflects, validates and asks open questions. It never diagnoses or gives medical advice.
   Set VITE_COMPANION_ENDPOINT to hand replies to a serverless model; crisis checks still run here first. */
import { detectCrisis } from './safety'
import { asksForSex, clean, mostlySwearing } from './clean'
import { problem, scrub } from '../../supabase/functions/companion/guard'
import { ROMAN_REPLIES, hasWord, isRoman, romanTheme } from './roman'
import { matchFaq } from '../data/faq'
import { accessToken, anonKey } from '../services/supabase'

export type Msg = { id: string; from: 'me' | 'bot'; text: string; crisis?: boolean; chips?: { label: string; to?: string; state?: object; say?: string }[]; src?: string[]; faq?: boolean }

const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)]
const has = (t: string, words: string[]) => words.some((w) => hasWord(t, w))

const THEMES: { k: string; w: string[]; r: string[]; chips?: Msg['chips'] }[] = [
  { k: 'grief', w: ['died', 'passed away', 'death', 'funeral', 'grief', 'grieving', 'انتقال', 'وفات'], chips: [{ label: 'Grief and loss', to: '/topics/grief' }],
    r: ['I’m so sorry. Losing someone changes everything, and there is no right way to carry it. Would you like to tell me about them?'] },
  { k: 'harm', w: ['abused', 'abuse', 'abusive', 'raped', 'rape', 'assaulted', 'molested', 'beats me', 'hits me', 'touched me', 'زیادتی', 'تشدد'], chips: [{ label: 'After something frightening', to: '/topics/trauma' }, { label: 'All helplines', to: '/helplines' }],
    r: ['I’m so sorry that happened to you. It was not your fault. You don’t have to tell me any details. If you are in danger now, call 15. Is there one safe person who could know?'] },
  { k: 'sleep', w: ['nightmare', 'نیند', 'سو نہیں', 'sleep', 'insomnia', 'awake', 'night', '3am', '3 am', 'neend', 'so nahi', 'bed'],
    r: ['Lying awake while your mind keeps going is exhausting, and lonely too. What tends to show up in your head when the lights go off?', 'Nights can make everything feel bigger than it is in daylight. How long has sleep been this hard for you?'],
    chips: [{ label: 'Try the can’t-sleep route', to: '/toolkit', state: { route: 'sleep' } }, { label: 'Build a bedtime', to: '/understand', state: { guide: 'sleep' } }] },
  { k: 'anxiety', w: ['panicking', 'anxiously', 'گھبراہٹ', 'پریشان', 'ڈر', 'بے چین', 'anxious', 'anxiety', 'panic', 'racing', 'heart', 'chest', 'nervous', 'scared', 'worry', 'worried', 'overthink', 'ghabrahat', 'dar'],
    r: ['That sounds really uncomfortable, like your body is on high alert. Where do you notice it most right now?', 'When your mind is racing it can feel impossible to slow down. You’re not overreacting. What’s the loudest worry at the moment?'],
    chips: [{ label: 'Ground myself (5-4-3-2-1)', to: '/toolkit', state: { tool: 'ground' } }, { label: 'Slow my breathing', to: '/toolkit', state: { tool: 'breathe' } }, { label: 'Park the worry', to: '/toolkit', state: { tool: 'worry' } }] },
  { k: 'tired', w: ['تھک', 'تھکن', 'tired', 'exhausted', 'drained', 'burnt out', 'burned out', 'no energy', 'thak'],
    r: ['It sounds like you’ve been running on empty for a while. What has been taking the most out of you lately?', 'Being that drained makes even small things feel heavy. Has anything given you even a little energy back recently?'],
    chips: [{ label: 'Zero-energy ideas', to: '/lifestyle' }] },
  { k: 'pressure', w: ['homework', 'grade', 'امتحان', 'پڑھائی', 'نتیجہ', 'کام', 'exam', 'exams', 'school', 'college', 'university', 'grades', 'study', 'deadline', 'work', 'job', 'pressure', 'parents expect', 'result'],
    r: ['That’s a lot of pressure to carry. It makes sense it’s weighing on you. Is it the amount of work, or what people expect of you, that feels heaviest?', 'When everything feels like it depends on one result, it’s hard to breathe. What would make this week even slightly more manageable?'],
    chips: [{ label: 'See how stress loops', to: '/loop' }] },
  { k: 'family', w: ['گھر', 'امی', 'ابو', 'والدین', 'family', 'parents', 'mother', 'father', 'mom', 'dad', 'ammi', 'abbu', 'abu', 'brother', 'sister', 'ghar'],
    r: ['Things at home can be some of the hardest to deal with, because you can’t just walk away. What has been happening?', 'It sounds like home hasn’t felt like a safe place to rest lately. How are you managing day to day?'] },
  { k: 'lonely', w: ['اکیلا', 'اکیلی', 'تنہا', 'تنہائی', 'lonely', 'alone', 'no one', 'nobody', 'no friends', 'isolated', 'akela', 'akeli'],
    r: ['Feeling alone with all of this is really painful. I’m glad you’re saying it here. Is there anyone, even one person, who has felt a bit safe to talk to before?', 'Loneliness can make everything else heavier. When did you last feel properly understood by someone?'],
    chips: [{ label: 'Read the community wall', to: '/community' }] },
  { k: 'low', w: ['cried', 'sadness', 'اداس', 'مایوس', 'دکھ', 'رونا', 'sad', 'empty', 'numb', 'hopeless', 'worthless', 'depressed', 'cry', 'crying', 'down', 'udaas', 'pointless'], chips: [{ label: 'Name the feeling', to: '/toolkit', state: { tool: 'feel' } }, { label: 'One sitting, 15 minutes', to: '/sitting' }],
    r: ['That sounds really heavy. Thank you for putting it into words. How long have you been feeling this way?', 'Feeling empty or low like that can be so draining. What has today been like for you?'] },
  { k: 'angry', w: ['anger', 'hated', 'غصہ', 'angry', 'furious', 'rage', 'hate', 'annoyed', 'frustrated', 'gussa'], chips: [{ label: 'Unclench', to: '/toolkit', state: { tool: 'unclench' } }, { label: 'Let it out', to: '/toolkit', state: { route: 'angry' } }],
    r: ['That much anger usually means something important to you has been hurt or ignored. What happened?', 'It makes sense to feel frustrated. You don’t have to tidy it up here. What’s underneath it, do you think?'] },
  { k: 'relationship', w: ['friendships', 'دوست', 'رشتہ', 'محبت', 'breakup', 'broke up', 'girlfriend', 'boyfriend', 'friend', 'friendship', 'relationship', 'left me', 'ignored'],
    r: ['Relationships can hurt more than almost anything. What happened between you?', 'It sounds like someone important let you down. How are you holding up?'] },
  { k: 'better', w: ['شکریہ', 'بہتر', 'better', 'thanks', 'thank you', 'helped', 'calmer', 'okay now', 'shukriya'],
    r: ['I’m really glad it feels a little lighter. What helped most, do you think? It’s worth remembering for next time.', 'That’s good to hear. Be gentle with yourself for the rest of today.'] },
]
const MOOD: [string, string][] = [
  ['fairly calm', 'I’m glad today feels steadier. Is there anything on your mind, even something small, that you’d like to talk through?'],
  ['okay-ish', 'Up and down days can be tiring in their own way. What has been pulling you down, and what has lifted you, even a little?'],
  ['really heavy', 'I’m really glad you reached out on a day like this. You don’t have to explain it neatly. What’s making it so heavy?'],
  ['feels heavy', 'Thank you for telling me. Heavy days are hard to carry. What’s weighing on you most right now?'],
]
const BLACKMAIL = /black\s?mail|\b(?:sent|shared|leaked|posted|showed|spread|has|have|got)\s+(?:all\s+)?my\s+(?:nudes?|naked|private|intimate)|\bmeri\s+(?:\w+\s+)?(?:tasveer\w*|photos?|pics?|video\w*)\s+(?:leak|viral|share|phel|sab ko)|(?:send|bhej\w*)\s+(?:him\s+|her\s+|them\s+)?(?:my\s+)?nudes?|بلیک\s?میل|میری\s+(?:\S+\s+)?(?:تصویر\S*|ویڈیو\S*)\s+(?:لیک|وائرل|پھیلا|شیئر)/iu
const VENT = ['just vent', 'vent', 'let me talk', 'listen']
const GENERIC = ['I’m listening. Can you tell me a bit more about that?', 'That sounds hard. What part of it is weighing on you most?', 'Thank you for sharing that with me. How is that sitting with you right now?', 'Mm. Take your time. What else is on your mind?']

export function openingMessage(): Msg {
  const { name } = nameFor(isNightNow()), other = isNightNow() ? 'By day I’m Kiran, the sun.' : 'After dark I become Mahtab, the moon.'
  return { id: 'hello', from: 'bot', text: `Hi, I’m ${name}. ${other} This is a quiet space to say what’s on your mind. There are no wrong words, and you can stop any time. How are you feeling right now?` }
}

export function localReply(text: string, turns: number, inCrisis: boolean): Msg {
  const t = text.toLowerCase()
  const id = crypto.randomUUID(), roman = isRoman(text), ru = (k: keyof typeof ROMAN_REPLIES) => pick(ROMAN_REPLIES[k])
  if (detectCrisis(text)) {
    return { id, from: 'bot', crisis: true, text: roman ? ru('crisis') : 'I’m really glad you told me, and I’m sorry you’re hurting this much. I’m not able to keep you safe the way a person can, and you deserve real support right now. Please reach out to one of these. Are you safe at this moment?', chips: [{ label: 'Open the I’m not safe page', to: '/safe' }, { label: 'Message someone I trust', to: '/safe' }] }
  }
  if (inCrisis) {
    return { id, from: 'bot', text: roman ? ru('stay') : 'I’m still here with you. Have you been able to reach someone? If not, would you be willing to call one of the numbers above while we keep talking? You don’t have to explain everything, just say you’re not okay.', chips: [{ label: 'I’m safe right now', say: 'I’m safe right now' }, { label: 'Breathe with me', to: '/toolkit' }] }
  }
  if (asksForSex(text)) {
    return { id, from: 'bot', text: roman ? ru('sexual') : 'I can’t talk about that here. If something around it is worrying you, or someone is pressuring you, you can tell me and I’ll listen. How are you feeling today?' }
  }
  // blackmail and leaked pictures, in any of the three ways people write: the full steps and the right helpline, every time
  if (BLACKMAIL.test(text)) {
    const f = matchFaq('someone is blackmailing me with my photos')
    if (f) return { id, from: 'bot', text: roman ? ru('blackmail') : f.a, chips: f.chips, src: f.src }
  }
  // swearing is not told off: it is usually hurt or anger looking for a way out. With anything else to go on, that gets the answer
  if (mostlySwearing(text) && !THEMES.some((th) => has(t, th.w)) && !romanTheme(text)) {
    return { id, from: 'bot', text: roman ? ru('rude') : 'I’ve hidden a few words, but not the feeling behind them. It’s okay to be this angry here. What happened?', chips: THEMES.find((x) => x.k === 'angry')?.chips }
  }
  const ci = t.match(/^right now it feels about (\d+) out of 10(?:, mostly about (.+?))?\.?$/)
  if (ci) {
    const n = +ci[1], about = ci[2] ? ` about ${ci[2].replace(/, ([^,]+)$/, ' and $1')}` : ''
    const text = n >= 7 ? `Thank you for telling me. ${n} out of 10 is a lot to carry${about}. I’m here, and if it gets to feel unsafe, a person on a helpline can help more than I can. What is weighing on you most right now?`
      : n >= 4 ? `Thanks for checking in. Somewhere in the middle${about} can still be tiring. What’s been on your mind?`
      : `I’m glad it feels fairly settled right now. Is there anything${about} you’d like to talk through, even something small?`
    return { id, from: 'bot', text }
  }
  // someone writing Roman Urdu gets Roman Urdu back
  if (roman) {
    const k = romanTheme(text), chips = k === 'grief' ? [{ label: 'Grief and loss', to: '/topics/grief' }] : k === 'habit' ? [{ label: 'When a habit takes over', to: '/topics/habit' }] : THEMES.find((x) => x.k === k)?.chips
    return { id, from: 'bot', text: ru(k ?? 'any') + (turns > 0 && turns % 5 === 0 ? ' Kisi counsellor ya apne kisi bharosay ke insaan se baat karna bhi bohat madad de sakta hai. Kya yeh mumkin lagta hai?' : ''), chips }
  }
  const f = matchFaq(text)
  if (f) return { id, from: 'bot', text: f.a, chips: f.chips, src: f.src }
  const mood = MOOD.find(([k]) => t.includes(k))
  if (mood) return { id, from: 'bot', text: mood[1] }
  if (has(t, VENT)) return { id, from: 'bot', text: 'Of course. I’ll just listen. Let it all out, in whatever order it comes.' }
  const theme = THEMES.find((th) => has(t, th.w))
  let reply = theme ? pick(theme.r) : pick(GENERIC)
  if (turns > 0 && turns % 5 === 0) reply += ' And I want to say: talking to a counsellor or someone you trust could really help with this. Would that feel possible?'
  return { id, from: 'bot', text: reply, chips: theme?.chips }
}

/* ── The AI layer ─────────────────────────────────────── */
export const SYSTEM = `You are the Serene companion, a warm reflective-listening presence on a mental health awareness website for young people in Pakistan.
How you respond:
- Reply in 2 to 4 short sentences. Plain, gentle, everyday language. No lists, no headings, no emoji.
- Listen first. Reflect back what the person said and how it might feel, then ask one open, caring question.
- Match their language: reply in Roman Urdu if they write in Roman Urdu, Urdu script if they use Urdu, otherwise English.
- You are not a therapist, doctor or emergency service. Never diagnose, never give medication or dosage advice.
- Never describe methods of self-harm or suicide, even if asked. If someone mentions wanting to die, harming themselves or not being safe, respond with warmth, encourage them to contact a helpline right now (Rescue 1122, Rozan 0304-111-1741, Taskeen 0316-8275336, or findahelpline.com) and ask if they are safe.
- Avoid toxic positivity ("just stay positive"). Validate, don't fix.
- When it genuinely fits, you may suggest one tool on this site: the Calm Toolkit (breathing, grounding, brain dump, sounds), Daily Shifts (small habits), The Loop (stress, worry and sleep), or Understand (guides). Mention at most one.
- Gently suggest talking to a counsellor, doctor or trusted person when problems sound long-lasting or heavy.
- Swear words reach you hidden, as a letter and dots (b•••). Never guess, repeat or use them, and never tell the person off for them. Answer the feeling underneath.
- Decline sexual or romantic talk kindly in one sentence, then turn back to how they are. If they describe pressure, blackmail or abuse, that is not a request: believe them, say it is not their fault, and point to a helpline.`

type Mode = 'endpoint' | 'claude' | 'local'
type SampleFn = ((input: { role: 'user' | 'assistant'; content: string }[], opts?: { onText?: (e: { text: string }) => void; cache?: boolean; modelTier?: string }) => Promise<{ text: string }>)
let sampleP: Promise<SampleFn | null> | null = null
function getSample(): Promise<SampleFn | null> {
  if (sampleP) return sampleP
  const c = (window as unknown as { claude?: { use: (n: string) => Promise<unknown> } }).claude
  sampleP = c?.use ? Promise.race([c.use('sample') as Promise<SampleFn | null>, new Promise<null>((r) => setTimeout(() => r(null), 10000))]).catch(() => null) : Promise.resolve(null)
  return sampleP
}

export async function aiMode(): Promise<Mode> {
  if (import.meta.env.VITE_COMPANION_ENDPOINT) return 'endpoint'
  return (await getSample()) ? 'claude' : 'local'
}

/** What was answered on the device stays on the device: later messages never carry an earlier crisis, blackmail or sexual message along. */
const stays = (t: string) => detectCrisis(t) || BLACKMAIL.test(t) || asksForSex(t)
const toTurns = (history: Msg[], text: string) => {
  const kept = history.filter((m, i) => m.id !== 'hello' && !m.crisis && !stays(m.text) && !(m.from === 'bot' && history[i - 1]?.from === 'me' && stays(history[i - 1].text)))
  const turns: { role: 'user' | 'assistant'; content: string }[] = []
  for (const m of [...kept, { from: 'me', text } as Msg]) {
    const role = m.from === 'me' ? 'user' as const : 'assistant' as const, last = turns[turns.length - 1]
    if (last?.role === role) last.content += `\n${m.text}`; else turns.push({ role, content: m.text })
  }
  while (turns.length && turns[0].role === 'assistant') turns.shift()
  return turns.slice(-15)
}

/** Reply to the latest message. Crisis checks always run here first, before any model is asked. */
export type CheckIn = { level: number; topics: string[] }
const ctx = (c?: CheckIn | null) => c ? `At the start they said it feels ${c.level} out of 10${c.topics.length ? `, mostly about ${c.topics.join(', ')}` : ''}. Keep that in mind gently; don't repeat it back word for word.\n` : ''

export async function reply(history: Msg[], text: string, inCrisis: boolean, onText?: (t: string) => void, checkin?: CheckIn | null): Promise<Msg & { mode: Mode }> {
  const local = localReply(text, history.filter((m) => m.from === 'me').length, inCrisis)
  // safety and boundaries are answered here, with words a person wrote and checked, never by the model
  if (local.crisis || asksForSex(text) || (BLACKMAIL.test(text) && !inCrisis)) return { ...local, mode: 'local' }
  // private details come out here, on the person's own device, before anything is sent
  const turns = toTurns(history, clean(text).text).map((m) => (m.role === 'user' ? { ...m, content: scrub(m.content) } : m))
  const lang = /[\u0600-\u06ff]/.test(text) ? 'ur' as const : isRoman(text) ? 'roman' as const : 'en' as const
  const endpoint = import.meta.env.VITE_COMPANION_ENDPOINT as string | undefined
  try {
    if (endpoint) {
      // The server only answers signed-in Serene visitors, within daily limits. Over a limit, the scripted companion takes over.
      const token = await accessToken()
      if (token) {
        const headers: Record<string, string> = { 'content-type': 'application/json', authorization: `Bearer ${token}` }
        if (anonKey) headers.apikey = anonKey
        const r = await fetch(endpoint, { method: 'POST', headers, signal: AbortSignal.timeout?.(25000), body: JSON.stringify({ messages: turns, lang, crisis: inCrisis, context: checkin ?? undefined }) })
        if (r.ok) {
          const j = await r.json()
          if (typeof j.reply === 'string' && j.reply.trim() && !problem(j.reply.trim(), lang)) return { ...local, text: clean(j.reply.trim()).text, chips: inCrisis ? local.chips : undefined, mode: 'endpoint' }
        }
      }
    }
    const sample = await getSample()
    if (sample) {
      const framed = [{ role: 'user' as const, content: `${SYSTEM}\n${ctx(checkin)}${inCrisis ? 'The person said earlier that they may not be safe. Keep gently checking on their safety and encouraging them to contact a helpline.\n' : ''}Reply only with your message to the person. The conversation starts now.` },
        { role: 'assistant' as const, content: 'Understood. I’m here to listen.' }, ...turns]
      const r = await sample(framed, { onText: (e) => onText?.(clean(e.text).text), cache: false, modelTier: 'quick' })
      const out = (r.text || '').trim()
      if (out) return { ...local, text: clean(out).text, chips: inCrisis ? local.chips : undefined, mode: 'claude' }
    }
  } catch { /* fall back to the scripted companion */ }
  return { ...local, mode: 'local' }
}
