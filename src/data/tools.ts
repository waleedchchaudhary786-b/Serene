/* The six tools of the Calm Toolkit, in the order most people will need them. That order is a judgement: how fast it helps, how good the evidence is, and how easy it is.
   There were thirteen. Those that did the same job as another were folded into it, moved to where they are needed, or taken out:
   - Release and Untangle are now ways of using the Worry jar, and Kinder words is the second half of Thought check;
   - the feelings wheel is how you choose a tool, not a tool of its own;
   - the hope box lives in Your mirror, and its cards come up on the "I'm not safe" page, where they matter;
   - Body scan (the same job as Unclench) and Ride the wave (the same job as Breathe) are gone. */
export type ToolKey = 'breathe' | 'ground' | 'unclench' | 'worry' | 'untangle' | 'release' | 'thought' | 'kind' | 'sound'
export const TOOLS: { key: ToolKey; t: string; when: string; mins: string }[] = [
  { key: 'breathe', t: 'Breathe', when: 'Panic, stress, a racing heart', mins: '1 min' },
  { key: 'ground', t: 'Ground', when: 'Feeling far away or overwhelmed', mins: '2 min' },
  { key: 'thought', t: 'Thought check', when: 'A thought that keeps hurting', mins: '5 min' },
  { key: 'worry', t: 'Worry jar', when: 'Too much on your mind', mins: '3 min' },
  { key: 'unclench', t: 'Unclench', when: 'A tight body, anger, bedtime', mins: '2 min' },
  { key: 'sound', t: 'Sounds & stories', when: 'Falling asleep', mins: 'All night' },
]
const HOME: Partial<Record<ToolKey, ToolKey>> = { untangle: 'worry', release: 'worry', kind: 'thought' }
/** The tile a tool sits under. */
export const tabOf = (k: ToolKey): ToolKey => HOME[k] ?? k
/** Old links to tools that moved still open the right thing. */
export const resolve = (k: string): ToolKey => k === 'scan' ? 'unclench' : k === 'wave' || k === 'feel' || k === 'hope' ? 'breathe' : (k as ToolKey)
