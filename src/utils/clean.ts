/* Hides swear words and slurs in the companion chat, in English, Roman Urdu and Urdu script.

   Two rules decide what is on this list:
   1. Nothing a person might need to say to get help is ever hidden. Words about abuse, assault, sex, the body, drugs or suicide
      are not here, and the crisis check (safety.ts) always reads the message as it was typed, before anything is hidden.
   2. Words with an everyday meaning are left out or need their neighbours: chutti (holiday), gand (dirt), "chod do" (leave it),
      "kar lun" (let me do it), "behen chod gayi" (my sister left), kutta (a dog), haram, "job chut gayi" (lost the job).

   No lookbehind in the patterns: older iPhones cannot read it and the page would not open. */

const LEET: Record<string, string> = { '@': 'a', $: 's', 0: 'o', 1: 'i', 3: 'e', '!': 'i' }
const SAME: Record<string, string> = { ي: 'ی', ى: 'ی', ك: 'ک', ه: 'ہ', ة: 'ہ' }
const letter = (c?: string) => !!c && /[a-z*@$!013]/i.test(c)

/** The message in plain letters, with a note of where each one came from: lower case, sh1t → shit, s.h.i.t → shit, and Urdu
    without vowel marks and with one form of each letter. Working on this keeps the patterns simple, so none can be slow. */
function plain(text: string) {
  let s = ''
  const at: number[] = []
  const drop = new Set<number>()
  for (const m of text.matchAll(/(?:^|[^\p{L}])((?:[a-z*][.\-_]){2,}[a-z])(?![a-z])/giu)) for (let k = m.index; k < m.index + m[0].length; k++) if (/[.\-_]/.test(text[k])) drop.add(k)
  for (let i = 0; i < text.length; i++) {
    let c = text[i].toLowerCase()
    if (drop.has(i) || c.length !== 1 || /[\u064B-\u0652\u0670\u0640\u200c\u200d]/.test(c)) continue
    if (LEET[c] && letter(text[i + 1]) && /[a-z]/i.test((text[i - 1] ?? '') + (text[i + 1] ?? '') + (text[i + 2] ?? ''))) c = LEET[c]
    c = SAME[c] ?? c
    if (/\s/.test(c)) { if (s.endsWith(' ')) continue; c = ' ' }
    s += c; at.push(i)
  }
  return { s, at }
}

/** "shit" → finds shiiit and sh*t too. Brackets, bars and question marks keep their regex meaning, and ~ is any ending. */
const loose = (w: string) => w.replace(/[a-z]/g, (c) => `(?:[${c}${'aeiou'.includes(c) ? '*' : ''}]{1,8})`).replace(/~/g, '[a-z]*')

const ENGLISH = [
  '(mother|mutha|mofo)?(f|ph)u(c|k|ck|q)k?(er|ers|a|as|ing|in|ed|s|face|head|boy|wit|up|off)?', 'mofo', 'fck(ing|er|ed|in)?', 'fk(ing|er)', 'stfu',
  '(bull|horse|dip|bat)?shit(s|ty|e|head|heads|ting|ter|hole)?', 'sht', '(son of a )?bitch(es|y|ing|ass)?', 'biatch', 'btch', 'biyatch',
  '(jack|dumb|smart|fat|lazy)?ass(hole|holes|hat)?', 'arsehole(s)?', 'bastard(s)?', 'cunt(s)?', 'twat(s)?', 'wank(er|ers|ing)', 'dick(s|head|heads)?', 'cock(s|sucker|suckers)?',
  'puss(y|ies)', 'whor(e|es|ing)', 'slut(s|ty)?', 'blow ?job(s)?', 'hand ?job(s)?', 'cum(shot|ming)', 'dildo(s)?', 'tits', 'milf(s)?',
  'nigg(er|a)(s|z)?', 'fag(s|got|gots)?', 'trann(y|ies)', 'retard(s|ed)?', 'kike(s)?', 'chink(s)?',
]
const ROMAN = [
  'chh?(u|oo)t(i|e)?y(a|e|ay|aa|on|apa|ap|um|ey)', 'chh?(u|oo)tia(pa)?', 'chh?utye', '(ph|f)udd?(i|y|u|oo)',
  '(behen|bhen|behn|bahen|behan|bahan|bhan|bhain|bhein|bhn|pen|pehn)(ke)?ch(o|u)dh?(e|a|i|on)?', '(behen|bhen|behn|bahen|behan|bahan|bhan|bhain|bhein|bhn|pen|pehn) (ke )?ch(o|u)dh?(e|a|i)?(?! (ga|gy|ke|ka|k|di|de|do|ra|ja|ch))', 'bhench', '(mader|madar|mather|mother|madr|mada|modar|mathar|madher|madhar) ?ch(o|u)dh?(e|a|i)?', 'machod', 'ch(o|u)du', 'chud(ai|aai|wa|wana|wati|akkar)',
  'ga+ndu(on|ay)?', 'gaand(u|oo)?', 'gand (mar|maar|mara|marao|marwa|phat|fat)~', '(bund|bond) (mar|maar|mara|marwa)~',
  'lund', 'l(au|aw|o)d(a|ay|e|u|oo)', 'lavde', 'bh?kl', 'bsdk', 'bh(o|oo|u)s(a|ad|ar|d|r|dh)(i|a|e|iki|ike|i ke|i wale|iwala|iwale|i kay)', 'bh?(e|a)hn? ke lo?a?de',
  'r(a|u)ndi(yan|yon|yo|baz|bazi|khana| khana| ka bacha| ki aulad| ke bache)?', 'kanjar(i|on|khana| khana)?', 'kanjri', 'gashti(yan)?', 'bhadw(a|e|ay|ey|i)',
  'haraa?mi(yon|on|pan)?', 'haram ?(zada|zade|zaday|zadi|zadey|zaada|zaadi|khor|khorr)', 'kam(i|ee)n(a|ay|ey|i|ee|o|on|aa)', 'kutiya', 'kutt?(e|ay|a|ey|i|y) (ke|ka|ki|kay|k) (bach|pil)~', 'kutt?(a|e|ay|i) (kam(i|ee)n)~',
  '(suar|suwar|soowar|sooar|suvar) (ke|ka|ki|kay|k) (bach|aulad)~', 'tatt(i|e|ay|y)', 'jh(a|aa)nt(u|oo|on)?', '(ull?u|oolu|ulloo) (ka|ke|kay|k|ki) p(a|u)tt?h?(a|e|ay|ey|i)', 'teri maa? ki (aankh|ankh|chh?(u|oo)t)',
]
// "choot" and "chut" are a swear word, but also how people write that something slipped away or was left behind
const CHUT = 'ch(?:o{2,8}|u{1,8})t(?! (?:ga|gy|ja|ra|rh|na|ni|ch|k|h|t))'

const URDU = [
  'چوتی(ا|ے|ہ|وں|اپا|اپہ)', 'چوت', '(بہن|بھین|بہین|بھن|پین) (کے )?چود(وں|و|ا|ی)?', '(مادر|مدر|ماں|ما) چود(وں|و)?', 'چد(ائی|وا|وانا|کڑ)', 'گانڈ(و|ؤ|وؤں)?', 'گاںڈو', 'لنڈ', 'لوڑ(ا|ے|و)', 'لوڈے',
  'رنڈی(اں|وں)?', 'رنڈوے', 'کنجر(ی|وں|یاں|خانہ)?', 'گشتی(?! (پولیس|ٹیم|دست))', 'بھڑو(ا|ے|وں)', 'بھوسڑی', 'بھوسڑ(ا|ے)', 'حرامی(وں)?', 'حرام ز(ا|)د(ہ|ی|ے|گی|وں)', 'حرام خور', 'کمین(ہ|ی|ے|وں)', 'کتیا', 'کت(ے|ا) (کے|کا|کی) (بچ|پل)(ے|ہ|ی|ا)',
  'سو+ر (کے|کا|کی) (بچ|اولاد)(ے|ہ|ی|)', 'سؤر (کے|کا) بچ(ے|ہ)', 'ٹٹی', 'ٹٹے', 'جھانٹ(و|وں)?', 'پھد(ی|و)', 'ال+و (کا|کے|کی) پٹھ(ا|ے|ی|ہ)',
]

const all = [...[...ENGLISH, ...ROMAN].map(loose), CHUT, 'f\\*{2,8}k?(?:ing|er|ed)?', 's\\*{2,8}t', 'b\\*{3,8}h?', 'a\\*{2,8}(?:hole)?', 'f u c k', 's h i t',
  ...URDU.map((w) => w.replace(/ /g, ' ?'))]
// the group for the character before the word stands in for a lookbehind; every other group is made silent
const RE = (() => {
  try { return new RegExp(`(^|[^\\p{L}\\p{N}])(${all.map((x) => x.replace(/\((?!\?)/g, '(?:')).join('|')})(?![\\p{L}\\p{N}])`, 'gu') } catch { return null } // a very old browser: the chat works, unfiltered
})()

/** Hides each swear word behind dots, keeping its first letter so the sentence still reads. */
export function clean(text: string): { text: string; hidden: number } {
  if (!RE || !text) return { text, hidden: 0 }
  const { s, at } = plain(text)
  let out = '', from = 0, hidden = 0
  for (const m of s.matchAll(RE)) {
    const a = at[m.index + m[1].length], z = at[m.index + m[0].length - 1] + 1
    out += `${text.slice(from, a)}${/\p{L}/u.test(text[a]) ? text[a] : '•'}•••`
    from = z; hidden++
  }
  return { text: out + text.slice(from), hidden }
}

/** Asking the companion for sexual talk or pictures. */
const ASKS = /\b(?:send|show|give)\s+(?:me\s+)?(?:your\s+|ur\s+|some\s+)?(?:nudes?|naked|boobs|sexy)|\b(?:talk|speak)\s+dirty|\b(?:sext|sexting|sex\s*chat|cybersex)\s+(?:with\s+(?:me|u)|karo|karein|karogi)|\b(?:have|do)\s+sex\s+with\s+me\b|\bwanna\s+(?:sext|have\s+sex)|\b(?:nangi|nude|sexy)\s+(?:tasveer\w*|pics?|photos?|video\w*|baat\w*)\s+(?:bhej\w*|dikha\w*|kar\w*|send)|(?:ننگی|سیکسی)\s+(?:تصویر\S*|ویڈیو\S*|باتیں)\s+(?:بھیج|دکھا|کر)/iu
/** Someone telling us what another person said or did. That is a disclosure, never a request, so it always gets a listening reply. */
const TELLS = /\b(?:he|she|they|him|her|someone|somebody|guy|man|boy|girl|friend|bf|gf|boyfriend|girlfriend|teacher|cousin|uncle|ex|people|asks?|asked|asking|said|says|told|tells|wants?|forc\w*|pressur\w*|threat\w*|blackmail\w*|woh?|usne|us ne|unho\w*|koi|larka|ladka|kehta|kehti|kehte|keh|bola|boli|bolta|majboor|dhamki)\b|کہتا|کہتی|کہتے|کہا|مجبور|دھمکی|وہ|کوئی/iu
export const asksForSex = (text: string) => ASKS.test(text) && !TELLS.test(text)

/** Mostly swearing, with little else said. */
export function mostlySwearing(text: string) {
  const c = clean(text)
  return c.hidden > 0 && c.text.split(/\s+/).filter((w) => /[\p{L}]{2,}/u.test(w)).length <= 2
}
