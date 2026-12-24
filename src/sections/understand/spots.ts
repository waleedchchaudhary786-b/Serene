/** Where anxiety is felt, and where each place is on the seated figure (BodyFigure.tsx). */
export const SPOTS = [
  { id: 'head', x: 160, y: 68, t: 'Head', s: ['Racing or looping thoughts', 'Feeling dizzy or light-headed', 'Headaches', 'Hard to concentrate'], why: 'Stress hormones put your brain on high alert, scanning for danger, so it keeps jumping to “what if”.' },
  { id: 'chest', x: 160, y: 182, t: 'Chest', s: ['Racing or pounding heart', 'Tight chest', 'Short, shallow breaths'], why: 'Adrenaline speeds up your heart and breathing to get oxygen to your muscles, as if you needed to run.' },
  { id: 'gut', x: 160, y: 242, t: 'Stomach', s: ['Butterflies or knots', 'Nausea', 'Needing the toilet more'], why: 'Stress hormones reach your whole body, and many people feel anxiety in their stomach first.' },
  { id: 'hands', x: 62, y: 281, t: 'Hands', s: ['Shaking or trembling', 'Sweaty palms', 'Pins and needles'], why: 'Blood moves towards big muscles and you sweat to cool down, getting ready for action.' },
  { id: 'body', x: 222, y: 172, t: 'Muscles', s: ['Tense shoulders, jaw or legs', 'Restlessness', 'Feeling tired out'], why: 'Muscles stay braced for a threat. Staying braced for hours is exhausting.' },
] as const
export type SpotId = (typeof SPOTS)[number]['id']
