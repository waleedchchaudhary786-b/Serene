/* Ten longer articles for questions people in Pakistan really type at night. This file holds what every page needs to list
   them; the words themselves are in articleText.ts. Pairs are [English, Urdu]. */
export type Two = [en: string, ur: string]
export type Group = 'now' | 'study' | 'help' | 'others'
export type Article = {
  id: string; g: Group; t: Two; /** the second half of the title */ r: Two; s: Two; bg: string; fg: string
  src: string[]; more: { to: string; t: string; state?: object }[]; /** how many of its headings are numbered steps */ steps?: number; /** opens with a way to call for help */ urgent?: Two; mins: number
}
export const CHECKED: Two = ['30 December 2026', '30 دسمبر 2026']

export const GROUPS: { k: Group; t: Two; d: Two }[] = [
  { k: 'now', t: ['When it hits', 'جب کیفیت طاری ہو'], d: ['For the moment your body or your thoughts frighten you.', 'اس لمحے کے لیے جب آپ کا جسم یا خیالات آپ کو ڈرا دیں۔'] },
  { k: 'study', t: ['For students', 'طلبہ کے لیے'], d: ['Exams, results and living away from home.', 'امتحان، رزلٹ اور گھر سے دور رہنا۔'] },
  { k: 'help', t: ['Finding real help', 'صحیح مدد ڈھونڈنا'], d: ['What it costs, and how to know who you are trusting.', 'خرچ کتنا ہے، اور کیسے پتا چلے کہ آپ کس پر بھروسا کر رہے ہیں۔'] },
  { k: 'others', t: ['The people around you', 'آپ کے اپنے لوگ'], d: ['When family does not understand, or a friend is in danger.', 'جب گھر والے نہ سمجھیں، یا کوئی دوست خطرے میں ہو۔'] },
]

export const ARTICLES: Article[] = [
  { id: 'panic-attack-or-heart-attack', g: 'now', mins: 2, bg: '#8a3b2d', fg: '#fff3e8', t: ['Panic attack or heart attack?', 'پینک اٹیک یا دل کا دورہ؟'], r: ['How to tell, and when to call 1122', 'فرق کیسے سمجھیں، اور 1122 پر کب کال کریں'],
    s: ['They can feel the same. What to do when you cannot be sure.', 'دونوں ایک جیسے لگ سکتے ہیں۔ جب یقین نہ ہو تو کیا کریں۔'],
    urgent: ['New chest pain, trouble breathing or fainting right now? Don’t read on. Call.', 'ابھی سینے میں نیا درد، سانس میں دشواری یا بے ہوشی ہے؟ آگے نہ پڑھیں۔ کال کریں۔'],
    src: ['nhsPanic', 'ahaHeart', 'rescue1122'], more: [{ to: '/understand/anxiety', t: 'Anxiety guide' }, { to: '/helplines', t: 'Helplines' }] },
  { id: 'ghabrahat-at-night', g: 'now', mins: 2, bg: '#27335a', fg: '#eef0f8', t: ['Ghabrahat at night', 'رات کی گھبراہٹ'], r: ['What to do when you wake up at 3 AM', 'رات کے تین بجے آنکھ کھل جائے تو کیا کریں'],
    s: ['Five small steps for the hour when everyone else is asleep.', 'اس گھڑی کے لیے پانچ چھوٹے قدم جب سب سو رہے ہوں۔'],
    src: ['nhsSleep', 'nhsPanic'], more: [{ to: '/understand/anxiety', t: 'Anxiety guide' }, { to: '/understand/insomnia', t: 'Insomnia guide' }] },
  { id: 'waswas-or-ocd', g: 'now', mins: 2, bg: '#5a4a72', fg: '#f6eff8', t: ['Waswas or OCD?', 'وسوسہ یا او سی ڈی؟'], r: ['Understanding the difference', 'فرق کو سمجھنا'],
    s: ['When a doubt keeps coming back, in wudu, in prayer, in your head.', 'جب شک بار بار لوٹ آئے، وضو میں، نماز میں، ذہن میں۔'],
    src: ['nimhOcd', 'nhsOcdTreat'], more: [{ to: '/topics/ocd', t: 'OCD guide' }, { to: '/care', t: 'Your first visit' }] },
  { id: 'night-before-board-exam', g: 'study', mins: 2, bg: '#2b5463', fg: '#edf5f3', t: ['The night before a board exam', 'بورڈ کے امتحان سے ایک رات پہلے'], r: ['What to do when you cannot sleep', 'جب نیند نہ آئے تو کیا کریں'],
    s: ['Pack the bag, close the book, and let the night be a night.', 'بستہ تیار کریں، کتاب بند کریں، اور رات کو رات رہنے دیں۔'],
    src: ['nhsExams', 'cdcSleep'], more: [{ to: '/programs/exams', t: 'Exam calm' }, { to: '/understand/insomnia', t: 'Insomnia guide' }] },
  { id: 'failed-fsc-or-a-levels', g: 'study', mins: 2, bg: '#56612f', fg: '#f8f5e2', t: ['Failed FSc or A Levels?', 'ایف ایس سی یا اے لیولز میں فیل؟'], r: ['What should I do now?', 'اب مجھے کیا کرنا چاہیے؟'],
    s: ['A bad result changes the plan. It does not end the road.', 'خراب رزلٹ منصوبہ بدلتا ہے، راستہ ختم نہیں کرتا۔'],
    src: ['bise'], more: [{ to: '/programs/results', t: 'Results week' }, { to: '/family', t: 'Talking with family' }] },
  { id: 'hostel-mental-health-guide', g: 'study', mins: 3, bg: '#a2562f', fg: '#fff4e6', t: ['Living in a hostel, away from home', 'گھر سے دور، ہاسٹل کی زندگی'], r: ['A mental health guide for students', 'طلبہ کے لیے ذہنی صحت کی رہنمائی'],
    s: ['Missing home is not weakness. Five ways to make a room feel like yours.', 'گھر کی یاد کمزوری نہیں۔ کمرے کو اپنا بنانے کے پانچ طریقے۔'],
    src: ['hostelPk'], more: [{ to: '/topics/away', t: 'Far from home' }, { to: '/programs/exams', t: 'Exam calm' }] },
  { id: 'therapy-cost-pakistan', g: 'help', mins: 2, bg: '#2f5d50', fg: '#f3ecdf', t: ['How much does therapy cost in Pakistan?', 'پاکستان میں تھراپی پر کتنا خرچ آتا ہے؟'], r: ['And where can you get free help?', 'اور مفت مدد کہاں سے مل سکتی ہے؟'],
    s: ['What to ask before you book, and three places that may cost nothing.', 'بکنگ سے پہلے کیا پوچھیں، اور تین جگہیں جہاں شاید کچھ خرچ نہ ہو۔'],
    src: ['therapyCost', 'taskeenWell', 'fmuPsych'], more: [{ to: '/care', t: 'Your first visit' }, { to: '/helplines', t: 'Helplines' }] },
  { id: 'verify-psychologist-pakistan', g: 'help', mins: 2, steps: 5, bg: '#34516e', fg: '#eef3f8', t: ['Is this psychologist qualified?', 'کیا یہ ماہرِ نفسیات مستند ہے؟'], r: ['How to check in Pakistan', 'پاکستان میں تصدیق کیسے کریں'],
    s: ['Five checks to make before you trust someone with your story.', 'کسی کو اپنی بات سونپنے سے پہلے پانچ باتیں جانچ لیں۔'],
    src: ['hec', 'hecPqr', 'ahpc', 'ahpcReg', 'phc', 'pmdc'], more: [{ to: '/care', t: 'Your first visit' }] },
  { id: 'depression-and-imaan', g: 'others', mins: 2, bg: '#1f5a63', fg: '#eaf5f3', t: ['When your family blames nazar or weak faith', 'جب گھر والے نظر یا کمزور ایمان کو وجہ کہیں'], r: ['What to say', 'کیا کہیں'],
    s: ['You can pray and seek treatment. Words for saying so at home.', 'دعا بھی، علاج بھی۔ گھر میں یہ بات کہنے کے الفاظ۔'],
    src: ['whoRights'], more: [{ to: '/family', t: 'Talking with family' }] },
  { id: 'friend-talking-about-suicide', g: 'others', mins: 3, steps: 5, bg: '#3c3a63', fg: '#f3f0fa', t: ['A friend who talks about dying', 'جب کوئی دوست مرنے کی باتیں کرے'], r: ['How to help', 'مدد کیسے کریں'],
    s: ['Ask directly, listen, and do not keep it secret.', 'سیدھا پوچھیں، سنیں، اور اسے راز نہ رکھیں۔'],
    urgent: ['Is someone in danger right now? Stay with them, and call.', 'کیا کوئی ابھی خطرے میں ہے؟ اس کے پاس رہیں، اور کال کریں۔'],
    src: ['whoSuicideQa', 'nimhFaq', 'rescue1122'], more: [{ to: '/someone', t: 'Worried about someone' }, { to: '/understand/suicidal-thoughts', t: 'Suicidal thoughts guide' }, { to: '/helplines', t: 'Helplines' }] },
]
export const articleById = (id?: string) => ARTICLES.find((a) => a.id === id)
