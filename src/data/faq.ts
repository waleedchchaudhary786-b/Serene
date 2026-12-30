/* Questions people often bring, answered ahead of time. Plain words, no diagnosis, sources where a claim needs one.
   Each answer can point to a tool on the site. Crisis questions always point to people first. */
import { hasWord } from '../utils/roman'
import { AI_ON } from '../services/ai'
import type { IcoName } from '../components/Ico'

export type Faq = { q: string; a: string; kw: string[]; src?: string[]; chips?: { label: string; to: string; state?: object }[] }
export type FaqGroup = { k: string; t: string; g: IcoName; items: Faq[] }

const T = (tool: string) => ({ to: '/toolkit', state: { tool } })

export const FAQ: FaqGroup[] = [
  { k: 'safe', t: 'Right now', g: 'help', items: [
    { q: 'I’m thinking about ending my life. What do I do?', kw: ['suicide', 'end my life', 'kill myself', 'want to die', 'not safe'],
      a: 'Thank you for saying it. That takes courage. Please reach a person now: call 1122 or 115 if you might act on these thoughts, or a helpline if you can talk. Move away from anything you could use to hurt yourself, and stay near other people if you can. These feelings can pass, even when it doesn’t feel that way.',
      src: ['nimhSigns'], chips: [{ label: 'Open the I’m not safe page', to: '/safe' }, { label: 'All helplines', to: '/helplines' }] },
    { q: 'I’ve hurt myself. What should I do?', kw: ['hurt myself', 'cut myself', 'self harm', 'bleeding', 'took too many', 'overdose'],
      a: 'If you are badly hurt, have taken an overdose or feel unwell, call 1122 or 115, or go to the nearest emergency department now, even if you feel okay. If it is a small wound, clean it, cover it, and tell someone you trust today. You deserve care, not judgement.',
      src: ['selfHarm'], chips: [{ label: 'Emergency numbers', to: '/safe' }] },
    { q: 'My friend says they want to die. How do I help?', kw: ['friend', 'want to die', 'suicidal friend', 'someone suicidal', 'help someone'],
      a: 'Take it seriously and stay calm. Ask them directly if they are thinking about suicide; asking does not put the idea in their head. Listen, help keep them safe, and help them reach a helpline or a trusted adult. If they are in danger right now, call 1122 and stay with them.',
      src: ['nimh5', 'askReview'], chips: [{ label: 'Five steps to help someone', to: '/someone' }] },
    { q: 'Is there a helpline just for young people?', kw: ['young', 'youth', 'student', 'teen', 'teenager', 'hec', 'national youth'],
      a: 'Yes. The National Youth Helpline, 0800-69457, is free and run by the Higher Education Commission with UNFPA. Psychologists offer counselling, guidance and referrals to young people across Pakistan during the day.',
      src: ['nyhl'], chips: [{ label: 'All helplines', to: '/helplines' }] },
    { q: 'Is there a 24 hour helpline in Pakistan?', kw: ['24', '24/7', 'night', 'late', 'open now', 'round the clock'],
      a: 'Yes. Tele-Tabeeb 1123 is a free government line that says it is open day and night across Pakistan, with doctors and mental health professionals. Rozan and Taskeen have set hours. If you are in danger, call 1122 or 115, or go to the nearest hospital emergency department.',
      src: ['teleTabeeb'],
      chips: [{ label: 'Who is open now', to: '/helplines' }] },
    { q: 'I feel like I’m having a panic attack right now', kw: ['panic attack now', 'can’t breathe', 'cant breathe', 'heart racing', 'chest tight'],
      a: 'Panic attacks feel frightening but they pass, usually within minutes. Breathe out slowly, longer than you breathe in. Name five things you can see. If you have chest pain and are not sure it is panic, call 1122.',
      src: ['nhsPanic', 'slowBreath'], chips: [{ label: 'Breathe with me', ...T('breathe') }, { label: 'Ground yourself', ...T('ground') }] },
  ] },
  { k: 'feel', t: 'Feelings', g: 'happy', items: [
    { q: 'What is anxiety?', kw: ['anxiety', 'anxious', 'what is anxiety', 'nervous'],
      a: 'Anxiety is your body’s alarm system: worry, tension and a racing heart that help in real danger. It becomes a problem when it is strong or constant even when you are safe. It is very common, and it is treatable.',
      src: ['nhsGad'], chips: [{ label: 'Anxiety guide', to: '/understand/anxiety' }] },
    { q: 'Why does my chest feel tight when I’m stressed?', kw: ['chest', 'tight', 'stomach', 'body', 'shaking', 'sweating'],
      a: 'Stress hormones tighten muscles, speed your heart and change your breathing. That can feel like pressure in the chest or a knot in the stomach. Slow breathing and relaxing the muscles can ease it. If the pain is new, severe or spreading, get it checked.',
      src: ['nhsGad', 'pmr'], chips: [{ label: 'Unclench', ...T('unclench') }] },
    { q: 'How do I stop overthinking?', kw: ['overthinking', 'overthink', 'racing thoughts', 'can’t stop thinking', 'spiral', 'ruminating'],
      a: 'You can’t switch thoughts off, but you can give them a place. Write them down, then set a short worry time later in the day. When a thought returns, tell it “later”. Checking a thought from another side also helps.',
      src: ['worryPost', 'reframe'], chips: [{ label: 'Worry jar', ...T('worry') }, { label: 'Thought check', ...T('thought') }] },
    { q: 'What’s the difference between sadness and depression?', kw: ['depression', 'depressed', 'sad', 'sadness', 'low mood'],
      a: 'Sadness comes and goes, often with a reason. Depression is a low mood or loss of interest most of the day, nearly every day, for two weeks or more, often with sleep, appetite and energy changes. If that sounds like you, it is worth seeing a doctor.',
      src: ['whoDep', 'depSigns'], chips: [{ label: 'Low mood guide', to: '/understand/depression' }, { label: 'Take the check', to: '/check' }] },
    { q: 'Why do I feel numb?', kw: ['numb', 'empty', 'feel nothing', 'flat', 'disconnected'],
      a: 'Feeling numb can be the mind’s way of protecting itself after too much stress or pain. It is not a sign that something is wrong with you. Gentle grounding through your senses can help you come back. If it lasts weeks, talk to someone.',
      src: ['grounding'], chips: [{ label: 'Ground yourself', ...T('ground') }, { label: 'Name the feeling', ...T('feel') }] },
    { q: 'Why do I keep having horrible thoughts I don’t want?', kw: ['intrusive', 'unwanted thoughts', 'ocd', 'waswas', 'washing', 'checking', 'horrible thoughts'],
      a: 'Almost everyone has sudden unwanted thoughts. They are just thoughts, and having them does not mean you will act on them. If they keep coming back and you wash, check or repeat things to feel safe, it may be OCD, which can be treated.',
      src: ['nhsOcd'], chips: [{ label: 'Thoughts that get stuck', to: '/topics/ocd' }] },
    { q: 'Something terrible happened and I can’t stop reliving it', kw: ['flashback', 'nightmare', 'trauma', 'ptsd', 'accident', 'assault', 'reliving'],
      a: 'I’m sorry that happened. Flashbacks, nightmares and feeling on guard are common after something frightening, and for most people they ease over a few weeks. If it has been longer than about four weeks, treatment can help, even years later.',
      src: ['hsePtsd', 'nhsPtsd'], chips: [{ label: 'After something frightening', to: '/topics/trauma' }, { label: 'Ground yourself', ...T('ground') }] },
    { q: 'I had a baby and I feel awful', kw: ['baby', 'postnatal', 'postpartum', 'pregnant', 'after birth', 'new mother'],
      a: 'You are not a bad mother. Crying easily in the first days is common and usually passes within two weeks. If it lasts longer or starts later, it may be postnatal depression, which usually gets better with treatment. Sudden confusion, or seeing or hearing things, is an emergency: call 1122.',
      src: ['nhsBlues', 'nhsPnd', 'nhsPpp'], chips: [{ label: 'After a baby', to: '/topics/baby' }] },
    { q: 'I’m worried about my eating or my body', kw: ['eating disorder', 'my body', 'fat', 'food', 'binge', 'anorexia', 'bulimia'],
      a: 'That sounds hard to carry. It can happen to anyone, and most people recover with treatment. You don’t have to be certain or look a certain way to ask for help. Please tell one safe person and see a doctor, because the body needs checking too.',
      src: ['nhsEat'], chips: [{ label: 'Food and body worries', to: '/topics/food' }, { label: 'Your first visit', to: '/care' }] },
    { q: 'How do I deal with anger?', kw: ['angry', 'anger', 'rage', 'furious', 'lash out', 'gussa'],
      a: 'Pause before reacting: count slowly to ten and breathe out long. Notice where it shows up in your body. Moving, tensing and letting go, or writing it out can release it safely. Anger often points to something that matters to you.',
      src: ['anger'], chips: [{ label: 'The anger guide', to: '/topics/anger' }, { label: 'Unclench', ...T('unclench') }, { label: 'Slow my breathing', ...T('breathe') }] },
    { q: 'I hear or see things other people don’t', kw: ['hear voices', 'voices', 'hearing', 'seeing things', 'hallucination', 'psychosis', 'schizophrenia', 'awazein'],
      a: 'What you hear or see is real to you, and it can be frightening. It has names and it has treatment, and getting help early makes a difference. Please see a psychiatrist soon. If it is telling you to hurt yourself or someone else, call 1122 or 115 now.',
      src: ['nhsPsychosis'], chips: [{ label: 'The guide to this', to: '/topics/real' }, { label: 'Your first visit', to: '/care' }] },
    { q: 'I look after someone who is ill, and I’m worn out', kw: ['carer', 'caring for', 'look after', 'caregiver', 'worn out', 'exhausted', 'my mother is ill'],
      a: 'Being tired does not mean you love them less. Share one task with one person this week, keep one small thing that is yours, and see a doctor about your own sleep and mood too.',
      src: ['mindCarer'], chips: [{ label: 'The guide for carers', to: '/topics/carer' }] },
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
  { k: 'sleep', t: 'Sleep', g: 'asleep', items: [
    { q: 'Why can’t I fall asleep?', kw: ['can’t sleep', 'cant sleep', 'insomnia', 'fall asleep', 'awake'],
      a: 'Worry, screens, late caffeine and changing bedtimes are the usual suspects. Try a regular wake-up time, no tea or coffee in the evening, and a calm wind-down hour. If you have been awake a while, get up and do something dull in dim light, then come back.',
      src: ['nhsSleep', 'cbti'], chips: [{ label: 'Can’t sleep route', to: '/toolkit', state: { route: 'sleep' } }, { label: 'Sleep course', to: '/loop' }] },
    { q: 'What can I do at 3 am when I’m awake?', kw: ['3am', '3 am', 'middle of the night', 'woke up', 'night'],
      a: 'Don’t fight it in bed. Get up, keep the lights low, and do something quiet: relaxing your muscles, a slow story, or writing worries down for tomorrow. Avoid your phone’s bright feeds. Go back when you feel sleepy.',
      src: ['cbti'], chips: [{ label: 'Sounds & stories', ...T('sound') }, { label: 'Unclench', ...T('unclench') }] },
    { q: 'How much sleep do I need?', kw: ['how much sleep', 'hours', 'enough sleep'],
      a: 'Teenagers need about 8 to 10 hours a night, and adults 7 or more. A steady wake-up time matters as much as the total.',
      src: ['cdcSleep'] },
    { q: 'Are naps okay?', kw: ['nap', 'naps', 'sleep in the day'],
      a: 'A short nap can help. If you have trouble sleeping at night, keep it to 20 minutes or less and take it earlier in the day.',
      src: ['healthGovSleep'] },
    { q: 'Does chai or coffee affect my sleep?', kw: ['chai', 'tea', 'coffee', 'caffeine', 'energy drink'],
      a: 'Coffee does. A review of 24 studies suggests having your last coffee about 9 hours before bed, and strong energy or pre-workout drinks even earlier. Tea has less caffeine, but if sleep is a struggle, try an earlier last cup.',
      src: ['caffeine', 'nhsSleep'] },
  ] },
  { k: 'study', t: 'Studies & pressure', g: 'study', items: [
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
  { k: 'home', t: 'Family & people', g: 'family', items: [
    { q: 'How do I tell my parents I’m struggling?', kw: ['tell my parents', 'tell my mom', 'tell my dad', 'ammi', 'abbu', 'tell family'],
      a: 'Pick a quiet time and start small: “I’ve been finding things really hard and I need you to listen.” A letter or message can be easier than talking. If they react badly at first, it is often fear; give it time, and try another trusted adult too.',
      chips: [{ label: 'Ready-made messages', to: '/helplines' }] },
    { q: 'My family doesn’t believe in mental health', kw: ['family doesn’t believe', 'not real', 'stigma', 'log kya kahenge', 'weak', 'jinn'],
      a: 'That is common, and it is not your fault. Mental health is health: the mind and body affect each other. You can still look after yourself quietly, use a helpline, or find one adult who understands.',
      chips: [{ label: 'Helplines', to: '/helplines' }] },
    { q: 'My family says it’s nazar, jadoo or weak faith', kw: ['nazar', 'jadoo', 'jadu', 'black magic', 'iman', 'faith', 'religion', 'jinn', 'saya'],
      a: 'Many families in Pakistan see it this way, and research in Peshawar found these beliefs are a big reason people delay getting help. Low mood and anxiety are health conditions with treatments that work, and faith and treatment can go together.',
      src: ['pkStigma'], chips: [{ label: 'Talking with family', to: '/family' }] },
    { q: 'How do I get over a breakup?', kw: ['breakup', 'broke up', 'heartbreak', 'ex', 'left me'],
      a: 'A breakup is a real loss, and it hurts. Let yourself feel it, lean on friends, keep some routine, and limit checking their profiles. It eases with time.' },
    { q: 'Someone is blackmailing me with my photos', kw: ['blackmail', 'photos', 'pictures', 'leaked', 'nudes', 'fake account', 'deepfake', 'threatening to share', 'harassment'],
      a: 'This is not your fault, whatever you sent. Don’t reply, pay or send anything yet. Save screenshots with names, links and dates, then call the Digital Rights Foundation on 0800-39393, free, Monday to Friday, 9 am to 5 pm. If you are in danger, call 15.',
      src: ['drfHelp'], chips: [{ label: 'What to do, step by step', to: '/topics/online' }, { label: 'I’m not safe', to: '/safe' }] },
    { q: 'I’m being bullied. What can I do?', kw: ['bullied', 'bully', 'bullying', 'harassed', 'teased'],
      a: 'Bullying is never your fault. Save evidence if it is online, and tell a trusted adult or teacher. You do not have to deal with it alone. If you are in danger, call 15.',
      chips: [{ label: 'Talk to someone', to: '/helplines' }] },
  ] },
  { k: 'help', t: 'Getting help', g: 'giving', items: [
    { q: 'When should I see a professional?', kw: ['see a doctor', 'professional', 'need help', 'therapist', 'when should i'],
      a: 'If low mood, worry or poor sleep has lasted more than two weeks, gets in the way of daily life, or you have thoughts of harming yourself, it is time to talk to a doctor or counsellor. You don’t have to wait until it is unbearable.',
      src: ['depSigns'], chips: [{ label: 'Find care near you', to: '/helplines' }] },
    { q: 'What happens at a first therapy session?', kw: ['first session', 'first visit', 'first appointment', 'what happens', 'therapy like', 'what to say to a doctor'],
      a: 'They introduce themselves, explain what stays private, and ask what brought you. You can start anywhere, say no to a question, and ask your own. If it doesn’t feel right, you can try someone else.',
      src: ['mindTherapy'], chips: [{ label: 'Your first visit', to: '/care' }, { label: 'Make a note to take', to: '/care', state: { at: 'note' } }] },
    { q: 'How do I know a therapist is real?', kw: ['qualified', 'fake therapist', 'registered', 'licence', 'trust a therapist', 'pmdc'],
      a: 'Ask. Psychiatrists are doctors and register with PMDC. Psychologists should tell you their degree in clinical psychology, who supervised them, and whether they are registered. A good professional will not mind the question.',
      src: ['pkLicence'], chips: [{ label: 'Seven fair questions', to: '/care' }] },
    { q: 'How much does therapy cost in Pakistan?', kw: ['cost', 'fee', 'fees', 'price', 'expensive', 'afford', 'paisa', 'kitne paise', 'rupees'],
      a: 'On booking sites in 2026, online sessions with a psychologist are usually listed at about Rs 1,500 to 3,500, and clinic sessions at Rs 2,000 to 5,000. Most people need several sessions. Helplines are free, and public hospital psychiatry departments charge government rates.',
      src: ['therapyCost'], chips: [{ label: 'Free and low-cost care', to: '/helplines' }] },
    { q: 'Can I check if I might be depressed or anxious?', kw: ['test', 'check', 'quiz', 'am i depressed', 'depressed', 'screening', 'phq', 'gad', 'self check'],
      a: 'You can take a private two-minute check using the same questionnaires doctors use. It is not a diagnosis, but it can help you decide on a next step and explain things to a doctor.',
      src: ['phq9', 'gad7'], chips: [{ label: 'Take the check', to: '/check' }] },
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
  { k: 'meds', t: 'Medicine', g: 'pill', items: [
    { q: 'Can I stop my antidepressants?', kw: ['stop', 'antidepressant', 'medication', 'medicine', 'pills', 'tablets'],
      a: 'Please don’t stop suddenly. Talk to your doctor first; they can help you lower the dose gradually, which helps avoid withdrawal effects like dizziness and poor sleep.',
      src: ['antidep'] },
    { q: 'Should I take sleeping pills?', kw: ['sleeping pills', 'sleeping tablets', 'melatonin', 'pill to sleep'],
      a: 'Only with a doctor’s advice. For long-term sleep problems, doctors’ guidelines recommend a talking treatment called CBT-I first.',
      src: ['acpCbti'], chips: [{ label: 'Six-week sleep course', to: '/loop' }] },
  ] },
  { k: 'well', t: 'Everyday', g: 'week', items: [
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
      src: ['selfCompassion'], chips: [{ label: 'Hope box', to: '/mirror#hope' }] },
  ] },
  { k: 'about', t: 'About this chat', g: 'kiran', items: [
    { q: 'What’s your name?', kw: ['your name', 'who are you', 'kiran', 'mahtab', 'what are you called', 'naam'],
      a: 'By day I’m Kiran, which means a ray of sunlight. After dark, when the site turns to night, I become Mahtab, which means moonlight. Same companion, two faces. I’m automated, not a person.' },
    { q: 'Am I talking to a real person?', kw: ['real person', 'human', 'bot', 'ai', 'robot'],
      a: 'No. I’m an automated companion, not a person, therapist or emergency service. For a real person, the helplines are free and confidential.',
      chips: [{ label: 'Talk to a person', to: '/helplines' }] },
    { q: 'Is this chat saved?', kw: ['saved', 'stored', 'history', 'privacy', 'who can see'],
      a: AI_ON ? 'Serene doesn’t save your conversation. Your messages pass through to an AI to write a reply, with private details taken out, and are not kept. The privacy page has the details.' : 'No. I answer on your own device, so what you type isn’t sent anywhere or saved by Serene. The privacy page has the details.',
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
    for (const k of f.kw) if (hasWord(t, k.toLowerCase())) s += k.includes(' ') ? 2 : 1
    if (s > score) { score = s; best = f }
  }
  // a single loose word is not enough, unless the message is a short question
  return score >= 2 || (score === 1 && t.length < 40 && /\?|how|what|why|can|should|is |do i/.test(t)) ? best : null
}

/** The groups shown on the Questions page: everything except the questions about the chat itself. */
export const ASKED = FAQ.filter((g) => g.k !== 'about')
/** A question's own address on that page. */
export const questionId = (q: string) => q.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').split('-').slice(0, 9).join('-')
