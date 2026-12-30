import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Phone } from 'lucide-react'
import { Link, useLocation, useParams } from 'react-router-dom'
import NotFound from './NotFound'
import { useLang } from '../i18n/lang'
import { HAS_ADDRESS } from '../i18n/address'
import { applyHead } from '../services/head'
import { noteSpot, GUIDES } from '../services/resume'
import { RoomHero } from '../components/RoomHero'
import { Tabs } from '../components/Tabs'
import { CrisisCard } from '../components/CrisisCard'
import { FlipCards } from '../components/FlipCards'
import { Listen } from '../components/Listen'
import { MoreGuides } from '../sections/MoreGuides'
import { NextRoom } from '../components/NextRoom'
import { ReadProgress } from '../components/ReadProgress'
import { SourceTag } from '../components/SourceTag'
import { SOURCES } from '../data/sources'
import { SourceRow } from '../components/SourceRow'
import { EXHALE } from '../utils/motion'
import { SadOrLow, LowSpiral } from '../sections/understand/LowMood'
import { Reasons } from '../sections/care/Plans'
import { Section, GuideCover, Tunnel, SafetyPlan, BodyMap, BedtimeBuilder, SleepCheck, type Guide } from '../sections/understand/Parts'
import { Expand, ChipReveal, SignsExplorer, NextHour, Stepper, PanicWave, VolumeDown } from '../sections/understand/Interactive'

function Sources({ ids }: { ids: string[] }) {
  const [all, setAll] = useState(false), fold = !all && ids.length > 5
  return (
    <div className="border-t border-line py-8">
      <p className="label mb-3">sources for this guide</p>
      <ul className="src-list sm:columns-2 sm:gap-10">
        {ids.map((id, i) => <li key={id} className={fold && i > 3 ? 'max-sm:hidden' : undefined}><SourceRow s={SOURCES[id]} /></li>)}
      </ul>
      {fold && <button type="button" onClick={() => setAll(true)} className="btn btn-ghost mt-3 w-full sm:hidden">Show every source for this guide</button>}
      <p className="mt-4 text-[0.85rem] text-muted">General information, not a diagnosis. <Link to="/evidence" className="text-exit-ink underline underline-offset-4">See all of our sources →</Link> <Link to="/questions" className="text-exit-ink underline underline-offset-4">Questions people ask →</Link></p>
    </div>
  )
}

/* ── Suicidal thoughts ─────────────────────────────────── */
function Thoughts() {
  return (
    <>
      <GuideCover g="thoughts" sections={[['first', 'Start here'], ['the tunnel', 'Why it feels hopeless'], ['what can contribute', 'What adds to the weight'], ['warning signs', 'Warning signs'], ['right now', 'The next hour'], ['plan ahead', 'Your safety plan'], ['for friends', 'Helping a friend'], ['myth or fact', 'Myths and facts']]} />
      <Section n={1} k="first" title={<>If this is about you, <span className="ital text-accent">thank you for staying.</span></>}>
        <Expand lead="These thoughts are a sign of how much pain you are carrying, not of who you are. They come in waves, and waves pass.">
          <p>Thoughts of not wanting to be alive are more common than people say out loud. They are not weakness. Right now the goal is not to fix your whole life, only to get through the next few hours safely and let someone help.</p>
        </Expand>
        <CrisisCard compact />
      </Section>
      <Section n={2} k="the tunnel" title="Why everything can feel hopeless"><Tunnel /></Section>
      <Section n={3} k="what can contribute" title="Things that add to the weight">
        <p className="text-muted">Tap any of these to see why it matters.</p>
        <ChipReveal src={['nimhFaq']} items={[
          ['Depression or anxiety', 'Mental health conditions are among the main risk factors. They are treatable.'],
          ['Alcohol or drugs', 'Using substances to cope can make low moods deeper and decisions more impulsive.'],
          ['Long-term pain or illness', 'Living with chronic pain is a recognised risk factor.'],
          ['Loss or a break-up', 'Stressful life events like losing someone can add to risk, especially alongside other factors.'],
          ['Money or family stress', 'Financial difficulties and pressure at home are recognised stressors.'],
          ['Bullying or shame', 'Shame, harassment, bullying and discrimination all add weight.'],
          ['Someone else’s suicide', 'Exposure to the suicide of someone close, or someone famous, can raise risk.'],
          ['A past attempt', 'A history of attempts is one of the strongest risk factors.'],
        ]} />
        <p className="text-[0.95rem] text-muted">Most people with these risk factors never attempt suicide. They are reasons to reach out early, not a prediction.</p>
      </Section>
      <Section n={4} k="warning signs" title="Signs to take seriously"><SignsExplorer /></Section>
      <Section n={5} k="right now" title="Getting through the next hour">
        <NextHour steps={['Move away from anything you could use to hurt yourself, or go where other people are.', 'Call or message someone. You can just say “I’m not okay and I don’t want to be alone.”', 'Breathe out slowly, longer than you breathe in.', 'Remind yourself: this is the peak of a wave. It will not stay this intense.']} />
        <Link to="/toolkit" state={{ tool: 'breathe' }} className="btn btn-ghost no-underline">Breathe with us →</Link>
      </Section>
      <Section n={6} k="plan ahead" title="A safety plan, ready for a hard day">
        <p className="text-muted">In a large study, making a safety plan with follow-up calls halved suicidal behaviour over six months. <SourceTag ids={['safetyPlan']} /></p>
        <SafetyPlan />
        <Reasons />
      </Section>
      <Section n={7} k="for friends" title="If you’re worried about someone">
        <Stepper steps={[
          ['Ask directly.', '“Are you thinking about suicide?” Research shows asking does not put the idea in their head.'],
          ['Listen without fixing.', 'You don’t need perfect words. Let them talk, and take them seriously.'],
          ['Help keep them safe.', 'Stay with them if they’re in danger and help move away anything they could use to hurt themselves.'],
          ['Connect them to help.', 'Sit with them while they call a helpline, a doctor, or someone they trust.'],
          ['Follow up.', 'A message the next day matters more than you think.'],
        ]} />
        <div className="flex flex-col items-start gap-6">
          <SourceTag ids={['askReview', 'nimhFaq']} />
          <Link to="/someone" className="btn btn-ghost no-underline">The full step-by-step guide, with words to use →</Link>
        </div>
      </Section>
      <Section n={8} k="myth or fact" title="Things people get wrong">
        <FlipCards items={[
          ['Asking about suicide puts the idea in their head.', 'A review of 13 studies found asking did not increase suicidal thoughts, and talking about it may reduce them.', ['askReview']],
          ['People who talk about it won’t do it.', 'All talk of suicide should be taken seriously and needs attention right away.', ['nimhFaq']],
          ['These thoughts mean you’re weak or broken.', 'They are a sign of pain. Effective, evidence-based treatments exist.', ['nimhFaq']],
          ['Nothing can help in a crisis.', 'Support in the hardest moments works: a simple safety plan with follow-up halved suicidal behaviour in one large study.', ['safetyPlan']],
        ]} />
      </Section>
      <Sources ids={['nimhSigns', 'nimhFaq', 'askReview', 'safetyPlan']} />
    </>
  )
}

/* ── Low mood ──────────────────────────────────────────── */
function Low() {
  return (
    <>
      <GuideCover g="low" sections={[['first', 'Start here'], ['sad or depressed', 'Sadness or depression?'], ['how it shows', 'How it can show up'], ['the spiral', 'Why it feeds itself'], ['one small step', 'One small step today'], ['what helps', 'What helps it lift'], ['myth or fact', 'Myths and facts']]} />
      <Section n={1} k="first" title={<>Not laziness. <span className="ital text-accent">Not your fault.</span></>}>
        <Expand lead="Depression is a health condition. It can happen to anyone, and there are treatments that work.">
          <p>The World Health Organization estimates that about 1 in 20 adults worldwide live with it. Among students in Pakistan, a 2025 review of 35 studies found about half reported symptoms. In all, about 32.4 million people in Pakistan need mental health care. If this is you, you are far from the only one. <SourceTag ids={['whoDep', 'pkStudents', 'whoPk2026']} /></p>
        </Expand>
      </Section>
      <Section n={2} k="sad or depressed" title="Is it sadness, or something heavier?"><SadOrLow />
        <Link to="/check" className="btn btn-ghost no-underline">Take the two-minute mood check →</Link>
      </Section>
      <Section n={3} k="how it shows" title="It doesn’t always look like crying">
        <ChipReveal src={['whoDep']} items={[
          ['Always tired', 'Low energy, even after rest, is one of the common symptoms.'],
          ['Can’t concentrate', 'Reading the same line again and again is a symptom, not a lack of effort.'],
          ['Irritable', 'The mood can be sad, but it can also be irritable or empty.'],
          ['Sleep has changed', 'Sleeping badly, waking early, or sleeping far more than usual.'],
          ['Appetite has changed', 'Eating much less or much more than you normally do.'],
          ['Guilt and worthlessness', 'A harsh voice that says you are a burden or a failure.'],
          ['No hope', 'Feeling that nothing will get better. This is the illness talking about the future, not the future itself.'],
          ['Thoughts of dying', 'Please tell someone today. You can call 1123 day or night, or 1122 if you are in danger.'],
        ]} />
        <Link to="/safe" className="font-semibold text-alert">Having thoughts of ending your life? Open this page →</Link>
      </Section>
      <Section n={4} k="the spiral" title="Why low mood feeds itself"><LowSpiral /></Section>
      <Section n={5} k="one small step" title="Pick one. That is enough for today.">
        <NextHour steps={['Open the curtains, or step outside for a few minutes.', 'Eat something and drink a glass of water.', 'Send one person a message, even just a salam.', 'Do ten minutes of something you used to enjoy, even if it feels flat.']} />
        <p className="text-[0.95rem] text-muted">Keeping up small activities, regular meals and sleep, and contact with people are the self-care steps WHO suggests. <SourceTag ids={['whoDep']} /></p>
      </Section>
      <Section n={6} k="what helps" title="What helps it lift">
        <ChipReveal src={['whoDep', 'exerciseDep', 'antidep', 'cbtNhs']} items={[
          ['Talking treatment', 'WHO recommends this first. It includes CBT, problem-solving, and planning small meaningful activities.'],
          ['Moving your body', 'A review of 218 trials found walking, jogging, yoga and strength training all helped. The authors rated the certainty of the evidence as low, so treat it as one support among several.'],
          ['Medicine', 'Antidepressants can help moderate or severe depression alongside talking treatment. They are not needed for mild depression. A doctor decides, and you should never stop them suddenly on your own.'],
          ['People', 'Staying connected with friends and family, and telling one person you trust how you feel.'],
          ['Less alcohol and drugs', 'They can make depression worse, even when they seem to help for an evening.'],
        ]} />
        <p>If this has lasted two weeks or more, or it is getting in the way of life, talk to a doctor or counsellor. You don’t need to wait until it is unbearable. <SourceTag ids={['depSigns']} /></p>
        <Link to="/helplines" className="btn btn-ghost no-underline">Find care near you →</Link>
      </Section>
      <Section n={7} k="myth or fact" title="Common myths about depression">
        <FlipCards items={[
          ['It’s just laziness.', 'Tiredness, poor concentration and losing interest are symptoms of the condition. People with depression are often trying very hard.', ['whoDep']],
          ['Strong people don’t get depressed.', 'Depression can happen to anyone. Asking for help is a sensible response to an illness.', ['whoDep']],
          ['Antidepressants are the only treatment.', 'Talking treatments come first, and medicine is not needed for mild depression.', ['whoDep']],
          ['I’ll start doing things when I feel better.', 'It often works the other way round. In 26 trials, planning small valued activities was an effective treatment.', ['activation']],
        ]} />
      </Section>
      <Sources ids={['whoPk2026', 'whoDep', 'depSigns', 'activation', 'exerciseDep', 'pkStudents', 'antidep', 'cbtNhs']} />
    </>
  )
}

/* ── Anxiety ───────────────────────────────────────────── */
function Anxiety() {
  return (
    <>
      <GuideCover g="anxiety" sections={[['first', 'Start here'], ['in the body', 'In your body'], ['in the mind', 'In your mind'], ['panic', 'Panic attacks'], ['what feeds it', 'Turn the volume down'], ['what helps', 'What helps'], ['myth or fact', 'Myths and facts']]} />
      <Section n={1} k="first" title={<>An alarm that <span className="ital text-accent">rings too easily.</span></>}>
        <Expand lead="Anxiety is your body’s alarm system. With an anxiety problem it rings when there’s no fire, or keeps ringing after the danger has gone.">
          <p>The feelings are real even when the threat isn’t. When stress hormones like adrenaline and cortisol are released, they cause physical symptoms such as a faster heart and sweating. <SourceTag ids={['nidirectAnx']} /></p>
        </Expand>
      </Section>
      <Section n={2} k="in the body" title="Where you might feel it"><BodyMap /></Section>
      <Section n={3} k="in the mind" title="How it can feel inside">
        <ChipReveal src={['nhsGad', 'hseGad']} items={[
          ['Worry you can’t control', 'The main sign of generalised anxiety: worry that affects daily life and is hard to switch off.'],
          ['Restless, on edge', 'A constant sense of being wound up or unable to settle.'],
          ['A sense of dread', 'Feeling something bad is about to happen, without knowing what.'],
          ['Irritable', 'Small things feel much more annoying than usual.'],
          ['Hard to concentrate', 'Your mind keeps jumping back to worries.'],
          ['Trouble sleeping', 'Worry keeps you awake, and tiredness feeds more worry.'],
          ['Avoiding things', 'Staying away from places or people that set off the feeling.'],
        ]} />
        <p className="text-[0.95rem] text-muted">If this happens most days for 6 months or more and gets in the way of life, it may be generalised anxiety disorder, a common and treatable condition.</p>
      </Section>
      <Section n={4} k="panic" title="If it hits all at once"><PanicWave />
        <Link to="/toolkit" state={{ tool: 'ground' }} className="btn btn-ghost no-underline">Try 5-4-3-2-1 grounding →</Link>
      </Section>
      <Section n={5} k="what feeds it" title="Turn the volume down">
        <p className="text-muted">Tap anything you could cut back on this week.</p>
        <VolumeDown items={[['Too little sleep', ['sleepEmotion']], ['Late caffeine', ['caffeine']], ['Alcohol', ['alcohol']], ['Avoiding what scares you', ['nhsPanic']], ['Late-night screens', ['light']], ['Sitting still all day', ['nhsActive']]]} />
      </Section>
      <Section n={6} k="what helps" title="What actually helps">
        <ChipReveal items={[
          ['Talking therapy (CBT)', 'One of the main treatments the NHS offers for generalised anxiety.'],
          ['Moving your body', 'Being active releases feel-good hormones and can reduce anxiety and stress.'],
          ['Slow breathing', 'In a Stanford study, five minutes a day of breathing with long exhales reduced anxiety and improved mood.'],
          ['Talking to someone', 'Good relationships help your sense of belonging and self-worth.'],
          ['Seeing a doctor', 'If anxiety affects daily life or causes distress, it’s worth getting help. You don’t have to wait until it’s unbearable.'],
        ]} src={['nhsGadTreat', 'nhsActive', 'cyclicSigh', 'nhs5steps']} />
      </Section>
      <Section n={7} k="myth or fact" title="Common anxiety myths">
        <FlipCards items={[
          ['A panic attack means something terrible is happening.', 'Panic feels frightening, but the wave passes. If you’re unsure about chest pain, get checked.', ['nhsPanic']],
          ['Avoiding what scares you keeps you safe.', 'Avoidance is itself a sign of anxiety. It brings quick relief, but therapy like CBT helps you face things in small steps.', ['nhsPanic', 'nhsGadTreat']],
          ['You should be able to just calm down.', 'Calming is a skill. In the Stanford study, breathing practice helped more the more days people did it.', ['cyclicSigh']],
          ['Needing help means it’s serious.', 'Anxiety is common and treatable. Getting help early makes it easier.', ['nhsGadTreat']],
        ]} />
      </Section>
      <Sources ids={['nhsGad', 'nhsGadTreat', 'nhsPanic', 'hseGad', 'nidirectAnx', 'cyclicSigh', 'nhsActive']} />
    </>
  )
}

/* ── Insomnia ──────────────────────────────────────────── */
function Sleep() {
  return (
    <>
      <GuideCover g="sleep" sections={[['first', 'Start here'], ['check in', 'Is it insomnia?'], ['build a bedtime', 'Build a bedtime'], ['sleep resets', 'Sleep resets'], ['myth or fact', 'Sleep myths']]} />
      <Section n={1} k="first" title={<>Tired minds <span className="ital text-accent">feel everything louder.</span></>}>
        <Expand lead="After a sleepless night, the brain’s emotion centre reacts about 60% more strongly. Small problems really do feel bigger.">
          <p>That figure comes from a brain-imaging study at UC Berkeley. Poor sleep makes worry and low mood harder to manage, and they in turn make sleep harder. You can loosen the loop from the sleep side, and you don’t need pills to start. <SourceTag ids={['sleepEmotion', 'cbti']} /></p>
        </Expand>
      </Section>
      <Section n={2} k="check in" title="Is this insomnia?"><SleepCheck /></Section>
      <Section n={3} k="build a bedtime" title="Work backwards from your alarm"><BedtimeBuilder /></Section>
      <Section n={4} k="sleep resets" title="What sleep specialists suggest">
        <FlipCards labels={['reset', 'why it works']} tones={[0, 1, 2, 3, 4, 5]} items={[
          ['Same wake time, every day.', 'A fixed alarm, even after a bad night, is a core part of CBT-I, the treatment doctors’ guidelines recommend first for long-term insomnia.', ['acpCbti', 'cbti']],
          ['Can’t sleep? Get up.', 'If you are still awake after about 20 minutes, get up and do something relaxing. Go back when you feel sleepy.', ['healthGovSleep']],
          ['Worry earlier in the evening.', 'Moving worries to a set “worry time” reduced how long people spent worrying in several trials.', ['worryPost']],
          ['Get morning light.', 'Light in the morning moves your body clock earlier. Bright light late at night pushes it later.', ['light']],
          ['Keep naps short.', 'If you have trouble sleeping at night, keep daytime naps to 20 minutes or less.', ['healthGovSleep']],
          ['Last coffee 9 hours before bed.', 'A review of 24 studies found caffeine cut sleep by about 45 minutes. To protect the night, have your last coffee about 9 hours before bed.', ['caffeine']],
        ]} />
        <p className="text-[0.95rem] text-muted">If sleep problems last for months, or you snore loudly or wake up gasping, see a doctor.</p>
      </Section>
      <Section n={5} k="myth or fact" title="Sleep myths">
        <FlipCards items={[
          ['I can catch up at the weekend.', 'A steady wake time, every day, is what resets sleep. Big lie-ins work against it.', ['cbti']],
          ['If I can’t sleep, I should keep trying in bed.', 'Lying awake teaches your brain that bed means worrying. Getting up and coming back works better.', ['cbti']],
          ['A nightcap helps me sleep.', 'Alcohol can make you drowsy, but it causes lighter, broken sleep in the second half of the night.', ['alcohol']],
          ['I need a perfect number of hours.', 'Unrealistic expectations about sleep are one of the thoughts CBT-I works to loosen. Worrying about the number keeps you awake.', ['cbti']],
        ]} />
      </Section>
      <Sources ids={['cbti', 'sleepEmotion', 'caffeine', 'alcohol', 'light', 'healthGovSleep', 'acpCbti', 'worryPost']} />
    </>
  )
}

/** Turning to another guide changes the address in place: the page stays where it is, and Back still leaves it. */
function showAddress(k: Guide, lang: 'en' | 'ur') {
  const path = `/understand/${GUIDE_AT[k]}`
  if (HAS_ADDRESS) history.replaceState(history.state, '', (lang === 'ur' ? '/ur' : '') + path)
  applyHead(path, lang)
}

/* Each guide has an address of its own, so it can be shared, found in search and opened straight away. */
const GUIDE_AT: Record<Guide, string> = { thoughts: 'suicidal-thoughts', low: 'depression', anxiety: 'anxiety', sleep: 'insomnia' }
const guideAt = (s?: string) => (Object.keys(GUIDE_AT) as Guide[]).find((k) => GUIDE_AT[k] === s)
const OPENING: Record<Guide, [title: string, purpose: string]> = {
  thoughts: ['Living through suicidal thoughts', 'If you are having thoughts of ending your life, or love someone who is. The warning signs, the next hour, and a safety plan. In danger now? Call 1122.'],
  low: ['Understand depression', 'When udaasi stays for weeks. How depression differs from sadness, the signs to look for, and what helps it lift.'],
  anxiety: ['Understand anxiety', 'You may call it ghabrahat, bechaini or tension. How anxiety and panic attacks feel, why they happen, and what calms them.'],
  sleep: ['Understand insomnia', 'When neend nahi aati, night after night. Check if it is insomnia, build a bedtime, and learn what sleep specialists suggest first.'],
}

export default function Understand() {
  const { guide } = useParams(), opened = guideAt(guide)
  if (guide && !opened) return <NotFound />
  return <Guides opened={opened} />
}

function Guides({ opened }: { opened?: Guide }) {
  const loc = useLocation() as { key: string; state?: { guide?: Guide } }, { lang } = useLang()
  const [g, setG] = useState<Guide>(opened ?? loc.state?.guide ?? 'thoughts')
  const [picked, setPicked] = useState(false), named = opened || picked // the page takes the name of the guide on show
  const [title, purpose] = named ? OPENING[g] : ['Make sense of what you feel', 'Short, hands-on guides to suicidal thoughts, low mood, anxiety and sleepless nights. Tap, flip and explore. Every claim links to its source.']
  const read = useRef<HTMLDivElement>(null)
  // a guide you were sent to (or came back to) is the one to offer next time
  useEffect(() => { const k = opened ?? loc.state?.guide; if (k) noteSpot('/understand', 'Understand', GUIDES[k], { guide: k }) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  // picked from search while already here: turn to that guide
  const came = useRef(loc.key)
  useEffect(() => { if (came.current === loc.key) return; came.current = loc.key; const k = loc.state?.guide; if (!k) return; setG(k); const t = setTimeout(() => document.getElementById('guide-top')?.scrollIntoView({ behavior: 'smooth' }), 350); return () => clearTimeout(t) }, [loc.key]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <ReadProgress />
      <RoomHero n="01" label="Understand" art="understand" bg="#2f5d50" fg="#f3ecdf" title={title} purpose={purpose}>
        {/* someone may have come here straight from a search, on a very hard night: a person is the first thing to offer */}
        {named && g === 'thoughts' && (
          <div className="mt-6 flex flex-wrap gap-2">
            <a href="tel:1122" className="btn btn-alert no-underline"><Phone size={17} aria-hidden="true" />Call 1122 now</a>
            <Link to="/safe" className="btn border border-current/40 no-underline" style={{ color: 'inherit' }}>I’m not safe right now</Link>
          </div>
        )}
      </RoomHero>
      <div className="sticky top-[4.5rem] z-30 mx-auto max-w-[84rem] px-5 py-3 sm:top-[5.2rem]">
        <Tabs id="guide" value={g} onChange={(k) => { setG(k); setPicked(true); showAddress(k, lang); noteSpot('/understand', 'Understand', GUIDES[k], { guide: k }); document.getElementById('guide-top')?.scrollIntoView({ behavior: 'smooth' }) }}
          tabs={(['thoughts', 'low', 'anxiety', 'sleep'] as const).map((key) => ({ key, label: GUIDES[key], to: `/understand/${GUIDE_AT[key]}` }))} />
      </div>
      <div id="guide-top" ref={read} className="mx-auto max-w-[84rem] scroll-mt-28 px-5 pb-16">
        <Listen target={read} resetKey={g} className="mt-2" />
        <AnimatePresence mode="wait">
          <motion.div key={g} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.6, ease: EXHALE }}>
            {g === 'thoughts' ? <Thoughts /> : g === 'low' ? <Low /> : g === 'anxiety' ? <Anxiety /> : <Sleep />}
          </motion.div>
        </AnimatePresence>
      </div>
      <MoreGuides />
      <NextRoom from="/understand" />
    </>
  )
}
