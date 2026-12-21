/* One shared mood for the companion's face, so every face on screen (the big one, the small ones beside replies,
   the corner button and the popup) changes colour and expression together. Kept in memory only. */
import { useSyncExternalStore } from 'react'
import { detectCrisis } from '../utils/safety'

export type Expr = 'happy' | 'calm' | 'concerned' | 'sad'
export const TINT: Record<Expr, string> = { happy: '#7fb5a3', calm: '#d49a4a', concerned: '#c98b6b', sad: '#8fa3b8' }

let mood: Expr = 'calm'
const subs = new Set<() => void>()
export function setMood(e: Expr) { if (e === mood) return; mood = e; subs.forEach((f) => f()) }
export function useMood() { return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => mood, () => mood) }

/** From a 0 to 10 "how heavy" check-in. */
export const moodFromLevel = (n: number): Expr => (n <= 3 ? 'happy' : n <= 6 ? 'calm' : n <= 8 ? 'concerned' : 'sad')

const HEAVY = ['sad', 'empty', 'numb', 'hopeless', 'worthless', 'depressed', 'cry', 'lonely', 'alone', 'grief', 'died', 'hate myself', 'udaas', 'akela']
const WORRY = ['anxious', 'anxiety', 'panic', 'worried', 'worry', 'scared', 'stress', 'overthink', 'can’t sleep', 'cant sleep', 'angry', 'exam', 'pressure', 'tired', 'exhausted', 'ghabrahat']
const LIGHT = ['better', 'thanks', 'thank you', 'helped', 'calmer', 'okay now', 'good', 'happy', 'relieved', 'shukriya']
/** A rough read of a message, only to set the face; it never changes what is said. */
export function moodFromText(text: string): Expr | null {
  const t = text.toLowerCase()
  if (detectCrisis(text)) return 'sad'
  if (HEAVY.some((w) => t.includes(w))) return 'sad'
  if (WORRY.some((w) => t.includes(w))) return 'concerned'
  if (LIGHT.some((w) => t.includes(w))) return 'happy'
  return null
}
