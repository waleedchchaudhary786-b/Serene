/* Questions people often bring, answered ahead of time. Plain words, no diagnosis, sources where a claim needs one.
   Each answer can point to a tool on the site. Crisis questions always point to people first. */
export type Faq = { q: string; a: string; kw: string[]; src?: string[]; chips?: { label: string; to: string; state?: object }[] }
export type FaqGroup = { k: string; t: string; g: string; items: Faq[] }

const T = (tool: string) => ({ to: '/toolkit', state: { tool } })

export const FAQ: FaqGroup[] = [
  { k: 'safe', t: 'Right now', g: '!', items: [
    { q: 'I’m thinking about ending my life. What do I do?', kw: ['suicide', 'end my life', 'kill myself', 'want to die', 'not safe'],
      a: 'Thank you for saying it. That takes courage. Please reach a person now: call 1122 or 115 if you might act on these thoughts, or a helpline if you can talk. Move away from anything you could use to hurt yourself, and stay near other people if you can. These feelings can pass, even when it doesn’t feel that way.',
      src: ['nimhSigns'], chips: [{ label: 'Open the I’m not safe page', to: '/safe' }, { label: 'All helplines', to: '/helplines' }] },
    { q: 'I’ve hurt myself. What should I do?', kw: ['hurt myself', 'cut myself', 'self harm', 'bleeding', 'took too many', 'overdose'],
      a: 'If you are badly hurt, have taken an overdose or feel unwell, call 1122 or 115, or go to the nearest emergency department now, even if you feel okay. If it is a small wound, clean it, cover it, and tell someone you trust today. You deserve care, not judgement.',
      src: ['selfHarm'], chips: [{ label: 'Emergency numbers', to: '/safe' }] },
    { q: 'My friend says they want to die. How do I help?', kw: ['friend', 'want to die', 'suicidal friend', 'someone suicidal', 'help someone'],
      a: 'Take it seriously and stay calm. Ask them directly if they are thinking about suicide; asking does not put the idea in their head. Listen, help keep them safe, and help them reach a helpline or a trusted adult. If they are in danger right now, call 1122 and stay with them.',
      src: ['nimh5', 'askReview'], chips: [{ label: 'Five steps to help someone', to: '/someone' }] },
    { q: 'Is there a 24 hour helpline in Pakistan?', kw: ['24', '24/7', 'night', 'late', 'open now', 'round the clock'],
      a: 'We could not confirm a mental health line in Pakistan that is open around the clock. Rozan and Taskeen have set hours, and the helplines page shows which are open right now. Late at night, call 1122 or 115, or go to the nearest hospital emergency department.',
      chips: [{ label: 'Who is open now', to: '/helplines' }] },
    { q: 'I feel like I’m having a panic attack right now', kw: ['panic attack now', 'can’t breathe', 'cant breathe', 'heart racing', 'chest tight'],
      a: 'You are safe. Panic attacks feel frightening but they pass, usually within minutes. Breathe out slowly, longer than you breathe in. Name five things you can see. If you have chest pain and are not sure it is panic, call 1122.',
      src: ['nhsPanic', 'slowBreath'], chips: [{ label: 'Breathe with me', ...T('breathe') }, { label: 'Ground yourself', ...T('ground') }] },
  ] },
  { k: 'feel', t: 'Feelings', g: '◎', items: [
    { q: 'What is anxiety?', kw: ['anxiety', 'anxious', 'what is anxiety', 'nervous'],
      a: 'Anxiety is your body’s alarm system: worry, tension and a racing heart that help in real danger. It becomes a problem when it is strong or constant even when you are safe. It is very common, and it is treatable.',
      src: ['nhsGad'], chips: [{ label: 'Anxiety guide', to: '/understand', state: { guide: 'anxiety' } }] },
    { q: 'Why does my chest feel tight when I’m stressed?', kw: ['chest', 'tight', 'stomach', 'body', 'shaking', 'sweating'],
      a: 'Stress hormones tighten muscles, speed your heart and change your breathing. That can feel like pressure in the chest or a knot in the stomach. Slow breathing and relaxing the muscles can ease it. If the pain is new, severe or spreading, get it checked.',
      src: ['nhsGad', 'pmr'], chips: [{ label: 'Unclench', ...T('unclench') }] },
    { q: 'How do I stop overthinking?', kw: ['overthinking', 'overthink', 'racing thoughts', 'can’t stop thinking', 'spiral', 'ruminating'],
      a: 'You can’t switch thoughts off, but you can give them a place. Write them down, then set a short worry time later in the day. When a thought returns, tell it “later”. Checking a thought from another side also helps.',
      src: ['worryPost', 'reframe'], chips: [{ label: 'Worry jar', ...T('worry') }, { label: 'Thought check', ...T('thought') }] },
    { q: 'What’s the difference between sadness and depression?', kw: ['depression', 'depressed', 'sad', 'sadness', 'low mood'],
      a: 'Sadness comes and goes, often with a reason. Depression is a low mood or loss of interest most of the day, nearly every day, for more than two weeks, often with sleep, appetite and energy changes. If that sounds like you, it is worth seeing a doctor.',
      src: ['depSigns'] },
    { q: 'Why do I feel numb?', kw: ['numb', 'empty', 'feel nothing', 'flat', 'disconnected'],
      a: 'Feeling numb can be the mind’s way of protecting itself after too much stress or pain. It is not a sign that something is wrong with you. Gentle grounding through your senses can help you come back. If it lasts weeks, talk to someone.',
      src: ['grounding'], chips: [{ label: 'Ground yourself', ...T('ground') }, { label: 'Name the feeling', ...T('feel') }] },
    { q: 'How do I deal with anger?', kw: ['angry', 'anger', 'rage', 'furious', 'lash out', 'gussa'],
      a: 'Pause before reacting: count slowly to ten and breathe out long. Notice where it shows up in your body. Moving, tensing and letting go, or writing it out can release it safely. Anger often points to something that matters to you.',
      src: ['anger'], chips: [{ label: 'Ride the wave', ...T('wave') }, { label: 'Unclench', ...T('unclench') }] },
    { q: 'I feel lonely. What helps?', kw: ['lonely', 'alone', 'no friends', 'isolated', 'akela'],
      a: 'Loneliness is painful and very common. Small contact helps: a message to an old friend, joining a group around something you like, or the community here. Start with one person, not everyone.',
      src: ['lonely'], chips: [{ label: 'Community', to: '/community' }] },
    { q: 'How do I cope with grief?', kw: ['grief', 'died', 'death', 'loss', 'passed away', 'bereavement', 'miss them'],
      a: 'Grief affects everyone differently: sadness, anger, guilt, tiredness. There is no right way to feel. It usually eases with time, though it can come in waves. Talking about the person helps. If it stays overwhelming for many months, reach out for support.',
      src: ['grief'] },
    { q: 'Why am I so hard on myself?', kw: ['hate myself', 'hard on myself', 'self critical', 'not good enough', 'worthless', 'failure'],
      a: 'Many of us learn to push ourselves with criticism. It rarely works and often makes things heavier. Try speaking to yourself the way you would speak to a friend in the same spot. Self-compassion is linked to less anxiety and depression.',
      src: ['selfCompassion'], chips: [{ label: 'Thought check', ...T('thought') }] },
  ] },
  { k: 'sleep', t: 'Sleep', g: '☾', items: [
    { q: 'Why can’t I fall asleep?', kw: ['can’t sleep', 'cant sleep', 'insomnia', 'fall asleep', 'awake'],
      a: 'Worry, screens, late caffeine and changing bedtimes are the usual suspects. Try a regular wake-up time, no tea or coffee in the evening, and a calm wind-down hour. If you have been awake a while, get up and do something dull in dim light, then come back.',
      src: ['nhsSleep', 'cbti'], chips: [{ label: 'Can’t sleep route', to: '/toolkit', state: { route: 'sleep' } }, { label: 'Sleep course', to: '/loop' }] },
    { q: 'What can I do at 3 am when I’m awake?', kw: ['3am', '3 am', 'middle of the night', 'woke up', 'night'],
      a: 'Don’t fight it in bed. Get up, keep the lights low, and do something quiet: a body scan, calm sounds, or writing worries down for tomorrow. Avoid your phone’s bright feeds. Go back when you feel sleepy.',
      src: ['cbti'], chips: [{ label: 'Body scan', ...T('scan') }, { label: 'Calming sounds', ...T('sound') }] },
    { q: 'How much sleep do I need?', kw: ['how much sleep', 'hours', 'enough sleep'],
      a: 'Teenagers need about 8 to 10 hours a night, and adults 7 or more. A steady wake-up time matters as much as the total.',
      src: ['cdcSleep'] },
    { q: 'Are naps okay?', kw: ['nap', 'naps', 'sleep in the day'],
      a: 'Short naps (under about 30 minutes, before mid-afternoon) can help. Long or late naps make it harder to sleep at night.',
      src: ['naps'] },
    { q: 'Does chai or coffee affect my sleep?', kw: ['chai', 'tea', 'coffee', 'caffeine', 'energy drink'],
      a: 'Yes. Caffeine stays in your body for hours. Try to stop tea, coffee, cola and energy drinks by early afternoon if sleep is a struggle.',
      src: ['caffeine', 'nhsSleep'] },
  ] },
  { k: 'study', t: 'Studies & pressure', g: '§', items: [
    { q: 'How do I handle exam stress?', kw: ['exam', 'exams', 'test', 'boards', 'study stress', 'mocks'],
      a: 'Break revision into short blocks with real breaks. Sleep is part of studying, not time stolen from it. Move a little each day. On the day, slow breathing calms the alarm so you can think. Doing your best is enough.',
      src: ['sleepEmotion', 'slowBreath'], chips: [{ label: 'How stress loops', to: '/loop' }] },
    { q: 'I’m so behind I want to give up', kw: ['behind', 'give up', 'too much work', 'overwhelmed', 'deadline'],
      a: 'When everything feels urgent, pick one small next step, just one, and do it for ten minutes. Write the rest down so it stops circling. Ask a teacher for help; it is more common than you think.',
      src: ['activation'], chips: [{ label: 'Brain dump', ...T('release') }] },
    { q: 'How do I deal with my parents’ expectations?', kw: ['parents expect', 'pressure', 'expectations', 'disappoint', 'results', 'marks'],
      a: 'Their pressure often comes from worry for your future. Choose a calm moment, tell them how it feels for you, and what would help. You can be honest and respectful at the same time.',
      chips: [{ label: 'Words to start with', to: '/helplines' }] },
    { q: 'How do I focus when I’m anxious?', kw: ['focus', 'concentrate', 'distracted', 'procrastinate'],
      a: 'Anxiety pulls attention towards threats. Try a two-minute slow breath, then a 25-minute timer for one task with your phone out of reach. Ground yourself if your mind drifts.',
      src: ['slowBreath'], chips: [{ label: 'Breathe', ...T('breathe') }] },
  ] },
  { k: 'home', t: 'Family & people', g: '⌂', items: [
    { q: 'How do I tell my parents I’m struggling?', kw: ['tell my parents', 'tell my mom', 'tell my dad', 'ammi', 'abbu', 'tell family'],
      a: 'Pick a quiet time and start small: “I’ve been finding things really hard and I need you to listen.” A letter or message can be easier than talking. If they react badly at first, it is often fear; give it time, and try another trusted adult too.',
      chips: [{ label: 'Ready-made messages', to: '/helplines' }] },
    { q: 'My family doesn’t believe in mental health', kw: ['family doesn’t believe', 'not real', 'stigma', 'log kya kahenge', 'weak', 'jinn'],
      a: 'That is common, and it is not your fault. Mental health is health: the mind and body affect each other. You can still look after yourself quietly, use a helpline, or find one adult who understands.',
      chips: [{ label: 'Helplines', to: '/helplines' }] },
    { q: 'How do I get over a breakup?', kw: ['breakup', 'broke up', 'heartbreak', 'ex', 'left me'],
      a: 'A breakup is a real loss, and it hurts. Let yourself feel it, lean on friends, keep some routine, and limit checking their profiles. It eases with time.' },
    { q: 'I’m being bullied. What can I do?', kw: ['bullied', 'bully', 'bullying', 'harassed', 'teased'],
      a: 'Bullying is never your fault. Save evidence if it is online, and tell a trusted adult or teacher. You do not have to deal with it alone. If you are in danger, call 15.',
      chips: [{ label: 'Talk to someone', to: '/helplines' }] },
  ] },
  { k: 'help', t: 'Getting help', g: '✦', items: [
    { q: 'When should I see a professional?', kw: ['see a doctor', 'professional', 'need help', 'therapist', 'when should i'],
      a: 'If low mood, worry or poor sleep has lasted more than two weeks, gets in the way of daily life, or you have thoughts of harming yourself, it is time to talk to a doctor or counsellor. You don’t have to wait until it is unbearable.',
      src: ['depSigns'], chips: [{ label: 'Find care near you', to: '/helplines' }] },
    { q: 'Psychologist or psychiatrist: what’s the difference?', kw: ['psychologist', 'psychiatrist', 'difference', 'counsellor'],
      a: 'A psychiatrist is a medical doctor who can diagnose and prescribe medicine. A psychologist or counsellor offers talking therapy. Many people start with a family doctor, who can point to the right one.',
      src: ['talking'] },
    { q: 'How do I find help in Pakistan?', kw: ['pakistan', 'find help', 'lahore', 'karachi', 'islamabad', 'near me', 'hospital'],
      a: 'Free lines include Rozan and Taskeen, and 1166 can connect you to care. The helplines page also lists hospitals and clinics in major cities.',
      chips: [{ label: 'Helplines and cities', to: '/helplines' }] },
    { q: 'Is therapy expensive? Are there free options?', kw: ['cost', 'expensive', 'free', 'afford', 'money', 'fees'],
      a: 'Private therapy can be costly, but there are free options: Rozan and Taskeen helplines, public hospital psychiatry departments, and some university clinics. Calling 1166 can help you find a route.',
      chips: [{ label: 'Free helplines', to: '/helplines' }] },
    { q: 'What is CBT?', kw: ['cbt', 'cognitive', 'therapy types'],
      a: 'Cognitive behavioural therapy is a talking therapy where you and a therapist work on unhelpful patterns of thinking and behaviour. It is used for anxiety, depression, insomnia and more. Some of the tools here use ideas from it.',
      src: ['cbtNhs'], chips: [{ label: 'Try a thought check', ...T('thought') }] },
    { q: 'Is what I say to a helpline private?', kw: ['confidential', 'private', 'secret', 'will they tell'],
      a: 'The helplines listed here describe themselves as confidential. If someone’s life is in immediate danger, services may need to act to keep them safe. You can ask about privacy at the start of any call.' },
  ] },
  { k: 'meds', t: 'Medicine', g: '℞', items: [
    { q: 'Can I stop my antidepressants?', kw: ['stop', 'antidepressant', 'medication', 'medicine', 'pills', 'tablets'],
      a: 'Please don’t stop suddenly. Talk to your doctor first; they can help you lower the dose gradually, which helps avoid withdrawal effects like dizziness and poor sleep.',
      src: ['antidep'] },
    { q: 'Should I take sleeping pills?', kw: ['sleeping pills', 'sleeping tablets', 'melatonin', 'pill to sleep'],
      a: 'Only with a doctor’s advice. For long-term sleep problems, CBT-based approaches are recommended first, and they keep working after you stop.',
      src: ['cbti'], chips: [{ label: 'Six-week sleep course', to: '/loop' }] },
  ] },
  { k: 'well', t: 'Everyday', g: '◌', items: [
    { q: 'What small things help on a bad day?', kw: ['bad day', 'small things', 'what helps', 'feel better'],
      a: 'Drink water, step outside for a few minutes, eat something, message one person, and do one tiny thing you care about. Small still counts.',
      src: ['nhs5steps', 'activation'], chips: [{ label: 'Daily Shifts', to: '/lifestyle' }] },
    { q: 'Does exercise really help mood?', kw: ['exercise', 'walk', 'gym', 'sport', 'move'],
      a: 'Yes. Being active lifts mood and eases stress, and even a short walk counts. Pick something you don’t hate.',
      src: ['nhsActive'] },
    { q: 'Is social media making me feel worse?', kw: ['social media', 'instagram', 'tiktok', 'phone', 'scrolling', 'comparing'],
      a: 'It can, especially late at night or when it leads to comparing. Notice how you feel after scrolling, mute accounts that drain you, and keep the phone out of bed.',
      src: ['nhsSleep'] },
    { q: 'How can I be kinder to myself?', kw: ['kind to myself', 'self compassion', 'self care', 'love myself'],
      a: 'Notice the harsh voice, then answer it as you would a friend. Rest without earning it. Keep a few kind words in your hope box for hard days.',
      src: ['selfCompassion'], chips: [{ label: 'Hope box', ...T('hope') }] },
  ] },
  { k: 'about', t: 'About this chat', g: '?', items: [
    { q: 'What’s your name?', kw: ['your name', 'who are you', 'kiran', 'mahtab', 'what are you called', 'naam'],
      a: 'By day I’m Kiran, which means a ray of sunlight. After dark, when the site turns to night, I become Mahtab, which means moonlight. Same companion, two faces. I’m automated, not a person.' },
    { q: 'Am I talking to a real person?', kw: ['real person', 'human', 'bot', 'ai', 'robot'],
      a: 'No. I’m an automated companion, not a person, therapist or emergency service. For a real person, the helplines are free and confidential.',
      chips: [{ label: 'Talk to a person', to: '/helplines' }] },
    { q: 'Is this chat saved?', kw: ['saved', 'stored', 'history', 'privacy', 'who can see'],
      a: 'Serene doesn’t save your conversation. If the AI is switched on, messages are passed to write a reply and not kept. The privacy page has the details.',
      chips: [{ label: 'Privacy', to: '/privacy' }] },
    { q: 'What can you help with?', kw: ['what can you do', 'help with', 'how does this work'],
      a: 'I can listen, answer common questions, and point you to tools: breathing, grounding, the worry jar, the sleep course and more. I can’t diagnose or give medical advice, and I’ll always point you to people when it’s serious.' },
  ] },
]

export const ALL_FAQ = FAQ.flatMap((g) => g.items.map((f) => ({ ...f, group: g.k })))

/** The best pre-answered question for a message, if one fits well enough. */
export function matchFaq(text: string) {
  const t = text.toLowerCase().replace(/[’']/g, '’')
  let best: (typeof ALL_FAQ)[number] | null = null, score = 0
  for (const f of ALL_FAQ) {
    if (t.trim() === f.q.toLowerCase()) return f
    let s = 0
    for (const k of f.kw) if (t.includes(k.toLowerCase())) s += k.includes(' ') ? 2 : 1
    if (s > score) { score = s; best = f }
  }
  // a single loose word is not enough, unless the message is a short question
  return score >= 2 || (score === 1 && t.length < 40 && /\?|how|what|why|can|should|is |do i/.test(t)) ? best : null
}
