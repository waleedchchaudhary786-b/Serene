/* Where to get care in person or online, across Pakistan's major cities.
   Only numbers we could confirm from the service itself, a government source or a reliable report are listed.
   Where we could not confirm a number we give the address and website instead, so nobody dials a dead line.
   Listing is not an endorsement. Re-verify every few months. */

export type ServiceType = 'government' | 'ngo' | 'private' | 'online'

export type Service = {
  id: string
  city: string
  name: string
  type: ServiceType
  what: string
  phone?: string
  tel?: string
  address?: string
  url?: string
  hours?: string
  cost: string
  source: string
}

export const CITIES = ['Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Peshawar', 'Quetta', 'Hyderabad', 'Faisalabad', 'Multan', 'Online'] as const

export const TYPE_LABEL: Record<ServiceType, string> = {
  government: 'Government hospital',
  ngo: 'Non-profit',
  private: 'Private hospital',
  online: 'Online',
}

export const SERVICES: Service[] = [
  // Karachi
  {
    id: 'khi-keh', city: 'Karachi', name: 'Karwan-e-Hayat', type: 'ngo',
    what: 'Psychiatric care and rehabilitation. Most patients are treated free or at subsidised rates.',
    phone: '(021) 111-534-111', tel: '+9221111534111', address: 'Near KPT Hospital, Keamari', url: 'https://www.keh.org.pk',
    cost: 'Free or subsidised for most', source: 'keh.org.pk · dailypakistan.com.pk',
  },
  {
    id: 'khi-akuh', city: 'Karachi', name: 'Aga Khan University Hospital · Psychiatry', type: 'private',
    what: 'Adult, child and adolescent psychiatry and psychology clinics. Book through the main line.',
    phone: '(021) 111-911-911', tel: '+9221111911911', address: 'Stadium Road', url: 'https://hospitals.aku.edu/pakistan',
    hours: 'Department Mon–Sat · 9 am – 4 pm', cost: 'Paid · welfare support can be requested', source: 'hospitals.aku.edu',
  },
  {
    id: 'khi-jpmc', city: 'Karachi', name: 'Jinnah Postgraduate Medical Centre · Psychiatry', type: 'government',
    what: 'Public psychiatry outpatients and ward. The Sindh Mental Health Authority runs a helpline from its psychiatry ward.',
    address: 'Rafiqui Shaheed Road', cost: 'Low cost', source: 'smha.sindh.gov.pk',
  },
  // Lahore
  {
    id: 'lhr-pimh', city: 'Lahore', name: 'Punjab Institute of Mental Health', type: 'government',
    what: 'The province’s main public psychiatric hospital, with outpatients, emergency and inpatient care.',
    phone: '(042) 99203776-7', tel: '+924299203776', address: 'Jail Road, Shadman II', url: 'https://pimh.punjab.gov.pk',
    cost: 'Government rates', source: 'pimh.punjab.gov.pk',
  },
  {
    id: 'lhr-fh', city: 'Lahore', name: 'Fountain House', type: 'ngo',
    what: 'Community rehabilitation for people living with mental illness, with free outpatient care for those who cannot pay.',
    phone: '(042) 37110798', tel: '+924237110798', address: '37 Lower Mall, near Session Court',
    cost: 'Free for the less privileged', source: 'fountainhouse.org.pk · therapyroute.com',
  },
  // Islamabad
  {
    id: 'isb-pims', city: 'Islamabad', name: 'PIMS · Department of Psychiatry', type: 'government',
    what: 'Public psychiatry for all ages, serving Islamabad and the surrounding region. The number is the hospital’s patient helpline.',
    phone: '051-9071711', tel: '+92519071711', address: 'Ibn-e-Sina Road, G-8/3', url: 'https://pims.gov.pk',
    hours: 'Outpatients usually 8 am – 2 pm', cost: 'Government rates', source: 'dawn.com · therapyroute.com',
  },
  {
    id: 'isb-shifa', city: 'Islamabad', name: 'Shifa International · Psychiatry', type: 'private',
    what: 'Psychiatry, psychology, child and liaison services. Book through the website.',
    address: 'Sector H-8/4', url: 'https://shifa.com.pk/specialities/psychiatry/islamabad', cost: 'Paid', source: 'shifa.com.pk',
  },
  // Rawalpindi
  {
    id: 'rwp-iop', city: 'Rawalpindi', name: 'Institute of Psychiatry, Benazir Bhutto Hospital', type: 'government',
    what: 'Teaching hospital psychiatry unit of Rawalpindi Medical University, running since 1973.',
    address: 'Murree Road, near Chandni Chowk', url: 'https://rmur.edu.pk', cost: 'Government rates', source: 'rmur.edu.pk',
  },
  // Peshawar
  {
    id: 'pew-kth', city: 'Peshawar', name: 'Khyber Teaching Hospital · Psychiatry', type: 'government',
    what: 'Outpatient and emergency psychiatry, counselling and psychotherapy, plus a child psychiatry section.',
    address: 'University Road', cost: 'Government rates · Sehat Card may apply', source: 'therapyroute.com · urdupoint.com',
  },
  // Quetta
  {
    id: 'uet-bipbs', city: 'Quetta', name: 'Balochistan Institute of Psychiatry & Behavioural Sciences', type: 'government',
    what: 'The province’s public psychiatric institute, under the Balochistan Health Department. Hours are limited, so call first.',
    phone: '081-9213093', tel: '+92819213093', cost: 'Government rates', source: 'WHO EMRO listing, via macmyths.com',
  },
  // Hyderabad
  {
    id: 'hyd-scj', city: 'Hyderabad', name: 'Sir Cowasjee Jehangir Institute of Psychiatry', type: 'government',
    what: 'Sindh’s largest mental health hospital, with adult, child, emergency and addiction care. It also hosts the Sindh Mental Health Authority helpline.',
    phone: '022-111-117-642', tel: '+9222111117642', address: 'Giddu Bandar, Latifabad', cost: 'Government rates',
    source: 'lumhs.edu.pk · sindhcourier.com',
  },
  // Faisalabad
  {
    id: 'fsd-allied', city: 'Faisalabad', name: 'Allied Hospital · Psychiatry', type: 'government',
    what: 'Psychiatry outpatients at the teaching hospital of Faisalabad Medical University.',
    address: 'Jail Road', cost: 'Government rates', source: 'Allied Hospital department list · wikipedia.org',
  },
  // Multan
  {
    id: 'mux-nishtar', city: 'Multan', name: 'Nishtar Hospital · Psychiatry', type: 'government',
    what: 'Tertiary public hospital serving South Punjab and nearby parts of Balochistan and Khyber Pakhtunkhwa.',
    address: 'Nishtar Road', url: 'https://multan.punjab.gov.pk/nishtar_places', cost: 'Government rates', source: 'multan.punjab.gov.pk',
  },
  // Online, anywhere
  {
    id: 'onl-sk', city: 'Online', name: 'Sehat Kahani · mental well-being helpline', type: 'online',
    what: 'Psychologists and psychiatrists by video or phone, at subsidised rates, from anywhere in the country.',
    phone: '021-36100774', tel: '+922136100774', url: 'https://sehatkahani.com/mental-health-solution/',
    hours: '9 am – 9 pm', cost: 'Subsidised', source: 'sehatkahani.com',
  },
  {
    id: 'onl-humraaz', city: 'Online', name: 'Humraaz app · 1166', type: 'online',
    what: 'The federal mental health app and helpline. A free first consultation by phone, then referral to a clinic if you want one.',
    phone: '1166', tel: '1166', cost: 'First consultation free', source: 'dawn.com · thenews.com.pk',
  },
  {
    id: 'onl-marham', city: 'Online', name: 'Marham', type: 'online',
    what: 'Booking platform for psychologists and psychiatrists in most cities, in person or by video.',
    phone: '042-34500888', tel: '+924234500888', url: 'https://www.marham.pk', cost: 'Paid · fees vary by doctor', source: 'marham.pk',
  },
]

export const CITY_COUNT = (c: string) => SERVICES.filter((s) => s.city === c).length
