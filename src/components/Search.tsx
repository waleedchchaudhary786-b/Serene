import { Ico, type IcoName } from './Ico'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useLang } from '../i18n/lang'
import { AnimatePresence, motion } from 'motion/react'
import { useNavigate } from 'react-router-dom'
import { Search as Icon, CornerDownLeft } from 'lucide-react'
import { HELPLINES } from '../data/helplines'
import { SERVICES } from '../data/services'
import { SPACES } from '../services/forum'
import { EXHALE, LIQUID } from '../utils/motion'
import { pauseScroll } from './SmoothScroll'
import { useHelp } from './HelpContext'
import { detectCrisis } from '../utils/safety'
import { romanTerms } from '../utils/roman'

export type Entry = { t: string; sub: string; g: IcoName; to?: string; state?: object; href?: string; kw?: string; act?: 'reset' | 'space' | 'chai'}
export const INDEX: Entry[] = [
  { t: 'Understand', sub: 'Guides to suicidal thoughts, low mood, anxiety and insomnia', g: 'mind', to: '/understand' },
  { t: 'Suicidal thoughts guide', sub: 'Understand · warning signs, the next hour, safety plan', g: 'tunnel', to: '/understand', state: { guide: 'thoughts' }, kw: 'suicide die hopeless warning signs friend safety plan' },
  { t: 'Low mood guide', sub: 'Understand · sadness or depression, the spiral, what helps', g: 'rain', to: '/understand', state: { guide: 'low' }, kw: 'depression depressed sad empty hopeless low mood udaas udasi numb' },
  { t: 'Anxiety guide', sub: 'Understand · body map, panic, what helps', g: 'alarm', to: '/understand', state: { guide: 'anxiety' }, kw: 'panic attack worry nervous heart chest' },
  { t: 'Insomnia guide', sub: 'Understand · bedtime builder, sleep resets', g: 'bed', to: '/understand', state: { guide: 'sleep' }, kw: 'sleep cant sleep night awake bedtime' },
  { t: 'The Loop', sub: 'How stress, worry and poor sleep feed each other', g: 'cycle', to: '/loop', kw: 'cycle quiz week' },
  { t: 'One-minute reset', sub: 'Breathe, ground, one kind line. Sixty seconds.', g: 'timer', act: 'reset', kw: 'calm now panic quick fast minute anxious heart racing' },
  { t: 'One cup of chai', sub: 'Ten minutes to sit out an urge: a smoke, a message, a fight', g: 'coffee', act: 'chai', kw: 'urge craving smoke vape cigarette quit text ex regret impulse anger fight stop myself wait delay' },
  { t: 'Your space', sub: 'Text size, calmer motion, vibration, reminders, your data', g: 'settings', act: 'space', kw: 'settings text size font bigger motion animation vibration haptics reminder notification delete erase export data privacy' },
  { t: 'Calm Toolkit', sub: 'Six tools: breathe, ground, thought check, worry jar, unclench, sounds', g: 'lotus', to: '/toolkit', kw: 'urge craving wave surf calm' },
  { t: 'Breathing exercise', sub: 'Toolkit · cyclic sigh, box, long exhale, slow breathing', g: 'wind', to: '/toolkit', state: { tool: 'breathe' }, kw: 'breathe calm' },
  { t: '5-4-3-2-1 grounding', sub: 'Toolkit · come back to the room', g: 'roots', to: '/toolkit', state: { tool: 'ground' }, kw: 'panic senses present' },
  { t: 'I’m not safe right now', sub: 'One calm page: emergency numbers, your people, your plan', g: 'help', to: '/safe', kw: 'suicide suicidal kill myself end my life hurt myself self harm danger emergency crisis unsafe die' },
  { t: 'Mood and worry check', sub: 'Private two-minute check-in · PHQ-9 and GAD-7', g: 'checkin', to: '/check', kw: 'test quiz check am i depressed anxiety depression screening phq gad self assessment' },
  { t: 'Talking with family', sub: 'Words for Ammi and Abbu, myths and what is true', g: 'family', to: '/family', kw: 'parents family ammi abbu tell mum dad nazar jadoo stigma log kya kahenge message' },
  { t: 'Worried about someone', sub: 'Five steps to help a friend or family member', g: 'support', to: '/someone', kw: 'friend family brother sister child parent help someone suicidal what to say ask' },
  { t: 'Thought check', sub: 'Toolkit · catch it, check it, change it', g: 'thought', to: '/toolkit', state: { tool: 'thought' }, kw: 'negative thoughts reframe cbt thinking traps overthinking' },
  { t: 'Name it (feelings wheel)', sub: 'Toolkit · not sure what you feel? Start here', g: 'happy', to: '/toolkit', state: { tool: 'feel' }, kw: 'emotion feeling wheel sad angry numb ashamed label' },
  { t: 'Worry jar', sub: 'Toolkit · park worries for a set worry time', g: 'jar', to: '/toolkit', state: { tool: 'worry' }, kw: 'worry anxious overthinking later postpone' },
  { t: 'Can’t sleep', sub: 'Toolkit route · breathe, unclench, sounds', g: 'asleep', to: '/toolkit', state: { route: 'sleep' }, kw: 'insomnia awake night' },
  { t: 'Panicking', sub: 'Toolkit route · breathe, then ground', g: 'panic', to: '/toolkit', state: { route: 'panic' }, kw: 'panic attack heart racing cant breathe' },
  { t: 'Angry', sub: 'Toolkit route · unclench, breathe, release', g: 'angry', to: '/toolkit', state: { route: 'angry' }, kw: 'anger rage furious' },
  { t: 'Numb', sub: 'Toolkit route · ground, then unclench', g: 'numb', to: '/toolkit', state: { route: 'numb' }, kw: 'empty flat nothing disconnected' },
  { t: 'Spiralling', sub: 'Toolkit route · worry jar, thought check', g: 'spiral', to: '/toolkit', state: { route: 'spiral' }, kw: 'overthinking racing thoughts spiral' },
  { t: 'Untangle a problem', sub: 'Toolkit · one problem, a few ideas, one next step', g: 'tangle', to: '/toolkit', state: { tool: 'untangle' }, kw: 'problem solving stuck decision money exam plan masla' },
  { t: 'Kinder words', sub: 'Toolkit · talk to yourself like a friend', g: 'kind', to: '/toolkit', state: { tool: 'kind' }, kw: 'self compassion hate myself failure critic guilt shame kind' },
  { t: 'Practise a hard conversation', sub: 'Worried about someone · try the words before you need them', g: 'vent', to: '/someone', kw: 'friend suicide ask talk practise what to say' },
  { t: 'If-then plan', sub: 'Daily Shifts · tie one small habit to something you already do', g: 'plan', to: '/lifestyle', kw: 'habit plan routine motivation' },
  { t: 'Brain dump', sub: 'Toolkit · write it out and let it go', g: 'write', to: '/toolkit', state: { tool: 'release' }, kw: 'racing thoughts write' },
  { t: 'Muscle relaxation', sub: 'Toolkit · tense, then let go', g: 'shoulders', to: '/toolkit', state: { tool: 'unclench' }, kw: 'tension body pmr scan relax' },
  { t: 'Sounds and bedtime stories', sub: 'Toolkit · rain, waves, deep hum, three slow stories, sleep timer', g: 'sound', to: '/toolkit', state: { tool: 'sound' }, kw: 'noise music sleep story kahani train rain boat bedtime' },
  { t: 'Hope box', sub: 'Your mirror · reasons, people and memories', g: 'hope', to: '/mirror#hope', kw: 'reasons live hope' },
  { t: 'One sitting', sub: 'Fifteen quiet minutes to feel a little lighter, and one small plan', g: 'quarter', to: '/sitting', kw: 'low mood fifteen minutes plan single session motivation stuck' },
  { t: 'Your first visit', sub: 'Who does what, questions to ask, and a note to take', g: 'care', to: '/care', kw: 'therapist psychiatrist psychologist doctor appointment first session what to say register pmdc fee note' },
  { t: 'Deeper guides', sub: 'Grief, trauma, OCD, anger, voices, caring for someone and more', g: 'book', to: '/topics', kw: 'topics guides more' },
  { t: 'Grief and loss', sub: 'Deeper guide · when someone, or something, is gone', g: 'loss', to: '/topics/grief', kw: 'death died bereavement breakup loss miss ghum' },
  { t: 'After something frightening', sub: 'Deeper guide · flashbacks, nightmares, being on guard', g: 'shock', to: '/topics/trauma', kw: 'trauma ptsd flashback nightmare accident assault abuse flood violence' },
  { t: 'Thoughts that get stuck', sub: 'Deeper guide · OCD and waswas', g: 'repeat', to: '/topics/ocd', kw: 'ocd waswas washing checking intrusive obsessive wudu' },
  { t: 'After a baby', sub: 'Deeper guide · low mood in pregnancy and the first year', g: 'baby', to: '/topics/baby', kw: 'postnatal postpartum depression mother pregnant baby blues' },
  { t: 'Blackmail and harassment online', sub: 'Deeper guide · what to do, and who to call', g: 'phonealert', to: '/topics/online', kw: 'blackmail photos leaked nudes fake account deepfake cyber harassment nccia fia bully' },
  { t: 'Food and body worries', sub: 'Deeper guide · when eating fills your mind', g: 'food', to: '/topics/food', kw: 'eating disorder anorexia bulimia binge body image' },
  { t: 'Men who carry it quietly', sub: 'Deeper guide · when low mood looks like anger', g: 'men', to: '/topics/men', kw: 'men man boys mard anger husband father brother' },
  { t: 'Far from home', sub: 'Deeper guide · hostels, new cities, working abroad', g: 'away', to: '/topics/away', kw: 'homesick hostel abroad overseas university lonely pardes' },
  { t: 'When a habit takes over', sub: 'Deeper guide · vapes, pills, charas, ice, alcohol', g: 'habit', to: '/topics/habit', kw: 'addiction drugs smoking vape nasha ice charas alcohol pills rehab' },
  { t: 'Anger that flares up', sub: 'Deeper guide · shouting, breaking things, regret after', g: 'flame', to: '/topics/anger', kw: 'anger angry rage temper shout hit gussa ghussa fight violent' },
  { t: 'When the world feels different', sub: 'Deeper guide · voices, or fears others don’t share', g: 'mind', to: '/topics/real', kw: 'psychosis schizophrenia bipolar hearing voices jinn saya jadoo paranoid paranoia delusion hallucination watching me' },
  { t: 'When you are the carer', sub: 'Deeper guide · looking after someone ill', g: 'giving', to: '/topics/carer', kw: 'caregiver carer looking after parent mother father sick burnout tired hospital' },
  { t: 'Forward something kinder', sub: 'Worried about someone · a picture for the family group', g: 'photo', to: '/someone#forward', kw: 'whatsapp card picture good morning forward share status message image' },
  { t: 'Programs', sub: 'A small step each day for exams, Ramadan and results', g: 'calendar', to: '/programs', kw: 'exam ramadan results matric fsc' },
  { t: 'Your mirror', sub: 'Patterns in your days, and your hope box', g: 'mirror', to: '/mirror', kw: 'patterns recap mood insight' },
  { t: 'Your progress', sub: 'Your garden, streak and badges', g: 'pot', to: '/progress', kw: 'garden streak badges points flame' },
  { t: 'Daily Shifts', sub: 'Small habits for however much energy you have', g: 'sprout', to: '/lifestyle', kw: 'habits energy journal mood' },
  { t: 'Daily check-in', sub: 'Daily Shifts · mood and sleep journal', g: 'journal', to: '/lifestyle', kw: 'journal mood track' },
  { t: 'Community forum', sub: 'Threads, replies and support', g: 'people', to: '/community', kw: 'forum post talk people' },
  ...SPACES.map((s) => ({ t: s.t, sub: `Forum space · ${s.d}`, g: s.g, to: '/community' })),
  { t: 'Support companion', sub: 'Talk about how you feel', g: 'kiran', to: '/companion', kw: 'chat ai talk bot' },
  { t: 'All helplines', sub: 'Free, confidential support', g: 'call', to: '/helplines', kw: 'call help number crisis' },
  ...HELPLINES.map((h) => ({ t: h.name, sub: `${h.phone ?? 'findahelpline.com'} · ${h.hours}`, g: 'phone' as const, href: h.tel ? `tel:${h.tel}` : h.url, kw: 'call helpline crisis' })),
  ...SERVICES.map((v) => ({ t: v.name, sub: `${v.city} · ${v.phone ?? v.address ?? 'website'}`, g: 'hospital' as const, to: '/helplines', kw: `${v.city} hospital psychiatrist psychologist therapist clinic near me care` })),
  { t: 'Our sources', sub: 'Where our advice comes from', g: 'sources', to: '/evidence', kw: 'research evidence' },
  { t: 'About & safety policy', sub: 'What Serene is and isn’t', g: 'info', to: '/about' },
  { t: 'Privacy policy', sub: 'What Serene stores and where', g: 'lock', to: '/privacy' },
]

export function SearchPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { lang, t } = useLang()
  const [q, setQ] = useState('')
  const [i, setI] = useState(0)
  const nav = useNavigate()
  const help = useHelp()
  const input = useRef<HTMLInputElement>(null)
  const res = useMemo(() => {
    const n = q.trim().toLowerCase()
    if (!n) return INDEX.slice(0, 8)
    // Words that sound like a crisis always bring the safe page and the helplines to the top.
    if (detectCrisis(n)) return [...INDEX.filter((e) => e.to === '/safe' || e.to === '/helplines' || e.to === '/someone')]
    const COMMON = new Set('i im i’m a an the my me to of and or is am are do dont don’t cant can’t how what why when for in on it with feel feeling about need want get so very hai hain nahi mujhe mera meri ka ki ke ko se aur bohat ho raha rahi'.split(' '))
    const words = n.split(/\s+/), key = words.filter((w) => !COMMON.has(w)), ru = romanTerms(n)
    return INDEX.map((e) => {
      const hay = `${e.t} ${e.sub} ${e.kw ?? ''} ${lang === 'ur' ? `${t(e.t)} ${t(e.sub)} ${e.kw ? t(e.kw) : ''}` : ''}`.toLowerCase()
      const title = `${e.t} ${lang === 'ur' ? t(e.t) : ''}`.toLowerCase()
      const score = title.startsWith(n) ? 3 : title.includes(n) ? 2 : words.every((w) => hay.includes(w)) ? 1 : ru?.every((w) => hay.includes(w)) ? 0.9 : ru?.some((w) => hay.includes(w)) ? 0.6 : key.length > 1 ? 0.5 * key.filter((w) => w.length > 3 && hay.includes(w)).length / key.length : 0
      return { e, score: score && score + 0.15 * key.filter((w) => w.length > 3 && `${title} ${(e.kw ?? '').toLowerCase()}`.split(/[^\p{L}\p{N}]+/u).includes(w)).length }
    }).filter((x) => x.score).sort((a, b) => b.score - a.score).map((x) => x.e).slice(0, 10)
  }, [q])
  useEffect(() => { setI(0) }, [q])
  useEffect(() => { if (!open) return; setQ(''); setTimeout(() => input.current?.focus(), 50); pauseScroll(true); return () => pauseScroll(false) }, [open])
  const go = (e: Entry) => { onClose(); if (e.act) { setTimeout(e.act === 'reset' ? help.reset : e.act === 'chai' ? help.chai : help.space, 250); return } if (e.href) { location.href = e.href; return } nav(e.to!, { state: e.state }) }
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[75] flex items-start justify-center px-4 pt-[12vh]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-[#070a09]/45 backdrop-blur-sm" onClick={onClose} />
          <motion.div role="dialog" aria-modal="true" aria-label="Search" data-lenis-prevent initial={{ y: -20, scale: 0.97, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} exit={{ y: -10, opacity: 0 }}
            transition={{ duration: 0.4, ease: EXHALE }} className="relative w-full max-w-[38rem] overflow-hidden rounded-[1.75rem] border border-line bg-bg shadow-[0_40px_80px_-40px_rgba(0,0,0,0.6)]">
            <div className="flex items-center gap-3 border-b border-line px-5">
              <Icon size={18} className="text-muted" />
              <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a guide, tool or helpline…" aria-label="Search"
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown') { e.preventDefault(); setI((x) => Math.min(res.length - 1, x + 1)) }
                  if (e.key === 'ArrowUp') { e.preventDefault(); setI((x) => Math.max(0, x - 1)) }
                  if (e.key === 'Enter' && res[i]) go(res[i])
                  if (e.key === 'Escape') onClose()
                }}
                className="h-16 flex-1 bg-transparent text-[1.1rem] placeholder:text-muted/70 focus:outline-none" />
              <kbd className="rounded-md border border-line px-2 py-0.5 font-mono text-[0.7rem] text-muted">esc</kbd>
            </div>
            <ul className="max-h-[55vh] overflow-y-auto p-2">
              {res.length === 0 && <li className="px-4 py-8 text-center text-muted">Nothing found. Try “sleep”, “panic” or “helpline”.</li>}
              {res.map((e, k) => (
                <li key={e.t + k}>
                  <button onMouseEnter={() => setI(k)} onClick={() => go(e)} className="relative flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-start">
                    {k === i && <motion.span layoutId="sr" className="absolute inset-0 rounded-2xl bg-surface" transition={LIQUID} />}
                    <span className="relative grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line text-accent"><Ico n={e.g} size={17} /></span>
                    <span className="relative flex-1"><span className="block font-semibold">{e.t}</span><span className="block text-[0.85rem] text-muted">{e.sub}</span></span>
                    {k === i && <CornerDownLeft size={15} className="relative text-muted" />}
                  </button>
                </li>
              ))}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/** Ctrl/Cmd+K or "/" opens search from anywhere. */
// the button and the keyboard shortcut live in SearchButton.tsx so the search index loads only when it is first opened
export { SearchButton, useSearchShortcut } from './SearchButton'
