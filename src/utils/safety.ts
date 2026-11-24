/* Crisis-language detection and community moderation. Client-side first line only:
   the database repeats the moderation check (supabase/schema.sql). */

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
]

export function detectCrisis(text: string): boolean {
  const t = norm(text)
  return CRISIS.some((p) => t.includes(norm(p)))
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
