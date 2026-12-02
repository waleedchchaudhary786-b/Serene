/* Every factual claim on the site points to one of these. Checked November and December 2026. */
export type Source = { id: string; org: string; title: string; url: string; kind: 'health body' | 'study' | 'review' | 'guide' }

export const SOURCES: Record<string, Source> = {
  nimhSigns: { id: 'nimhSigns', org: 'NIMH', title: 'Warning Signs of Suicide', url: 'https://www.nimh.nih.gov/health/publications/warning-signs-of-suicide', kind: 'health body' },
  nimhFaq: { id: 'nimhFaq', org: 'NIMH', title: 'Frequently Asked Questions About Suicide', url: 'https://www.nimh.nih.gov/health/publications/suicide-faq', kind: 'health body' },
  askReview: { id: 'askReview', org: 'Dazzi et al., Psychological Medicine 2014', title: 'Does asking about suicide induce suicidal ideation? A review', url: 'https://pubmed.ncbi.nlm.nih.gov/24998511/', kind: 'review' },
  safetyPlan: { id: 'safetyPlan', org: 'Stanley et al., JAMA Psychiatry 2018 (via SPRC)', title: 'Safety Planning Intervention vs usual care', url: 'https://sprc.org/?p=11015', kind: 'study' },
  nhsGad: { id: 'nhsGad', org: 'NHS', title: 'Symptoms of generalised anxiety disorder', url: 'https://www.nhs.uk/mental-health/conditions/generalised-anxiety-disorder/symptoms/', kind: 'health body' },
  nhsGadTreat: { id: 'nhsGadTreat', org: 'NHS', title: 'Treatment for generalised anxiety disorder', url: 'https://www.nhs.uk/mental-health/conditions/generalised-anxiety-disorder/treatment/', kind: 'health body' },
  nhsPanic: { id: 'nhsPanic', org: 'NHS', title: 'Anxiety, fear and panic', url: 'https://www.nhs.uk/mental-health/feelings-symptoms-behaviours/feelings-and-symptoms/anxiety-disorder-signs/', kind: 'health body' },
  hseGad: { id: 'hseGad', org: 'HSE Ireland', title: 'Generalised anxiety disorder', url: 'https://www2.hse.ie/conditions/generalised-anxiety-disorder/', kind: 'health body' },
  nidirectAnx: { id: 'nidirectAnx', org: 'nidirect (NHS NI)', title: 'Anxiety in adults: stress hormones and physical symptoms', url: 'https://nidirect.gov.uk/node/10246', kind: 'health body' },
  cbti: { id: 'cbti', org: 'Sleep Foundation', title: 'Cognitive behavioral therapy for insomnia (CBT-I)', url: 'https://www.sleepfoundation.org/insomnia/treatment/cognitive-behavioral-therapy-insomnia', kind: 'guide' },
  caffeine: { id: 'caffeine', org: 'Sleep Foundation', title: 'Caffeine and sleep', url: 'https://www.sleepfoundation.org/nutrition/caffeine-and-sleep', kind: 'guide' },
  alcohol: { id: 'alcohol', org: 'Sleep Foundation', title: 'Alcohol and sleep', url: 'https://www.sleepfoundation.org/nutrition/alcohol-and-sleep', kind: 'guide' },
  naps: { id: 'naps', org: 'Sleep Foundation', title: 'Should you nap?', url: 'https://www.sleepfoundation.org/sleep-hygiene/napping', kind: 'guide' },
  light: { id: 'light', org: 'Peer-reviewed study (PMC)', title: 'Morning light advances, evening light delays the body clock', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8722381', kind: 'study' },
  sleepEmotion: { id: 'sleepEmotion', org: 'Yoo, Walker et al., Current Biology 2007 (UC Berkeley)', title: 'Sleep loss makes the brain’s emotion centre about 60% more reactive', url: 'https://newsarchive.berkeley.edu/news/media/releases/2007/10/22_sleeploss.shtml', kind: 'study' },
  worryPost: { id: 'worryPost', org: 'Dippel et al., 2023 meta-analysis', title: 'Effects of worry postponement on daily worry', url: 'https://scholarlypublications.universiteitleiden.nl/access/item%3A4105123/download', kind: 'review' },
  cyclicSigh: { id: 'cyclicSigh', org: 'Stanford Medicine, 2023', title: '“Cyclic sighing” can help breathe away anxiety', url: 'https://med.stanford.edu/news/insights/2023/02/cyclic-sighing-can-help-breathe-away-anxiety.html', kind: 'study' },
  slowReview: { id: 'slowReview', org: 'Zaccaro et al., Frontiers in Human Neuroscience 2018', title: 'Systematic review: slow breathing raises heart rate variability and calms the nervous system', url: 'https://pubmed.ncbi.nlm.nih.gov/30245619/', kind: 'review' },
  grounding: { id: 'grounding', org: 'NHS inform (Scotland)', title: 'Grounding exercises, including the 5-4-3-2-1 method, for overwhelming anxiety and stress', url: 'https://www.nhsinform.scot/healthy-living/mental-wellbeing/breathing-and-relaxation-exercises/grounding-exercises', kind: 'health body' },
  selfCompassion: { id: 'selfCompassion', org: 'MacBeth & Gumley, Clinical Psychology Review 2012', title: 'Meta-analysis: more self-compassion goes with less anxiety, depression and stress (r = −0.54)', url: 'https://pubmed.ncbi.nlm.nih.gov/22796446/', kind: 'review' },
  selfCompassionRx: { id: 'selfCompassionRx', org: 'Wilson et al., Mindfulness 2018', title: 'Meta-analysis of 22 trials: self-compassion therapies reduced anxiety and depression', url: 'https://link.springer.com/article/10.1007/s12671-018-1037-6', kind: 'review' },
  slowBreath: { id: 'slowBreath', org: 'Magnon et al., Scientific Reports 2021', title: 'One session of deep, slow breathing reduced anxiety', url: 'https://pubmed.ncbi.nlm.nih.gov/34588511/', kind: 'study' },
  pmr: { id: 'pmr', org: 'NIH · NCCIH', title: 'Relaxation techniques: what the science says', url: 'https://files.nccih.nih.gov/s3fs-public/Relaxation_Techniques_05-31-2016.pdf', kind: 'health body' },
  pmrStudy: { id: 'pmrStudy', org: 'Luo et al., Frontiers in Psychology 2024', title: 'Progressive muscle relaxation eased anxiety and improved sleep', url: 'https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2024.1337318/full', kind: 'study' },
  nhsActive: { id: 'nhsActive', org: 'NHS Every Mind Matters', title: 'Be active for your mental health', url: 'https://www.nhs.uk/every-mind-matters/mental-wellbeing-tips/be-active-for-your-mental-health/', kind: 'health body' },
  nhs5steps: { id: 'nhs5steps', org: 'NHS', title: '5 steps to mental wellbeing', url: 'https://www.nhs.uk/mental-health/self-help/guides-tools-and-activities/five-steps-to-mental-wellbeing', kind: 'health body' },
  hopeBox: { id: 'hopeBox', org: 'Bush et al., Psychiatric Services 2017', title: 'A Virtual Hope Box improved coping with distress (randomised trial)', url: 'https://ps.psychiatryonline.org/doi/10.1176/appi.ps.201600283', kind: 'study' },
  dehydration: { id: 'dehydration', org: 'HSE Ireland', title: 'Dehydration: symptoms include tiredness and light-headedness', url: 'https://www2.hse.ie/conditions/dehydration', kind: 'health body' },
}

export const src = (...ids: string[]) => ids.map((i) => SOURCES[i])
