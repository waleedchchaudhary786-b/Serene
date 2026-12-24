import type { IcoName } from '../components/Ico'
/* Programs: a small step each day for the times of year that weigh most on people in Pakistan.
   One step opens each day, so there is always something waiting tomorrow. Nothing here replaces care from a professional. */

export type Tool = 'breathe' | 'ground' | 'feel' | 'thought' | 'worry' | 'release' | 'unclench' | 'sound'
export type Try = { t: string; to?: string; tool?: Tool; reset?: boolean }
export type Step = { t: string; why: string; do: string[]; try?: Try }
export type ProgramId = 'exams' | 'ramadan' | 'results'
export type Program = {
  id: ProgramId; title: string; accent: string; glyph: IcoName; colour: string
  short: string; long: string; who: string
  steps: Step[]
  /** windows when it is offered first, as [month, day] to [month, day] (months 1 to 12) */
  seasons?: [[number, number], [number, number]][]
  safety?: string
  /** who it is for, how it is built, and roughly how long a step takes */
  forWho: string[]; based: string; src: string[]; mins: number; bg: string; fg: string
}

export const PROGRAMS: Program[] = [
  {
    id: 'exams', title: 'Exam', accent: 'calm', glyph: 'exam', colour: '#b04a2e',
    short: 'Two weeks of small steps for exam season.',
    long: 'For Matric, FSc, O and A levels, IB, entry tests and university papers. One small step a day to keep your mind steady while you study, sleep and sit the papers.',
    who: 'Board and Cambridge exam seasons',
    seasons: [[[2, 15], [6, 15]], [[9, 25], [11, 25]]],
    bg: '#e9b48c', fg: '#1d2320', mins: 5,
    forWho: ['Students with board, Cambridge, IB or university exams', 'Anyone preparing for an entry test', 'Parents who want to support without adding pressure'],
    based: 'Built from the two study techniques a large review rated highest, testing yourself and spreading study out, with sleep and simple steps from cognitive behavioural therapy for anxious thoughts.', src: ['studyTech', 'cdcSleep', 'reframe', 'slowBreath'],
    steps: [
      { t: 'Put it all in one place', why: 'Exams feel biggest when they float around in your head. On paper they become a list you can work through.', do: ['Write every paper and its date on one page.', 'Circle only the next one. That is the only one for today.', 'Put the page somewhere you can see it.'], try: { t: 'Park extra worries in the worry jar', tool: 'worry' } },
      { t: 'Study in short blocks', why: 'Short blocks are easier to start, and spreading study out works better than one long sitting.', do: ['Set a timer for 25 minutes and study one topic.', 'Take a 5 minute break away from your phone.', 'Do three blocks today. That is enough.'] },
      { t: 'Breathe before you open the book', why: 'A long breath out tells your body it is safe. It is easier to take things in when you are not on alert.', do: ['Before each block, take three slow breaths, longer out than in.', 'Notice your shoulders and let them drop.'], try: { t: 'One-minute reset', reset: true } },
      { t: 'Sleep is part of revision', why: 'Your brain sorts and stores what you learned while you sleep. An all-nighter costs more than it gives.', do: ['Pick a wake-up time and keep it every day, even on weekends.', 'Stop studying an hour before bed.', 'Phone in another room tonight.'], try: { t: 'Log last night’s sleep', to: '/lifestyle' } },
      { t: 'Catch the “I’ll fail” thought', why: 'Exam stress talks in absolutes. Checking the thought against the facts takes away some of its weight.', do: ['Write down the worst thought you had today.', 'Ask what a calm friend would say back to it.', 'Write a kinder, truer version underneath.'], try: { t: 'Try the thought check', tool: 'thought' } },
      { t: 'Move for ten minutes', why: 'Even a short walk lowers stress and clears your head. It is time well spent, not time lost.', do: ['Walk for ten minutes, outside if you can.', 'Leave the notes at home.', 'Notice three things you can see on the way.'] },
      { t: 'Look back at your week', why: 'Pressure hides how much you have already done. Seeing it helps you keep going.', do: ['Write three things you got done this week, however small.', 'Tell one person how it is going, honestly.', 'Plan one easy evening this week.'], try: { t: 'Write in your journal', to: '/lifestyle' } },
      { t: 'Mute the comparison', why: 'Group chats full of “I’ve done ten past papers” make everyone feel behind. Everyone studies differently.', do: ['Mute class groups during study blocks.', 'Measure today against your own yesterday, not someone else’s today.'] },
      { t: 'Practise like the real thing', why: 'Testing yourself is one of the strongest ways to learn. Doing it calmly also makes the real exam feel familiar.', do: ['Do one past paper question under time.', 'Mark it, then note one thing to fix.', 'Take a breath before you look at the next one.'] },
      { t: 'Fuel, not just tea', why: 'Skipped meals and late caffeine make anxiety louder. Steady food and water keep your energy level.', do: ['Eat three proper meals today.', 'Keep a bottle of water by your books.', 'No tea, coffee or energy drinks after about 2 pm.'] },
      { t: 'Talk about the pressure at home', why: 'Parents often push because they worry. Telling them how it feels can soften things for both of you.', do: ['Pick a calm moment, not right after a result or an argument.', 'Start with “I’m trying my best, and I need you to know it’s been hard.”', 'Ask for one thing that would help.'], try: { t: 'Words for talking with family', to: '/family' } },
      { t: 'The night before', why: 'You do not need to learn more tonight. You need to arrive rested.', do: ['Pack your bag, pens, ID and water now.', 'Light review only, then stop an hour before bed.', 'If your mind races, write the worries down and close the notebook.'], try: { t: 'Unclench to settle', tool: 'unclench' } },
      { t: 'If your mind goes blank', why: 'A blank is often nerves, not a lost memory. It usually eases if you give it a moment.', do: ['Put the pen down and take three slow breaths.', 'Skip to a question you can answer and come back later.', 'Write anything you know about the topic to get started.'], try: { t: 'Practise grounding now', tool: 'ground' } },
      { t: 'After the paper', why: 'Going over every answer with friends only feeds the worry. That paper is done.', do: ['Skip the answer comparisons today.', 'Do one kind thing for yourself.', 'Remember that you are much more than a result.'] },
    ],
  },
  {
    id: 'ramadan', title: 'Ramadan', accent: 'with care', glyph: 'ramadan', colour: '#1d2b45',
    short: 'Ten gentle steps through the holy month.',
    long: 'Fasting changes your sleep, energy and mood. These steps help you look after your mind through the month, at a pace that fits around sehri, iftar and taraweeh.',
    who: 'The month of Ramadan',
    bg: '#1d2b45', fg: '#eef2fb', mins: 5,
    forWho: ['Anyone fasting who wants to look after their mind too', 'People who cannot fast this year and feel left out', 'Anyone for whom this month brings up grief or loneliness'],
    based: 'Built around what fasting does to sleep, blood sugar and mood, with small steps for rest, connection and gratitude. If you take medicine, your doctor’s advice comes first.', src: ['healthGovSleep', 'nhs5steps', 'antidep'],
    steps: [
      { t: 'A gentle intention', why: 'A month of perfect plans often ends in guilt. One small intention is easier to keep.', do: ['Choose one thing you want from this month, for your heart or your home.', 'Write it down in a single line.', 'Let the rest be a bonus.'], try: { t: 'Write it in your journal', to: '/lifestyle' } },
      { t: 'Sleep around sehri', why: 'Broken sleep is the hardest part of Ramadan for many people, and tiredness makes everything feel heavier.', do: ['Keep the same bedtime and sehri alarm each night.', 'If you can, take a short nap of about 20 minutes after zuhr.', 'Dim screens after taraweeh.'], try: { t: 'Log last night’s sleep', to: '/lifestyle' } },
      { t: 'Iftar without the crash', why: 'A big rush of food after a long fast can leave you sluggish and low. Starting slowly helps.', do: ['Open with water and a date, then pause for a few minutes.', 'Eat slowly and stop before you feel stuffed.', 'Drink water through the evening, not all at once.'] },
      { t: 'When hunger turns to irritation', why: 'Low blood sugar makes anyone short-tempered. It is your body, not a flaw in you.', do: ['When you feel a snap coming, take one long breath out first.', 'Say “give me a minute” and step away if you need to.'], try: { t: 'One-minute reset', reset: true } },
      { t: 'If you cannot fast', why: 'Illness, periods, pregnancy and some treatments mean not fasting, and that is allowed. Your worth is not measured by it.', do: ['If you take medicine for your mental health, ask your doctor before changing when you take it.', 'Find another way to take part, like giving, reading or helping at iftar.', 'Let go of other people’s comments where you can.'] },
      { t: 'Check on someone alone', why: 'This month can feel lonely for people far from family or grieving. A small message means a lot.', do: ['Think of one person who might be alone this Ramadan.', 'Send them a message or invite them to iftar.'] },
      { t: 'Quiet after taraweeh', why: 'Late nights on your phone make sehri harder and sleep shorter.', do: ['Put your phone away for 30 minutes after taraweeh.', 'Sit somewhere quiet, read, or simply rest.'], try: { t: 'Calming sounds', tool: 'sound' } },
      { t: 'The last ten nights', why: 'These nights are for reflection. Noticing what you are grateful for is a gentle way to end the day.', do: ['Write three things you are grateful for tonight.', 'Make a dua for someone you love, and one for yourself.'], try: { t: 'Add to your hope box', to: '/mirror#hope' } },
      { t: 'When the month feels heavy', why: 'Ramadan can bring up grief, loneliness or family strain, even when everyone around you seems joyful.', do: ['Name the feeling to yourself without judging it.', 'Tell one person you trust how this month really feels.'], try: { t: 'Name the feeling', tool: 'feel' } },
      { t: 'Eid and after', why: 'Eid can be busy and loud, and the drop after a full month is real.', do: ['Plan one quiet moment for yourself on Eid day.', 'Pick one habit from this month to keep going.', 'Be patient as your sleep settles back.'] },
    ],
  },
  {
    id: 'results', title: 'Results', accent: 'week', glyph: 'results', colour: '#2f5d50',
    short: 'Seven steps around results day.',
    long: 'For the days before and after results come out. Whatever the number, you are more than it, and there is always a next step.',
    who: 'Results season',
    bg: '#2f5d50', fg: '#eef5ef', mins: 5,
    forWho: ['Students waiting for board, Cambridge, IB or entry test results', 'Anyone whose results were not what they hoped', 'Families who want to respond with care'],
    based: 'Built from ways of handling uncertainty and disappointment from cognitive behavioural therapy, with practical next steps. A result is one moment, not the whole story.', src: ['reframe', 'examPk', 'nhs5steps'],
    seasons: [[[1, 5], [1, 28]], [[7, 1], [9, 30]]],
    safety: 'If results day brings thoughts of hurting yourself, please reach out now. You do not have to get through this alone.',
    steps: [
      { t: 'Name the fear', why: 'Waiting is often harder than the result itself. Saying the fear out loud shrinks it a little.', do: ['Finish this sentence on paper, “What I’m most scared of is…”', 'Then write what you would say to a friend who wrote it.'], try: { t: 'Try the thought check', tool: 'thought' } },
      { t: 'Plan the day', why: 'Results feel easier when you have chosen where, when and with whom you will see them.', do: ['Decide when you will check, and who will be with you.', 'Plan something kind for after, whatever happens.'] },
      { t: 'Let the feeling come', why: 'Relief, joy, shock or disappointment are all normal. Feelings pass more quickly when you let them be.', do: ['Give yourself ten minutes to feel it before you talk to anyone.', 'Breathe slowly if your heart is racing.'], try: { t: 'Breathe through it', tool: 'breathe' } },
      { t: 'If it is not what you hoped', why: 'A disappointing result closes one door, not all of them. Rechecks, retakes and other paths are common.', do: ['Write three possible next steps, even small ones.', 'Ask a teacher or counsellor which makes most sense.', 'Remember that many people change course and do well.'] },
      { t: 'Talking with family', why: 'Families often react from worry. A calm conversation helps everyone move to the next step.', do: ['Tell them how you feel before you tell them the plan.', 'If it gets heated, ask to talk again tomorrow.'], try: { t: 'Words for talking with family', to: '/family' } },
      { t: 'Step back from the posts', why: 'Results day timelines show only the best news. Comparing yourself to them hurts.', do: ['Mute results posts for a few days.', 'Celebrate a friend if you can, and look after yourself too.'] },
      { t: 'One step forward', why: 'Your effort was real, whatever the number. Now choose what comes next.', do: ['Write down one thing you are proud of from this year.', 'Take one small step toward what is next.'], try: { t: 'Write in your journal', to: '/lifestyle' } },
    ],
  },
]

export const programById = (id: string) => PROGRAMS.find((p) => p.id === id)

/* Ramadan follows the moon, about 11 days earlier each year. Expected first fasts in Pakistan (moon sighting decides the real day). */
export const RAMADAN = ['2027-02-09', '2028-01-29', '2029-01-17', '2030-01-06', '2030-12-27', '2031-12-16']

/** Programs whose season is now. Ramadan is offered from ten days before it starts until Eid. */
export function inSeason(today = new Date()): Program[] {
  const m = today.getMonth() + 1, d = today.getDate(), v = m * 100 + d
  const t = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime(), DAY = 864e5
  const ramadan = RAMADAN.some((r) => { const s = new Date(r + 'T00:00').getTime(); return t >= s - 10 * DAY && t <= s + 31 * DAY })
  return PROGRAMS.filter((p) => (p.id === 'ramadan' ? ramadan : p.seasons?.some(([[m1, d1], [m2, d2]]) => v >= m1 * 100 + d1 && v <= m2 * 100 + d2)))
}
