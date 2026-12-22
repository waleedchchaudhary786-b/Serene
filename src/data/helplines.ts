/* Fallback directory, used until Supabase is connected (and if it is unreachable).
   Each entry was checked against the service's own site or a source that checked at source.
   Re-verify every few months: helplines change numbers and hours. */

export type Helpline = {
  id: string
  name: string
  country: 'PK' | 'INTL'
  kind: 'emergency' | 'counselling' | 'referral' | 'directory'
  phone?: string        // display form
  tel?: string          // dial form
  sms_url?: string
  url?: string
  hours: string
  is_free: boolean | null
  who: string
  note?: string
  verified: string      // month checked
  source: string
}

export const HELPLINES: Helpline[] = [
  {
    id: 'pk-1122', name: 'Rescue 1122', country: 'PK', kind: 'emergency',
    phone: '1122', tel: '1122', hours: 'Round the clock', is_free: true,
    who: 'Ambulance, rescue and fire. Provincial service, so coverage depends on where you are.',
    verified: 'Dec 2026', source: 'siehs.org · findahelpline.com',
  },
  {
    id: 'pk-115', name: 'Edhi Ambulance', country: 'PK', kind: 'emergency',
    phone: '115', tel: '115', hours: 'Round the clock', is_free: null,
    who: 'Charity ambulance service, nationwide.',
    verified: 'Dec 2026', source: 'ndpakistan.org',
  },
  {
    id: 'pk-15', name: 'Police', country: 'PK', kind: 'emergency',
    phone: '15', tel: '15', hours: 'Round the clock', is_free: true,
    who: 'If you or someone else is in immediate danger.',
    verified: 'Dec 2026', source: 'ndpakistan.org',
  },
  {
    id: 'pk-1123', name: 'Tele-Tabeeb 1123', country: 'PK', kind: 'counselling',
    phone: '1123', tel: '1123', hours: 'Round the clock', is_free: true,
    who: 'Free government line with doctors and licensed mental health professionals. Funded by the Government of Sindh and open to callers across Pakistan.',
    note: 'For danger to life, call 1122 instead. If 1123 does not connect on your network, try another line here.',
    verified: 'Dec 2026', source: 'siehs.org',
  },
  {
    id: 'pk-rozan', name: 'Rozan Counseling Helpline', country: 'PK', kind: 'counselling',
    phone: '0304-111-1741', tel: '+923041111741', hours: 'Mon–Fri · 9:30 am – 5 pm', is_free: true,
    who: 'Confidential, non-judgmental counselling for everyone, in Urdu and English. Also by email at helpline@rozan.org.',
    note: 'Normal call charges apply. The older toll-free line 0800-22444 may also answer.',
    verified: 'Dec 2026', source: 'rozan.org · findahelpline.com',
  },
  {
    id: 'pk-taskeen', name: 'Taskeen Helpline', country: 'PK', kind: 'counselling',
    phone: '0316-8275336', tel: '+923168275336', hours: 'Mon–Sat · 11 am – 11 pm', is_free: true,
    who: 'Free emotional support and counselling. Also by email at help@taskeen.org.',
    verified: 'Dec 2026', source: 'taskeen.org',
  },
  {
    id: 'pk-nyhl', name: 'National Youth Helpline', country: 'PK', kind: 'counselling',
    phone: '0800-69457', tel: '080069457', hours: 'Daytime, in two shifts', is_free: true,
    who: 'For young people. Psychologists from HEC and UNFPA offer psychosocial first aid, counselling and referrals for mental health, study and health worries.',
    note: 'Over 4,000 calls in the first four months of 2024, mostly from under-25s.',
    verified: 'Dec 2026', source: 'pakistan.unfpa.org',
  },
  {
    id: 'pk-umang', name: 'Umang Pakistan', country: 'PK', kind: 'counselling',
    phone: '0311-7786264', tel: '+923117786264', hours: 'Listed as 24 hours', is_free: true,
    who: 'Free emotional support and crisis counselling by phone from clinical psychologists.',
    note: 'One directory lists 3 pm to 11 pm instead. If nobody answers late at night, call 1123.',
    verified: 'Dec 2026', source: 'ndpakistan.org · worldhotlines.org',
  },
  {
    id: 'pk-drf', name: 'Digital Rights Foundation', country: 'PK', kind: 'referral',
    phone: '0800-39393', tel: '080039393', hours: 'Mon–Fri · 9 am – 5 pm', is_free: true,
    who: 'For online blackmail, leaked photos, fake accounts and harassment. Free legal advice, digital security help and counselling. Also by email at helpdesk@digitalrightsfoundation.pk.',
    verified: 'Dec 2026', source: 'digitalrightsfoundation.pk',
  },
  {
    id: 'pk-1166', name: 'Sehat Tahaffuz 1166 · Humraaz', country: 'PK', kind: 'referral',
    phone: '1166', tel: '1166', hours: 'Hours not published', is_free: true,
    who: 'Federal health helpline. Its Humraaz service connects you to a counsellor or hospital.',
    verified: 'Nov 2026', source: 'therapyroute.com · dawn.com',
  },
  {
    id: 'intl-fah', name: 'Find A Helpline', country: 'INTL', kind: 'directory',
    url: 'https://findahelpline.com', hours: 'Free directory, many lines open 24/7', is_free: true,
    who: 'Finds free, confidential helplines in your country, including text and chat lines.',
    verified: 'Nov 2026', source: 'findahelpline.com',
  },
]

export const EMERGENCY = HELPLINES.filter((h) => h.kind === 'emergency')
// the online harassment line is not a crisis line, so it stays off the crisis page
export const TALK = HELPLINES.filter((h) => h.kind !== 'emergency' && h.id !== 'pk-drf')
