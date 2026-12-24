/* Twelve deeper guides for things the four rooms in Understand do not cover. Plain words, no diagnosis, every claim sourced.
   The food guide never gives numbers, targets or eating advice, on purpose. */
export type TopicId = 'grief' | 'trauma' | 'ocd' | 'baby' | 'online' | 'food' | 'men' | 'away' | 'habit' | 'anger' | 'real' | 'carer'
export type Step = { t: string; d: string; to?: string; state?: object; tel?: string; go?: string; sheet?: 'chai' }
export type Topic = {
  id: TopicId; t: string; accent: string; bg: string; fg: string; short: string; lead: string
  notice: string[]; noticeSrc: string[]
  know: string; knowSrc: string[]
  now: Step[]
  help: string[]; helpText: string; helpSrc: string[]
  urgent: string; urgentSrc?: string[]
  other: string; otherSrc?: string[]
}

export const TOPICS: Topic[] = [
  {
    id: 'grief', t: 'Grief and', accent: 'loss', bg: '#3b4a6b', fg: '#f3ecdf',
    short: 'When someone, or something, is gone.',
    lead: 'Grief can follow a death. It can also follow a breakup, a lost job, a move, or an illness in the family. There is no right or wrong way to feel it.',
    notice: ['Shock, or feeling nothing at all', 'Sadness that comes in waves', 'Anger, at them, at yourself, at anyone', 'Guilt about things said or not said', 'Tiredness that sleep does not fix'], noticeSrc: ['grief'],
    know: 'People may expect you to be fine after the fortieth day. Your heart does not follow that calendar. For most people the feelings grow less intense with time.', knowSrc: ['grief'],
    now: [
      { t: 'Say their name to someone', d: 'Tell one person a small story about them. Talking about it is one of the first things doctors suggest.', to: '/helplines', go: 'Find someone to talk to' },
      { t: 'Write what you didn’t get to say', d: 'Write it to them, then let it go. It never leaves your phone.', to: '/toolkit', state: { tool: 'release' }, go: 'Open the brain dump' },
      { t: 'Do one small thing today', d: 'Not everything at once. One meal, one shower, one short walk.', to: '/lifestyle', go: 'Pick something small' },
    ],
    help: ['The feelings are not easing as the months go by', 'Daily life is still on hold', 'You feel you cannot go on without them'], helpText: 'This can be prolonged grief, and it can be treated. A doctor or counsellor is the right next step.', helpSrc: ['grief'],
    urgent: 'If you are thinking about joining them, or ending your life, please reach a person now.',
    other: 'Don’t look for the perfect words. “I’m so sorry. Tell me about them,” is enough. Then come back in a month, when everyone else has stopped.',
  },
  {
    id: 'trauma', t: 'After something', accent: 'frightening', bg: '#5a3a2e', fg: '#fbeee0',
    short: 'An accident, violence, a flood, an assault.',
    lead: 'After something terrible, the body can keep acting as if it is still happening. That is a normal reaction to something that was not normal.',
    notice: ['Flashbacks or nightmares, as if it is happening again', 'Staying away from people or places that remind you', 'Being jumpy, angry or always on guard', 'Trouble sleeping or concentrating', 'Feeling numb or far away'], noticeSrc: ['nhsPtsd', 'hsePtsd'],
    know: 'For most people this gets better over a few weeks. For about 1 in 3 it stays and becomes PTSD. PTSD can be treated, even many years later.', knowSrc: ['hsePtsd', 'nhsPtsd'],
    now: [
      { t: 'Come back to the room', d: 'When it feels like then, use your senses to find now: what you see, hear and touch.', to: '/toolkit', state: { tool: 'ground' }, go: 'Ground with me' },
      { t: 'Notice what sets it off', d: 'A smell, a sound, a street. Writing triggers down makes them less of an ambush.', to: '/lifestyle', go: 'Open the journal' },
      { t: 'Tell one person that something happened', d: 'You don’t have to share the details. “Something bad happened and I’m not okay” is enough.', to: '/family', go: 'Help with the words' },
    ],
    help: ['It has been more than about four weeks', 'It gets in the way of sleep, study, work or people', 'You are using anything to numb it'], helpText: 'Ask for someone who has treated trauma before. Talking therapies made for PTSD can help a great deal.', helpSrc: ['nhsPtsd', 'mhfPtsd'],
    urgent: 'If someone is hurting you now, call 15. What was done to you is not your fault.',
    other: 'Believe them. Don’t ask why they didn’t fight, shout or tell you sooner. Ask what would help them feel safe tonight.',
  },
  {
    id: 'ocd', t: 'Thoughts that', accent: 'get stuck', bg: '#2f4f5a', fg: '#eef3ea',
    short: 'Checking, washing, repeating, waswas.',
    lead: 'A frightening thought arrives. You do something to make it safe: wash, check, count, repeat a prayer. It helps for a minute, then the thought is back. Some families call it waswas. Doctors call it OCD.',
    notice: ['An unwanted thought, picture or urge that keeps returning', 'A strong wave of fear or disgust with it', 'Washing, checking, counting or repeating until it feels right', 'Doing it silently, in your head', 'Relief that never lasts'], noticeSrc: ['nhsOcd'],
    know: 'Thoughts about hurting someone, or about things that go against your faith, can be part of this. They are just thoughts. Having them does not mean you will act on them.', knowSrc: ['nhsOcd'],
    now: [
      { t: 'Name it', d: 'Say to yourself: “This is a stuck thought. It is not a plan, and it is not who I am.”', to: '/toolkit', state: { tool: 'kind' }, go: 'Kinder words' },
      { t: 'Let the wave pass', d: 'The fear rises, peaks and falls. Breathe slowly while it does.', to: '/toolkit', state: { tool: 'breathe' }, go: 'Breathe with me' },
      { t: 'Write down one ordinary day', d: 'The thought, the feeling, what you did next. A doctor will ask about exactly this.', to: '/care', state: { at: 'note' }, go: 'Make a note for a visit' },
    ],
    help: ['It takes up a lot of your day', 'You hide it from people', 'You are late, exhausted or sore because of it'], helpText: 'OCD can be treated. The usual therapy is CBT with exposure and response prevention, or ERP, sometimes with medicine. Ask for it by name.', helpSrc: ['nhsOcdTreat'],
    urgent: 'If the thoughts turn into wanting to hurt yourself, please reach a person now.',
    other: 'Don’t mock it, and don’t argue about whether the tap is really off. Say, “That sounds exhausting. Shall we find someone who treats this?”',
  },
  {
    id: 'baby', t: 'After', accent: 'a baby', bg: '#8a4f5e', fg: '#fff1ea',
    short: 'Low mood in pregnancy or the first year.',
    lead: 'Many mothers cry easily in the first days after birth. That is the baby blues, and it usually passes within two weeks. If it stays, or starts later, it may be postnatal depression.',
    notice: ['Low mood most of the time', 'Finding it hard to enjoy anything', 'Feeling you cannot cope, or that you are a bad mother', 'Finding it hard to feel close to the baby', 'Frightening thoughts that you are afraid to say aloud'], noticeSrc: ['nhsPnd'],
    know: 'It affects about 1 in 10 mothers, and fathers can have it too. One of the best known treatments, the Thinking Healthy Programme, was developed in Pakistan and is endorsed by WHO.', knowSrc: ['nhsBlues', 'thp', 'uptcl'],
    now: [
      { t: 'Tell one person the real answer', d: 'When they ask how the baby is, tell them how you are.', to: '/family', go: 'Help with the words' },
      { t: 'Say yes to help', d: 'Let someone hold the baby while you sleep or eat. Rest is part of getting better.' },
      { t: 'See a psychiatrist free, by phone', d: 'Since May 2026, PTCL and Ufone offer mothers a free online consultation through the UPTCL app. No referral is needed.', to: '/helplines', go: 'More free care' },
      { t: 'Two slow minutes', d: 'Feeding time can be breathing time.', to: '/toolkit', state: { tool: 'breathe' }, go: 'Breathe with me' },
    ],
    help: ['It has lasted more than two weeks', 'It began weeks or months after the birth', 'You dread the days'], helpText: 'Tell your doctor, or the lady health worker who visits you. Postnatal depression usually gets better with treatment.', helpSrc: ['nhsPnd'],
    urgent: 'Sudden confusion, or seeing or hearing things that are not there, in the weeks after birth is an emergency. Go to a hospital or call 1122 now. Most mothers recover fully with the right treatment.', urgentSrc: ['nhsPpp'],
    other: 'Take a night feed, a meal or a load of washing without being asked. Don’t say “be grateful, the baby is healthy.” Say, “This is hard. You’re not doing it alone.”',
  },
  {
    id: 'online', t: 'Blackmail and', accent: 'harassment online', bg: '#1f3a4d', fg: '#e9f0ee',
    short: 'Threats, leaked photos, fake accounts.',
    lead: 'If someone is threatening to share your photos or chats, it is not your fault, whatever you sent. The shame belongs to the person doing it. There are people in Pakistan whose job is to help with exactly this.',
    notice: ['Threats to share your pictures, videos or chats', 'Demands for money, or for more pictures', 'A fake account using your name or face', 'Edited or AI-made images of you', 'Messages that will not stop'], noticeSrc: ['drfHelp'],
    know: 'You are far from the only one. In 2025 the Digital Rights Foundation’s helpline took 3,012 new complaints, and cases involving under-18s are rising.', knowSrc: ['drf2025'],
    now: [
      { t: 'Pause before you reply, pay or send', d: 'You don’t owe them an answer today. Talk to the helpline first.' },
      { t: 'Save the proof', d: 'Take screenshots with names, links and dates before you block or delete anything.' },
      { t: 'Call 0800-39393', d: 'Free and confidential, Monday to Friday, 9 am to 5 pm. They give legal advice, digital security help and counselling, and can guide you through a complaint to the cyber crime agency, NCCIA.', tel: '080039393', go: 'Call the helpline' },
    ],
    help: ['You can’t sleep, eat or think about anything else', 'You are being forced to meet someone', 'You feel there is no way out'], helpText: 'There is a way out, and it does not need you to face it alone. Tell one adult you trust today. If they react badly, tell another.', helpSrc: ['drfHelp'],
    urgent: 'If someone is threatening to hurt you, call 15. If you are thinking about ending your life, please reach a person now. This can be stopped, and it will pass.',
    other: 'Don’t ask why they sent it. Don’t take their phone away. Say, “I’m on your side. Let’s call together.”',
  },
  {
    id: 'food', t: 'Food and', accent: 'body worries', bg: '#4b5a3a', fg: '#f4f0df',
    short: 'When eating or your body fills your mind.',
    lead: 'Food can become a way of coping with feelings that have nowhere else to go. It can happen to anyone, of any size, and it is not vanity or weak will.',
    notice: ['Food or your body takes up most of your thoughts', 'Guilt, fear or panic around meals', 'Avoiding eating with other people, or hiding it', 'Feeling out of control', 'People close to you are worried'], noticeSrc: ['nhsEat'],
    know: 'Teenagers and young adults are affected most. With treatment, most people recover, and help works better early.', knowSrc: ['nhsEat', 'oxfordEat'],
    now: [
      { t: 'You don’t have to be sure', d: 'You don’t need a certain weight or a name for it. If it worries you, that is reason enough to ask for help.' },
      { t: 'Tell one safe person', d: 'Start with the feeling, not the food: “I’m struggling and I’d like you to come with me to a doctor.”', to: '/family', go: 'Help with the words' },
      { t: 'Mute what hurts', d: 'Unfollow accounts that make you feel worse about your body.' },
    ],
    help: ['You think you may have a problem with eating, even if you are not certain', 'Someone who loves you has noticed', 'You feel you can’t stop'], helpText: 'See a doctor first, because the body needs checking too. They can refer you to a psychologist or psychiatrist.', helpSrc: ['nhsEat'],
    urgent: 'If you faint, have chest pain or feel very weak, get medical help today.',
    other: 'Talk at a calm time, away from meals. Leave out weight and looks, even as a compliment. Offer to go with them.',
  },
  {
    id: 'men', t: 'Men who carry it', accent: 'quietly', bg: '#3f3a34', fg: '#f5ecdc',
    short: '“Mard ko dard nahi hota.” It does hurt.',
    lead: 'Many boys here grow up hearing that men don’t feel pain. So it comes out another way: a short temper, a sore back, long hours at work, long silences. That can be low mood too.',
    notice: ['Anger or irritability more than sadness', 'Headaches, aches or stomach trouble with no clear cause', 'Poor sleep, or sleeping far too much', 'Driving too fast, or taking other risks', 'Feeling flat, as if nothing reaches you'], noticeSrc: ['nimhMen'],
    know: 'Men are less likely to get treatment. When a man is depressed he can look angry instead of sad, so his family, and even his doctor, may miss it.', knowSrc: ['nimhMen', 'nimhMenDep'],
    now: [
      { t: 'Start with the body', d: 'If it is easier, book a doctor for the headaches or the sleep. Then say one more line: “I haven’t been myself lately.”', to: '/care', state: { at: 'note' }, go: 'Make a note for a visit' },
      { t: 'Talk side by side', d: 'It doesn’t have to be a serious sit-down. A drive, a walk or a cup of chai with one friend is a good place for one honest sentence.', to: '/family', go: 'Help with the words' },
      { t: 'Do it alone first, if you like', d: 'Fifteen quiet minutes, just reading and writing. Nobody else sees it.', to: '/sitting', go: 'Open One sitting' },
    ],
    help: ['It has gone on for more than two weeks', 'Your temper is frightening people you love', 'You are using something to get through the day'], helpText: 'Low mood can be treated, in men as in anyone. Asking is not weakness. It is what you would tell your brother to do.', helpSrc: ['whoDep'],
    urgent: 'If you are thinking about ending your life, please reach a person now. You don’t have to explain it well.',
    other: 'Don’t wait for him to bring it up. Do something together, then ask once, plainly: “You haven’t seemed like yourself. How are you, really?” Ask again next week.',
  },
  {
    id: 'away', t: 'Far from', accent: 'home', bg: '#2d4a63', fg: '#eef2ec',
    short: 'Hostels, new cities, working abroad.',
    lead: 'A new city, a hostel room, a job in another country. Everyone at home thinks you are living the dream. Some nights you just want to hear the noise of your own kitchen.',
    notice: ['A heavy feeling at mealtimes and at night', 'Crying after calls home, or avoiding the calls', 'Telling everyone you are fine', 'Staying in your room', 'Thinking everyone else has settled in'], noticeSrc: ['homesick', 'lonely'],
    know: 'You are not the odd one out. At one university, nearly two in three new students felt homesick in the first six weeks.', knowSrc: ['homesick'],
    now: [
      { t: 'Give your calls a time', d: 'A set time to call home gives you something to look forward to, and leaves the rest of the evening free for where you are.' },
      { t: 'Bring one thing from home', d: 'The same chai, the same bedsheet, a photo by the light switch. A small familiar thing makes a room yours.' },
      { t: 'Say yes once this week', d: 'One meal at a table with other people, one game, one class trip. You can leave early.', to: '/sitting', go: 'Plan one small step' },
    ],
    help: ['It isn’t easing after some weeks', 'You are missing classes, work or meals', 'You feel alone even when people are around'], helpText: 'Many universities and hostels have a counsellor. If yours doesn’t, the helplines here answer from any city, and you can speak in Urdu.', helpSrc: ['lonely'],
    urgent: 'If you feel unsafe where you live, or you are thinking of hurting yourself, please reach a person now.',
    other: 'Ask about the small things: what they ate, who they sat with. Don’t say “we sacrificed so much to send you.” Say, “You can always tell us if it’s hard.”',
  },
  {
    id: 'habit', t: 'When a habit', accent: 'takes over', bg: '#5b3b46', fg: '#fbeee6',
    short: 'Vapes, pills, charas, ice, alcohol.',
    lead: 'It may have started to stay awake for exams, to sleep, to fit in, or to stop feeling something. Then one day it stopped being a choice. This is a health problem, not a bad character.',
    notice: ['Trying to cut down and not being able to', 'Feeling ill or shaky without it', 'It costs you money, sleep, marks or friends', 'Hiding it from people', 'Someone who loves you is worried'], noticeSrc: ['hseDrugs'],
    know: 'You are not expected to do this on willpower. There is treatment, a doctor is a good place to start, and in Pakistan some of it is completely free.', knowSrc: ['nhsDrugs', 'anf'],
    now: [
      { t: 'Don’t stop suddenly on your own', d: 'If you use every day, or it is alcohol or sleeping pills, stopping overnight can be dangerous. Speak to a doctor first.', tel: '1123', go: 'Ask a doctor free on 1123' },
      { t: 'Ride out one craving', d: 'A craving rises, peaks and falls. You only have to get through this one, about as long as it takes to make a cup of chai.', sheet: 'chai', go: 'Make one cup of chai' },
      { t: 'Call 1415', d: 'The Anti-Narcotics Force helpline. Ask for its free treatment centres. Its Islamabad centre takes people aged 18 to 48.', tel: '1415', go: 'Call 1415' },
    ],
    help: ['You need more of it to feel the same', 'You feel sick when you stop', 'You are mixing it with other things'], helpText: 'Before you pay a private centre, visit it. Ask who the doctor is and whether family can visit. Never let anyone chain, beat or lock up someone you love in the name of treatment.', helpSrc: ['nhsDrugs'],
    urgent: 'If someone can’t be woken, is breathing slowly, has a fit or has chest pain, call 1122 now. Tell them what was taken. Nobody needs to be in trouble for asking for help.', urgentSrc: ['nhsStop'],
    other: 'Shouting and searching their room rarely work. Choose a time when they are sober, say what you have seen, not what they are, and offer to go with them.',
  },
  {
    id: 'anger', t: 'Anger that', accent: 'flares up', bg: '#7a3426', fg: '#fff0e4',
    short: 'Shouting, breaking things, regret after.',
    lead: 'Something small happens, and your whole body is on fire before you have thought. Then comes the regret. Anger is a normal feeling. What you do in the next few minutes is the part you can change.',
    notice: ['Heart racing, fists tight, feeling hot', 'Shouting, sulking, or breaking things', 'Feeling humiliated, or that nobody respects you', 'Being irritated by almost everything', 'Not being able to relax'], noticeSrc: ['nhsAnger'],
    know: '“Let it out” is poor advice. A review of 154 studies found that calming the body down eased anger. Hitting a bag or going for a run did not.', knowSrc: ['angerMeta'],
    now: [
      { t: 'Leave the room, not the person', d: 'Say, “I need ten minutes, then I’ll come back.” Go and make chai, and keep your word about coming back.', sheet: 'chai', go: 'Make one cup of chai' },
      { t: 'Breathe out longer than in', d: 'It is the quickest way to turn the heat down.', to: '/toolkit', state: { tool: 'breathe' }, go: 'Breathe with me' },
      { t: 'Look under the anger', d: 'Is there fear, shame, hurt or plain tiredness underneath? Finding the word makes the next talk easier.', to: '/toolkit', state: { tool: 'feel' }, go: 'Find the word' },
    ],
    help: ['You have hit, pushed or frightened someone', 'You use something to calm down', 'You have tried on your own and it keeps happening'], helpText: 'Ask a doctor or psychologist for help with anger. Talking therapy such as CBT is often used. Going protects the people you love.', helpSrc: ['nhsAnger'],
    urgent: 'If you are about to hurt someone, or yourself, walk out now and call 1122. If someone is hurting you at home, call 15.',
    other: 'Don’t match the volume. You can say, “I want to hear this, but not while we’re shouting.” If you are ever afraid of them, your safety comes first.',
  },
  {
    id: 'real', t: 'When the world', accent: 'feels different', bg: '#463d66', fg: '#f1edf7',
    short: 'Voices, or fears that others don’t share.',
    lead: 'You may hear a voice nobody else hears, or feel certain that people are watching you or plotting against you. It feels completely real. Some families call it saya, jinn or jadoo. Doctors call it psychosis, and it can be treated.',
    notice: ['Hearing or seeing things that others don’t', 'Being sure that someone wants to harm you', 'Thoughts racing so fast that others can’t follow you', 'Great distress, or acting very unlike yourself'], noticeSrc: ['nhsPsychosis'],
    know: 'Stress, a terrible event, drugs, childbirth or another illness can set it off. Treatment tends to work better when it starts early. In one Karachi study, people had waited about 15 months on average before they got it.', knowSrc: ['nhsPsychosis', 'dupKarachi'],
    now: [
      { t: 'Tell one person today', d: 'Say only this: “I am hearing or thinking things that frighten me. I need a doctor.”', to: '/family', go: 'Help with the words' },
      { t: 'See a psychiatrist soon', d: 'Government hospitals see people at low cost. Your family can keep praying for you too. One does not cancel the other.', to: '/helplines', go: 'Find care near you' },
      { t: 'Stay away from charas, ice and alcohol', d: 'Drugs and alcohol can bring this on, or bring it back.', to: '/topics/habit', go: 'If that is hard' },
    ],
    help: ['This is happening for the first time', 'You are not sleeping, eating or leaving the room', 'You want to stop a medicine you were given'], helpText: 'Treatment is usually medicine together with talking therapy and support for the family. Don’t stop a medicine suddenly, because it can all come back. Ask the doctor first.', helpSrc: ['nhsPsychosis'],
    urgent: 'If a voice tells you to hurt yourself or someone else, or you feel in danger, call 1122 or go to a hospital now.',
    other: 'Don’t laugh, and don’t argue about whether it is real. Say, “That sounds frightening. I’m with you.” Ask how it makes them feel, not what the voice says. Never let anyone beat, chain or starve them to drive it out.', otherSrc: ['mindVoices'],
  },
  {
    id: 'carer', t: 'When you are', accent: 'the carer', bg: '#3c5a4a', fg: '#f1efdf',
    short: 'Looking after a parent, a child, someone ill.',
    lead: 'You give the medicines, wait in hospital corridors, hide your own tears and tell the relatives that everything is fine. Somebody should ask how you are. So, how are you?',
    notice: ['Feeling stressed, lonely or overwhelmed', 'Guilt when you rest, and anger when you can’t', 'Sleeping badly', 'No time left for friends, work or your own health', 'Feeling worn out all the way through'], noticeSrc: ['mindCarer'],
    know: 'You are not weak, and you are not alone in this. In one Rawalpindi hospital, more than 6 in 10 people caring for someone with schizophrenia had signs of depression themselves.', knowSrc: ['carersPindi'],
    now: [
      { t: 'Hand over one thing', d: 'Choose one task and ask one person by name: “Can you sit with Abbu on Sunday, from four to six?”' },
      { t: 'Keep one hour that is yours', d: 'Put it in the week like a doctor’s appointment. Looking after yourself is good for them as well.', to: '/lifestyle', go: 'Pick something small' },
      { t: 'Say the hard part out loud', d: 'You can love someone and be tired of caring for them. A counsellor has heard it before and will not judge you.', to: '/helplines', go: 'Talk to someone' },
    ],
    help: ['You have felt low most days for two weeks', 'You are getting ill yourself', 'You are afraid of what you might say or do'], helpText: 'Tell your own doctor that you care for someone. It is part of your health, not a complaint.', helpSrc: ['mindCarerSelf'],
    urgent: 'If you feel you can’t go on, or you are afraid you might hurt the person you care for, please reach a person now.',
    other: 'Don’t say “you’re so strong.” Take a shift. Bring cooked food, sit with the patient, and send them out for an hour.',
  },
]
export const topicById = (id?: string) => TOPICS.find((x) => x.id === id)
