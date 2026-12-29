/* Roman Urdu has no fixed spelling: neend, nind, nend and neendh are one word. Everything here works on a folded form, where
   long and short vowels, doubled letters and look-alike letters are the same, so people can type the way they text. */

/** One spelling for the many: "Bohaat gHabrahatt" and "bohat ghabrahat" fold to the same thing. */
export const fold = (s: string) => s.toLowerCase().normalize('NFKC').replace(/[’'`‘]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ')
  .replace(/ph/g, 'f').replace(/q/g, 'k').replace(/w/g, 'v').replace(/x/g, 'ks')
  .replace(/ee|ii|ea/g, 'i').replace(/oo|ou/g, 'u').replace(/a+/g, 'a').replace(/([^aeiou\d\s])\1+/g, '$1')
  .replace(/(ay|ey|ai|e|y)(?=\s|$)/g, 'i').replace(/([aiu])h(?=\s|$)/g, '$1').replace(/n(?=\s|$)/g, 'n').trim()

/** A word at the start of a word: "rage" is not found in "average", and short words must stand alone. */
export function hasWord(text: string, w: string) {
  let i = text.indexOf(w)
  const L = /[\p{L}\p{N}]/u
  while (i >= 0) {
    const a = text[i - 1], z = text[i + w.length]
    if ((!a || !L.test(a)) && (!z || !L.test(z) || (w.length > 3 && /^(s|es|ed|d|ing|y|ful|ness|less)?(?![\p{L}\p{N}])/u.test(text.slice(i + w.length))))) return true
    i = text.indexOf(w, i + 1)
  }
  return false
}

const MARKS = new Set(['hai hain hoon hun hu ho nahi nahin nai nhi mujhe mujhy mujhay mujh mein mai main mera meri mere mery kya kia kyun kyu kiun bohat bohot bahut buhat boht bht raha rahi rahe rhi rha gaya gayi aur lekin magar kuch kuchh sab koi hota hoti karna karoon krna krta karta karti kar rahta jata jati aata aati ati lagta lagti lgta lag apne apni apna tha thi yaar ab bhi se ka ki ke ko ne woh wo yeh ye'].join(' ').split(' ').map(fold))
// English words that fold into one of the marks above: "hi" would read as "hai", "me" as "mai"
const NOT = new Set('hi hey he me my we may be by bye see sea say she the they key so to who use lag'.split(' '))
/** Is this written in Roman Urdu? Two everyday words are enough, or one in a very short message. */
export function isRoman(text: string) {
  if (/[\u0600-\u06ff]/.test(text)) return false
  const w = fold(text.toLowerCase().split(/[^\p{L}\p{N}’'`]+/u).filter((x) => !NOT.has(x)).join(' ')).split(' '), EN = /\b(the|and|my|is|am|are|you|this|that|with|have|feel|what|how|because)\b/i
  const n = w.filter((x) => MARKS.has(x)).length
  return EN.test(text) ? n >= 3 : n >= 2 || (n === 1 && (w.length < 4 || w.some((x) => WORDS.has(x))))
}

export type Theme = 'sleep' | 'anxiety' | 'tired' | 'pressure' | 'family' | 'lonely' | 'low' | 'angry' | 'relationship' | 'grief' | 'habit' | 'better'
/* words, in any spelling that folds the same, with the English words the search box knows them by */
const LEX: [string, string, Theme?][] = [
  ['neend nind nend sona soya soti sota jaagta jagta jagti raat raatko', 'sleep', 'sleep'],
  ['ghabrahat ghabrat gabrahat ghabra ghabrata pareshan pareshaan pareshani dar darr darta darti khauf khof bechaini baichaini fikar fikr tension', 'anxi', 'anxiety'],
  ['thak thaka thaki thakan thakawat thakgaya', 'tired', 'tired'],
  ['imtihan imtehan parhai padhai parhna parha nateeja natija result paper papers', 'exam', 'pressure'], ['kaam naukri nokri', 'work', 'pressure'],
  ['ammi abbu abba ama walid walida walidain waldain gharwale gharwalay gharwalon ghar bhai behen behan bhen susral shohar shauhar biwi baji', 'family', 'family'],
  ['akela akeli akelapan akelay tanha tanhai', 'lonely', 'lonely'],
  ['udaas udas udasi udaasi dukhi dukh rona rota roti ro mayoos mayus mayoosi mayusi afsurda khali', 'low mood', 'low'],
  ['gussa ghussa gusa ghusa gusse ghusse ghussay cheekhna chillana', 'anger', 'angry'],
  ['dost dosti', 'friend', 'relationship'], ['pyar piyar mohabbat muhabbat dhoka rishta rishtay mangni talaq', 'breakup', 'relationship'],
  ['wafat inteqal intikal maut mout guzar janaza yateem ghum gham', 'grief', 'grief'],
  ['nasha nashay nashe charas sigret cigarette sutta', 'habit', 'habit'],
  ['shukriya shukria behtar behter', 'support', 'better'],
  ['sans saans dam', 'breath'], ['waswasa waswasay wasway vehem weham', 'waswas'], ['madad help', 'help'], ['ilaj ilaaj daktar doctor dawai dawa', 'doctor'],
  ['bacha bachay bache bachi', 'baby'], ['jinn jin saya jadu jadoo nazar', 'jadoo'], ['awaz awazein awazain', 'voices'], ['kahani', 'story'], ['chai', 'chai'], ['dil dhadkan', 'heart'], ['namaz dua ramzan ramadan', 'ramadan'], ['masla maslay', 'problem'], ['khana', 'eating'],
]
const WORDS = new Map<string, { en: string; th?: Theme }>()
for (const [ws, en, th] of LEX) for (const w of ws.split(' ')) WORDS.set(fold(w), { en, th })

// "dil nahi lagta": nothing feels worth doing
const NO_HEART = /\bdil (?:na?hi?n?|ni) lag/
/** The English words behind a Roman Urdu search, or null when none is known. "neend nahi aati" → ["sleep"]. */
export function romanTerms(q: string): string[] | null {
  if (NO_HEART.test(fold(q))) return ['low mood']
  const out = [...new Set(fold(q).split(' ').flatMap((w) => WORDS.get(w)?.en ?? []))]
  return out.length ? out : null
}

/** What a Roman Urdu message is mostly about. */
export function romanTheme(text: string): Theme | null {
  const n = new Map<Theme, number>()
  for (const w of fold(text).split(' ')) { const th = WORDS.get(w)?.th; if (th) n.set(th, (n.get(th) ?? 0) + (th === 'family' || th === 'pressure' || th === 'relationship' ? 1 : 1.5)) /* what it feels like counts for more than where it happens */ }
  if (NO_HEART.test(fold(text))) n.set('low', (n.get('low') ?? 0) + 2)
  return [...n].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null
}

/** Replies in the same Roman Urdu the person used. No gendered verbs for either side where it can be helped. */
export const ROMAN_REPLIES: Record<Theme | 'crisis' | 'stay' | 'any' | 'rude' | 'sexual' | 'blackmail', string[]> = {
  crisis: ['Shukriya ke aap ne yeh baat batayi. Afsos hai ke aap itni takleef mein hain. Aap ko is waqt ek insaan ka saath chahiye, aur yeh mere bas mein nahi. Meharbani kar ke abhi in mein se kisi ko call karein. Kya aap is waqt mehfooz hain?'],
  stay: ['Aap akele nahi hain. Kya kisi se rabta ho saka? Agar nahi, to oopar diye gaye numbers mein se kisi ek par abhi call karein. Sab kuch samjhana zaroori nahi, bas itna kehna kaafi hai ke “main theek nahi hoon”.'],
  sleep: ['Raat bhar jaagna bohat thaka deta hai, aur akela bhi kar deta hai. Jab batti band hoti hai to zehn mein sab se zyada kya chalta hai?', 'Raat mein har baat badi lagti hai. Yeh neend ka masla kab se chal raha hai?'],
  anxiety: ['Yeh bohat mushkil lagta hai, jaise poora jism alert par ho. Is waqt jism mein sab se zyada kahan mehsoos ho raha hai?', 'Jab dimagh daud raha ho to rukna namumkin lagta hai. Is waqt sab se badi fikar kya hai?'],
  tired: ['Lagta hai aap kaafi arse se khaali tank par chal rahe hain. Aaj kal sab se zyada kya thaka raha hai?'],
  pressure: ['Yeh bohat bojh hai. Zyada bhaari kya lagta hai, kaam ki miqdaar ya logon ki umeedein?', 'Jab sab kuch ek result par tika ho to saans lena bhi mushkil hota hai. Is hafte ki kaun si ek cheez thori halki ho sakti hai?'],
  family: ['Ghar ki baatein sab se mushkil hoti hain, kyunke wahan se uth kar jaana aasaan nahi. Kya hua hai?', 'Lagta hai ghar mein sukoon nahi mil raha. Aap yeh sab roz kaise sambhaal rahe hain?'],
  lonely: ['Yeh sab akele uthana bohat dard deta hai. Acha kiya ke yahan bataya. Kya koi ek bhi insaan hai jis se pehle thori si baat ho saki ho?'],
  low: ['Yeh bohat bhaari lagta hai. Ise alfaaz dene ka shukriya. Aisa kab se mehsoos ho raha hai?', 'Is tarah ka khaali pan insaan ko thaka deta hai. Aaj ka din kaisa guzra?'],
  angry: ['Itna gussa aksar tab aata hai jab koi aham cheez toot jaye ya koi sune hi nahi. Kya hua tha?', 'Gussa aana ghalat nahi. Yahan ise saaf suthra karne ki zaroorat nahi. Is ke neeche kya hai, dukh, dar ya thakan?'],
  relationship: ['Rishte aur dostiyan sab se zyada dukh de sakti hain. Aap dono ke beech kya hua?'],
  grief: ['Bohat afsos hua. Kisi ko khona har insaan par alag guzarta hai, aur is ka koi sahi tareeqa nahi. Kya aap un ke baare mein kuch batana chahenge?'],
  habit: ['Yeh batana aasaan nahi tha, shukriya. Talab aksar chand minute mein guzar jati hai. Yeh zyada kab uthti hai?'],
  better: ['Yeh sun kar acha laga. Sab se zyada kis cheez ne madad ki? Agli dafa ke liye yaad rakhne wali baat hai.'],
  rude: ['Kuch alfaaz chhupa diye hain, lekin un ke peeche ki takleef nahi. Yahan itna gussa hona theek hai. Kya hua?'],
  blackmail: ['Is mein aap ka koi qasoor nahi, chahe kuch bhi bheja ho. Abhi jawab na dein, paise na dein aur kuch na bhejein. Naam, link aur tareekh ke saath screenshots rakh lein, phir Digital Rights Foundation ko 0800-39393 par call karein. Yeh muft hai, peer se jumma, subah 9 se shaam 5 tak. Agar jaan ka khatra ho to 15 par call karein. Kya koi bharosay ka insaan hai jise abhi bata sakein?'],
  sexual: ['Is baare mein yahan baat nahi ho sakti. Agar is se jurri koi baat pareshan kar rahi hai, ya koi aap par dabao daal raha hai, to bata sakte hain. Aaj kaisa mehsoos ho raha hai?'],
  any: ['Aap ki baat sun li. Thora aur batayenge?', 'Yeh mushkil lagta hai. Is mein sab se bhaari hissa kaun sa hai?', 'Batane ka shukriya. Aaram se, jis tarteeb mein bhi aaye. Aur kya chal raha hai?'],
}
