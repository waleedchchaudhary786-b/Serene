import type { ReactNode } from 'react'
import {
  Angry, Apple, Armchair, Baby, BatteryFull, BatteryLow, BatteryMedium, BedDouble, BellRing, BookOpen, Brain, CalendarCheck, CalendarDays, CalendarHeart, Cigarette, CircleQuestionMark, CloudRain, Coffee, Compass, Dices,
  DoorOpen, Ear, FileBadge, FilePen, FileSearch, FileText, Flame, Frown, GraduationCap, HandHeart, Headphones, Heart, HeartCrack, HeartHandshake, HeartPulse, Hospital, HouseHeart, Image, Info, LayoutGrid, LifeBuoy, Lightbulb, ListChecks, Lock, Luggage,
  Mars, Meh, MessageCircleHeart, MessageCircleQuestionMark, NotebookPen, Palette, PencilLine, Phone, PhoneCall, Pill, Quote, Repeat, Settings2, ShieldCheck, Smartphone, Smile, Speech, Sprout, Star, Stethoscope, Sunrise, SunDim, Timer,
  TriangleAlert, Unlink, UsersRound, Utensils, Waves, Wind, WineOff, Zap, type LucideIcon,
} from 'lucide-react'

/* One icon for each subject on Serene, chosen so the picture alone says what it is. Two rules: an icon shows the thing itself
   (a jar for the worry jar, a stethoscope for a first visit), and one subject keeps one icon everywhere it appears.
   Most come from Lucide. The ones below are drawn for this site, on the same 24 grid and with the same line. */

const face = <circle cx="12" cy="12" r="9" />
const DRAWN = {
  /** Calm, and the toolkit: the water lily from its card. */
  lotus: <><path d="M12 18.500c-3.4-2.8-3.7-7.4 0-12 3.7 4.6 3.4 9.2 0 12Z" /><path d="M9.2 11.600C7.8 10.3 6 9.7 3.9 9.900c.3 5.3 3.3 8.5 8.1 8.6 4.8-.1 7.8-3.3 8.1-8.6-2.1-.2-3.9.4-5.3 1.7" /><path d="M6 21.500h12" /></>,
  /** The Loop, as its page draws it: three things in a ring, each leading to the next. */
  cycle: <>{[0, 120, 240].map((r) => <g key={r} transform={`rotate(${r} 12 12.8)`}><circle cx="12" cy="4.6" r="2.5" /><path d="M16.2 5.8a8.2 8.2 0 0 1 3.9 6" /></g>)}<path d="m17.7 10.6 2.5 1.7 1.5-2.6" /></>,
  jar: <><path d="M7.5 2.800h9v3.400h-9Z" /><path d="M8.3 6.200c-2.1 1-3.3 2.8-3.3 5V18a3.2 3.2 0 0 0 3.2 3.200h7.600A3.2 3.2 0 0 0 19 18v-6.800c0-2.2-1.2-4-3.3-5" /><path d="m8.7 13.9 5.2-1.5 1.2 4.2-5.2 1.500Z" /></>,
  mirror: <><ellipse cx="12" cy="8.8" rx="5.8" ry="6.6" /><path d="M12 15.400v6.100M9.5 21.500h5M9.3 8.300c.2-1.7 1-2.8 2.4-3.3" /></>,
  lantern: <><path d="M12 1.800v2.400M8.7 4.200h6.600M8.7 4.200c-3.4 3.3-3.4 9.3 0 12.600h6.600c3.4-3.3 3.4-9.3 0-12.600M6.5 8.200h11M6.5 12.800h11M12 16.800v5M10 19.400v1.600M14 19.400v1.6" /></>,
  /** Grounding: a tree, and the roots that hold it. */
  roots: <><path d="M12 2.500a4.9 4.9 0 0 1 4.7 6.200A3.4 3.4 0 0 1 15 15H9a3.4 3.4 0 0 1-1.7-6.300A4.9 4.9 0 0 1 12 2.500Z" transform="translate(0 -.4) scale(1 .9)" /><path d="M12 8.500v8M3.5 16.500h17M12 16.500c0 2.4-1.6 3.7-4.8 4.700M12 16.500c0 2.4 1.6 3.7 4.8 4.700M12 16.500v5" /></>,
  thought: <><path d="M7.4 15.200a4.1 4.1 0 0 1-.7-8.1 5.4 5.4 0 0 1 10.2-1.3 4.8 4.8 0 0 1 .3 9.400Z" /><path d="m9.3 10 2.1 2.1 3.6-4" /><circle cx="7.5" cy="18.5" r="1.2" /><circle cx="4.7" cy="21" r=".7" /></>,
  /** Untangling: a knot that runs out into one straight line. */
  tangle: <><path d="M4.5 13.5c-3-3.5 0-9 4.5-8.300 4.300.7 5.5 6.300 2.300 8.800-3 2.300-7.300-.3-6.300-3.700 1-3.5 6-4.5 8.700-1.900 2.700 2.700 1.5 7.300-2 8.600-2.700 1-5-.7-4.600-3 .5-3 5-3.300 7.400-1.300 1.800 1.5 3 2.300 6 2.300"/><path d="m18.5 12.600 2.400 2.400-2.400 2.400" /></>,
  spiral: <path d="M12.2 12.200c.6-1.1 2.3-.9 2.7.4.6 2-1.1 3.8-3.2 3.6-2.7-.2-4.3-2.9-3.6-5.5.8-3 4-4.6 6.9-3.7 3.6 1.1 5.3 5 4.1 8.5-1.4 4.1-5.9 6-9.9 4.6-4.4-1.5-6.5-6.3-5.1-10.7" />,
  /** Unclench: shoulders coming down. */
  shoulders: <><circle cx="12" cy="6" r="3.2" /><path d="M5.5 21c0-5.2 2.3-8.3 6.5-8.300s6.5 3.1 6.5 8.300M3 6.500v6M1.3 10.9 3 12.600l1.7-1.700M21 6.500v6M19.3 10.900l1.7 1.7 1.7-1.7" /></>,
  /** Heavy thoughts: a tunnel, with the way out in it. */
  tunnel: <><path d="M3 20.5v-8a9 9 0 0 1 18 0v8M1.5 20.5h21" /><path d="M8.300 20.5a3.700 3.700 0 0 1 7.400 0M12 11.800v2M6.800 14.300l1.400 1.300M17.200 14.300l-1.400 1.300" /></>,
  /** The companion's own face. */
  kiran: <><circle cx="12" cy="12" r="5.4" /><path d="M10.2 11v.7M13.8 11v.7M10 13.700c1.1 1 2.9 1 4 0" />{Array.from({ length: 8 }, (_, k) => <path key={k} d="M12 1.800v2" transform={`rotate(${k * 45} 12 12)`} />)}</>,
  /** One sitting: a quarter of an hour. */
  quarter: <>{face}<path d="M12 12V5.500a6.5 6.5 0 0 1 6.5 6.500Z" fill="currentColor" /></>,
  checkin: <><path d="M9 4.200H7a2 2 0 0 0-2 2V19a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V6.200a2 2 0 0 0-2-2h-2" /><rect x="9" y="2.5" width="6" height="3.5" rx="1" /><path d="M9.7 11v.8M14.3 11v.8M9 14.800c1.6 1.7 4.4 1.7 6 0" /></>,
  pot: <><path d="M7 15.500h10L15.8 21.500H8.200ZM12 15.500V9" /><path d="M12 13.300c-.6-2.6-2.5-3.7-5.2-3.5.2 2.6 2.2 3.9 5.2 3.500ZM12 12.300c.6-2.3 2.3-3.3 4.7-3.1-.2 2.3-2 3.5-4.7 3.100Z" /><circle cx="12" cy="5.8" r="3" /></>,
  asleep: <><path d="M10.8 5.200a8 8 0 1 0 9.3 10.3 6.9 6.9 0 0 1-9.3-10.300Z" /><path d="M15.2 3h5l-5 5.600h5" /></>,
  scared: <>{face}<circle cx="8.8" cy="10" r="1.5" /><circle cx="15.2" cy="10" r="1.5" /><path d="m7.6 16.3 1.5-1.4 1.5 1.4 1.4-1.4 1.5 1.4 1.5-1.4 1.4 1.4" /></>,
  ashamed: <>{face}<path d="M7.3 10.200c.8 1 2.3 1 3.1 0M13.6 10.200c.8 1 2.3 1 3.1 0M10 16.200h4M6.3 13.500h1.500M16.2 13.500h1.5" /></>,
  /** Faith: prayer beads. */
  beads: <><circle cx="12.0" cy="15.6" r="1.35" /><circle cx="7.8" cy="14.1" r="1.35" /><circle cx="5.5" cy="10.1" r="1.35" /><circle cx="6.3" cy="5.7" r="1.35" /><circle cx="9.7" cy="2.8" r="1.35" /><circle cx="14.3" cy="2.8" r="1.35" /><circle cx="17.7" cy="5.7" r="1.35" /><circle cx="18.5" cy="10.1" r="1.35" /><circle cx="16.2" cy="14.1" r="1.35" /><path d="M12 17v2.3M10.5 22l1.5-2.7 1.5 2.7" /></>,
  ramadan: <><path d="M11.6 3.6a8.9 8.9 0 1 0 8.6 12.3A7.6 7.6 0 0 1 11.6 3.6Z" /><path d="M17.20 4.00 L18.05 6.23 L20.43 6.35 L18.58 7.85 L19.20 10.15 L17.20 8.85 L15.20 10.15 L15.82 7.85 L13.97 6.35 L16.35 6.23Z" /></>,
  stones: <><ellipse cx="12" cy="18.5" rx="8" ry="2.9" /><ellipse cx="12" cy="12.7" rx="5.8" ry="2.7" /><ellipse cx="12" cy="7.3" rx="3.7" ry="2.4" /></>,
  hope: <><path d="M4 12.500h16v7a1.5 1.5 0 0 1-1.5 1.500h-13A1.5 1.5 0 0 1 4 19.500ZM4 12.5 2.3 9.300M20 12.500l1.7-3.2" /><path d="M12 9.900C9.3 8 8 6.6 8 4.900a2.1 2.1 0 0 1 4-1 2.1 2.1 0 0 1 4 1c0 1.7-1.3 3.1-4 5Z" /></>,
  phonealert: <><rect x="6" y="2.5" width="12" height="19" rx="2.5" /><path d="M12 7v6M12 16.700v.1" /></>,
  phoneoff: <><path d="M17 12.800V5a2.5 2.5 0 0 0-2.5-2.500h-5c-.8 0-1.5.4-2 1M7 7.500V19a2.5 2.5 0 0 0 2.5 2.500h5c1.3 0 2.3-.9 2.5-2.200M3.5 4l17 17" /></>,
} satisfies Record<string, ReactNode>

const LINE = {
  mind: Brain, sprout: Sprout, people: UsersRound, book: BookOpen, calendar: CalendarCheck, week: CalendarDays, family: HouseHeart, support: HeartHandshake, care: Stethoscope, call: PhoneCall, phone: Phone, sources: FileSearch, info: Info, lock: Lock,
  help: LifeBuoy, timer: Timer, wind: Wind, sound: Headphones, kind: MessageCircleHeart, write: PencilLine, journal: NotebookPen, panic: HeartPulse, angry: Angry, numb: Meh, sad: Frown, happy: Smile, rain: CloudRain, alarm: BellRing, bed: BedDouble,
  loss: HeartCrack, shock: Zap, repeat: Repeat, baby: Baby, food: Utensils, men: Mars, away: Luggage, habit: Cigarette, study: GraduationCap, exam: FilePen, results: FileBadge, plan: ListChecks, question: CircleQuestionMark, hospital: Hospital,
  all: LayoutGrid, idea: Lightbulb, weekly: CalendarHeart, vent: Speech, heart: Heart, make: Palette, body: Apple, giving: HandHeart, play: Dices, ask: MessageCircleQuestionMark, listen: Ear, shield: ShieldCheck, morning: Sunrise, photo: Image, quote: Quote,
  pill: Pill, coffee: Coffee, nodrink: WineOff, dim: SunDim, low: BatteryLow, half: BatteryMedium, full: BatteryFull, corner: Armchair, rooms: DoorOpen, breakpoint: Unlink, compass: Compass, flame: Flame, warning: TriangleAlert, doc: FileText, device: Smartphone,
  waves: Waves, settings: Settings2, star: Star,
} satisfies Record<string, LucideIcon>

export type IcoName = keyof typeof DRAWN | keyof typeof LINE

/** `lead` leaves a little room after it, for an icon that opens a line of text. Its size follows the text unless `size` is given. */
export function Ico({ n, size = '1.2em', lead = false, className = '', stroke = 1.75 }: { n: IcoName; size?: number | string; lead?: boolean; className?: string; stroke?: number }) {
  const cls = `ico ${lead ? 'ico-lead' : ''} ${className}`
  if (n in LINE) { const L = LINE[n as keyof typeof LINE]; return <L size={size} strokeWidth={stroke} aria-hidden="true" className={cls} /> }
  return <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={cls}>{DRAWN[n as keyof typeof DRAWN]}</svg>
}

/** The icon of each place, by its address. */
export const PLACE_ICON: Record<string, IcoName> = {
  '/understand': 'mind', '/loop': 'cycle', '/toolkit': 'lotus', '/lifestyle': 'sprout', '/community': 'people', '/companion': 'kiran', '/topics': 'book', '/articles': 'write', '/sitting': 'quarter', '/programs': 'calendar', '/check': 'checkin',
  '/family': 'family', '/someone': 'support', '/care': 'care', '/helplines': 'call', '/mirror': 'mirror', '/progress': 'pot', '/safe': 'help', '/evidence': 'sources', '/about': 'info', '/privacy': 'lock',
}
