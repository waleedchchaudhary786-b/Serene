/* One sitting: a single short session, after the "single-session" programmes tested with teenagers in the United States and
   Kenya. The idea at its heart is behavioural activation: low mood makes life smaller, and one small act that matters
   to you is a way back out. Written for Serene and set in Pakistan. The person in the story is made up, and it says so. */
import type { IcoName } from '../components/Ico'

export type Matter = { k: string; t: string; g: IcoName; acts: string[] }
export const MATTERS: Matter[] = [
  { k: 'family', t: 'My family', g: 'family', acts: ['Sit with Ammi or Abbu for ten minutes, phone away', 'Make chai for someone without being asked', 'Call a cousin or grandparent I miss'] },
  { k: 'friends', t: 'My friends', g: 'people', acts: ['Message one friend: “thinking of you, how are you?”', 'Walk to the shop with someone', 'Say yes to one plan this week'] },
  { k: 'faith', t: 'My faith', g: 'beads', acts: ['Pray one prayer slowly, without rushing', 'Read one page of something that steadies me', 'Sit quietly for five minutes after a prayer'] },
  { k: 'learn', t: 'Learning', g: 'book', acts: ['Study one small topic for fifteen minutes, then stop', 'Ask one question I have been avoiding', 'Watch one video about something I’m curious about'] },
  { k: 'make', t: 'Making things', g: 'make', acts: ['Draw, write or cook something for fifteen minutes', 'Play one song I used to love', 'Fix or tidy one small corner of my room'] },
  { k: 'body', t: 'Looking after my body', g: 'body', acts: ['Walk on the roof or in the street for ten minutes', 'Stand in the morning light with a glass of water', 'Play one over of cricket, or anything that makes me move'] },
  { k: 'help', t: 'Helping others', g: 'giving', acts: ['Do one kind thing and tell nobody', 'Help a younger child with homework', 'Put out water for the birds'] },
  { k: 'fun', t: 'Fun and laughter', g: 'play', acts: ['Watch something that makes me laugh, with someone', 'Play one round of Ludo or a card game', 'Go outside for something sweet'] },
]
export const WHENS = ['After Fajr', 'When I come home', 'After Asr', 'After dinner', 'Tomorrow morning', 'This weekend']
export const BLOCKS: { t: string; plan: string }[] = [
  { t: 'I won’t feel like it', plan: 'I will do just the first two minutes. Feeling like it often comes after starting.' },
  { t: 'I’ll forget', plan: 'I will set an alarm right now, with the name of what I’m going to do.' },
  { t: 'There’s no privacy at home', plan: 'I will do it on the roof, on a walk, or when the house is quiet.' },
  { t: 'Someone might say something', plan: 'I will tell one person I trust before I start.' },
  { t: 'I’m too tired', plan: 'I will do the smallest version of it, sitting down if I need to.' },
]
