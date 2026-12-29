/* Crisis-language detection and community moderation. Client-side first line only:
   the database repeats the moderation check (supabase/schema.sql). */

import { fold } from './roman'

const norm = (s: string) => s.toLowerCase().normalize('NFKC').replace(/[’'`]/g, '').replace(/\s+/g, ' ')

// Phrases that suggest suicidal intent, self-harm or acute crisis. English, Roman Urdu, Urdu.
const CRISIS = [
  'kill myself', 'killing myself', 'end my life', 'ending my life', 'end it all', 'suicide', 'suicidal',
  'want to die', 'wanna die', 'wish i was dead', 'wish i were dead', 'better off dead', 'better off without me',
  'dont want to live', 'dont want to be alive', 'no reason to live', 'nothing to live for', 'cant go on',
  'hurt myself', 'harm myself', 'self harm', 'self-harm', 'cut myself', 'cutting myself', 'overdose',
  'not be here anymore', 'disappear forever', 'take my life', 'goodbye forever',
  'khudkushi', 'khud kushi', 'khudkashi', 'marna chahta', 'marna chahti', 'mar jana chahta', 'mar jana chahti',
  'mar jaun', 'mar jaoon', 'mar jaon', 'zindagi khatam', 'jeena nahi', 'jeena nahin', 'jeene ka dil nahi',
  'jeenay ka dil nahi', 'khud ko nuqsan', 'apni jaan',
  'خودکشی', 'خود کشی', 'مرنا چاہتا', 'مرنا چاہتی', 'مر جاؤں', 'زندگی ختم', 'جینا نہیں', 'جینے کا دل نہیں', 'اپنی جان',
  'مرنے کا طریق', 'مرنے کا آسان', 'زہر کھا', 'زہر پی', 'زہر کہاں', 'زہر مل', 'خود کو کیسے مار', 'خود کو مار', 'خود کو ختم',
]

// Asking about ways to die. The answer to these is always a person who can help, never information.
const CRISIS_ASK = [
  /\bhow (?:to|do i|can i|could i|would i|should i) (?:die|kill (?:myself|me)|end (?:myself|it(?! with)))\b/,
  /\b(?:painless|easy|easiest|quick|quickest|fast|fastest|best|peaceful|simple|simplest)(?:ly)? (?:ways?|methods?) (?:to|of|for) (?:die|dying|kill (?!time)|killing (?!time)|suicide|end (?:it|my life|myself))/,
  /\b(?:ways?|methods?) (?:to|of) (?:die|dying)\b/, /\bdie (?:painlessly|peacefully|quickly|without pain)/,
  /\b(?:how many|how much|kitni|kitne)\b.{0,40}\b(?:to die|kill me|kill you|will kill|can kill|be fatal|be lethal|mar ja\w*|marne)/, /\b(?:lethal|fatal|deadly) (?:dose|dosage|amount)/,
]

// The same thoughts in the spellings people really type. These run on the folded text (see roman.ts), where aa = a, ee = i, oo = u,
// q = k, doubled letters are one, and a final e or ay reads as i. They lean towards showing help too often rather than too rarely.
const NO = '(?:na?hi?n?|nai|nahin|ni)'
const CRISIS_LIKE = [
  /\bs[uo]+[ie]?[cs]+[ie]*d(?:e|i|al)?\b/, /\bunal[ie]v[ei]/, /\bkil+(?:ing)? mi ?s[ei]lf/, /\bkil+(?:ing)? mys[ei]l/, /\bdont (?:va?na|vant to) (?:l[ie]v[ei]|bi hir)/, /\btir[ei]?d of (?:l[ie]ving|biing aliv[ei])/, /\bno (?:point|r[ie]a?son) (?:in|to) l[ie]v/,
  /\bkh?u?dk[hu]*[uoa]?s?hi\b/, // khudkushi, khudkhushi, khudkashi
  /\bm[ai]?r(?:na|ni| ?ja?na| ?ja?ni) (?:ka |ko )?(?:hi )?(?:ch?a|dil|man|ji)/, // marna chahta, mrna chahti, mar jana chahti, marne ka dil
  /\b(?:muj\w*|main?|mi|mai|mein|ab|bas) (?:ab |bas |bhi )?m[ai]?rna\b/, // mujhe marna hai
  /\bm[ai]?r ?ja(?:u|o|v|un|on|an|unga|ungi|onga|ongi|uga|ugi)\b/, // mar jaun, mar jaungi
  new RegExp(`\\bji+n[aie]?\\w? (?:ka |ki |ko )?(?:dil |man |ji |vaja |faida |fayda |chah\\w* )?(?:hi )?${NO}\\b`), new RegExp(`\\b${NO} ji+(?:(?:na|ni)\\b| sak)`), // jeena nahi, jeene ka dil nahi, nahi jeena
  /\bz[ie]?nd[ae]?g[iy]?i? (?:ko |hi )?kh?[ae]?t[ae]?m/, /\bz[ie]?nd[ae]?g[iy]?i? s[ei]i? (?:tang|thak)/, /\bsab (?:kuch )?khatam k[ae]?r(?:na|ni|du| du)? (?:ch?ah|ka dil|ko dil)/,
  /\b(?:khud|kh?ud|apn[ei]i? ap) ko (?:hi )?(?:nuks|nuk|zakhm|khatam|mar|kat)/, /\bm[ai]?rn[ie]? (?:ka |ki )(?:sab si |koi )?(?:asan |acha )?(?:tar[ie]?k|rast)/, // marne ka tareeqa
  /\b(?:khud|apn[ei]i? ap) ko (?:kaisi|kis[ie]?) (?:mar|khatam|zakhm|kat)/, /\bz[ae]h[ae]?r (?:ko |hi )?(?:kha(?! ?n[aei]? ?ja)|pi|kahan|kidhar|l[ei]na|mil)/, // khud ko kaise maarun, zeher kha lun
  /\b(?:hath|kalai|nas) kat(?:na|ni|u|lu| lu|ti|ta)/,
]

export function detectCrisis(text: string): boolean {
  const t = norm(text), f = fold(text.replace(/jinnah|jeans/gi, ' ')) // a name and a pair of trousers that fold into “jeena”
  return CRISIS.some((p) => t.includes(norm(p))) || CRISIS_ASK.some((p) => p.test(t)) || CRISIS_LIKE.some((p) => p.test(f))
}

// Community posts must not carry method details, dosing advice or abuse. Keep this list generic.
const BANNED = ['how to kill', 'how to die', 'method', 'methods', 'dose', 'dosage', 'mg ', 'pills to', 'idiot', 'stupid', 'loser', 'kys']

export type ModerationResult = { ok: true } | { ok: false; reason: 'crisis' | 'blocked' | 'empty' | 'long' }

export function moderate(text: string, max = 400): ModerationResult {
  const t = text.trim()
  if (!t) return { ok: false, reason: 'empty' }
  if (t.length > max) return { ok: false, reason: 'long' }
  if (detectCrisis(t)) return { ok: false, reason: 'crisis' }
  const n = norm(t)
  if (BANNED.some((b) => n.includes(b))) return { ok: false, reason: 'blocked' }
  return { ok: true }
}
