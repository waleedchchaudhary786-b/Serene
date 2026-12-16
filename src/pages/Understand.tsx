import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Link, useLocation } from 'react-router-dom'
import { noteSpot, GUIDES } from '../services/resume'
import { RoomHero } from '../components/RoomHero'
import { Tabs } from '../components/Tabs'
import { CrisisCard } from '../components/CrisisCard'
import { FlipCards } from '../components/FlipCards'
import { NextRoom } from '../components/NextRoom'
import { ReadProgress } from '../components/ReadProgress'
import { SourceTag } from '../components/SourceTag'
import { SOURCES } from '../data/sources'
import { EXHALE } from '../utils/motion'
import { Reasons } from '../sections/care/Plans'
import { Section, GuideCover, Tunnel, SafetyPlan, BodyMap, BedtimeBuilder, SleepCheck, type Guide } from '../sections/understand/Parts'
import { Expand, ChipReveal, SignsExplorer, NextHour, Stepper, PanicWave, VolumeDown } from '../sections/understand/Interactive'

function Sources({ ids }: { ids: string[] }) {
  return (
    <div className="border-t border-line py-8">
      <p className="label mb-3">§ sources for this guide</p>
      <ul className="grid gap-2 sm:grid-cols-2">
        {ids.map((id) => { const s = SOURCES[id]; return (
          <li key={id}><a href={s.url} target="_blank" rel="noopener noreferrer" data-cursor="read ↗" className="tilt card relative flex h-full flex-col p-4 no-underline transition-colors duration-300 hover:border-accent">
            <span className="label">{s.org}</span><span className="mt-1 text-[0.95rem] text-exit-ink">{s.title} ↗</span></a></li>
        ) })}
      </ul>
      <p className="mt-4 text-[0.85rem] text-muted">General information, not a diagnosis. <Link to="/evidence" className="text-exit-ink">See all of our sources →</Link></p>
    </div>
  )
}

/* ── Suicidal thoughts ─────────────────────────────────── */
function Thoughts() {
  return (
    <>
      <GuideCover g="thoughts" sections={[['✦ first', 'Start here'], ['◌ the tunnel', 'Why it feels hopeless'], ['§ what can contribute', 'What adds to the weight'], ['§ warning signs', 'Warning signs'], ['→ right now', 'The next hour'], ['♡ plan ahead', 'Your safety plan'], ['♡ for friends', 'Helping a friend'], ['↻ myth or fact', 'Myths and facts']]} />
      <Section n={1} k="✦ first" title={<>If this is about you, <span className="ital text-accent">thank you for staying.</span></>}>
        <Expand lead="These thoughts are a sign of how much pain you are carrying, not of who you are. They come in waves, and waves pass.">
          <p>Thoughts of not wanting to be alive are more common than people say out loud. They are not weakness. Right now the goal is not to fix your whole life, only to get through the next few hours safely and let someone help.</p>
        </Expand>
        <CrisisCard compact />
      </Section>
      <Section n={2} k="◌ the tunnel" title="Why everything can feel hopeless"><Tunnel /></Section>
      <Section n={3} k="§ what can contribute" title="Things that add to the weight">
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
      <Section n={4} k="§ warning signs" title="Signs to take seriously"><SignsExplorer /></Section>
      <Section n={5} k="→ right now" title="Getting through the next hour">
        <NextHour steps={['Move away from anything you could use to hurt yourself, or go where other people are.', 'Call or message someone. You can just say “I’m not okay and I don’t want to be alone.”', 'Breathe out slowly, longer than you breathe in.', 'Remind yourself: this is the peak of a wave. It will not stay this intense.']} />
        <Link to="/toolkit" state={{ tool: 'breathe' }} className="btn btn-ghost no-underline">Breathe with us →</Link>
      </Section>
      <Section n={6} k="♡ plan ahead" title="A safety plan, ready for a hard day">
        <p className="text-muted">In a large study, making a safety plan with follow-up calls halved suicidal behaviour over six months. <SourceTag ids={['safetyPlan']} /></p>
        <SafetyPlan />
        <Reasons />
      </Section>
      <Section n={7} k="♡ for friends" title="If you’re worried about someone">
        <Stepper steps={[
          ['Ask directly.', '“Are you thinking about suicide?” Research shows asking does not put the idea in their head.'],
          ['Listen without fixing.', 'You don’t need perfect words. Let them talk, and take them seriously.'],
          ['Help keep them safe.', 'Stay with them if they’re in danger and help move away anything they could use to hurt themselves.'],
          ['Connect them to help.', 'Sit with them while they call a helpline, a doctor, or someone they trust.'],
          ['Follow up.', 'A message the next day matters more than you think.'],
        ]} />
        <SourceTag ids={['askReview', 'nimhFaq']} />
        <Link to="/someone" className="btn btn-ghost no-underline">The full step-by-step guide, with words to use →</Link>
      </Section>
      <Section n={8} k="↻ myth or fact" title="Things people get wrong">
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

/* ── Anxiety ───────────────────────────────────────────── */
function Anxiety() {
  return (
    <>
      <GuideCover g="anxiety" sections={[['✦ first', 'Start here'], ['◌ in the body', 'In your body'], ['§ in the mind', 'In your mind'], ['§ panic', 'Panic attacks'], ['§ what feeds it', 'Turn the volume down'], ['→ what helps', 'What helps'], ['↻ myth or fact', 'Myths and facts']]} />
      <Section n={1} k="✦ first" title={<>An alarm that <span className="ital text-accent">rings too easily.</span></>}>
        <Expand lead="Anxiety is your body’s alarm system. With an anxiety problem it rings when there’s no fire, or keeps ringing after the danger has gone.">
          <p>The feelings are real even when the threat isn’t. When stress hormones like adrenaline and cortisol are released, they cause physical symptoms such as a faster heart and sweating. <SourceTag ids={['nidirectAnx']} /></p>
        </Expand>
      </Section>
      <Section n={2} k="◌ in the body" title="Where you might feel it"><BodyMap /></Section>
      <Section n={3} k="§ in the mind" title="How it can feel inside">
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
      <Section n={4} k="§ panic" title="If it hits all at once"><PanicWave />
        <Link to="/toolkit" state={{ tool: 'ground' }} className="btn btn-ghost no-underline">Try 5-4-3-2-1 grounding →</Link>
      </Section>
      <Section n={5} k="§ what feeds it" title="Turn the volume down">
        <p className="text-muted">Tap anything you could cut back on this week.</p>
        <VolumeDown items={[['Too little sleep', ['sleepEmotion']], ['Late caffeine', ['caffeine']], ['Alcohol', ['alcohol']], ['Avoiding what scares you', ['nhsPanic']], ['Late-night screens', ['light']], ['Sitting still all day', ['nhsActive']]]} />
      </Section>
      <Section n={6} k="→ what helps" title="What actually helps">
        <ChipReveal items={[
          ['Talking therapy (CBT)', 'One of the main treatments the NHS offers for generalised anxiety.'],
          ['Moving your body', 'Being active releases feel-good hormones and can reduce anxiety and stress.'],
          ['Slow breathing', 'In a Stanford study, five minutes a day of breathing with long exhales reduced anxiety and improved mood.'],
          ['Talking to someone', 'Good relationships help your sense of belonging and self-worth.'],
          ['Seeing a doctor', 'If anxiety affects daily life or causes distress, it’s worth getting help. You don’t have to wait until it’s unbearable.'],
        ]} src={['nhsGadTreat', 'nhsActive', 'cyclicSigh', 'nhs5steps']} />
      </Section>
      <Section n={7} k="↻ myth or fact" title="Common anxiety myths">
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
      <GuideCover g="sleep" sections={[['✦ first', 'Start here'], ['◌ check in', 'Is it insomnia?'], ['§ build a bedtime', 'Build a bedtime'], ['→ sleep resets', 'Sleep resets'], ['↻ myth or fact', 'Sleep myths']]} />
      <Section n={1} k="✦ first" title={<>Tired minds <span className="ital text-accent">feel everything louder.</span></>}>
        <Expand lead="After a sleepless night, the brain’s emotion centre reacts about 60% more strongly. Small problems really do feel bigger.">
          <p>That figure comes from a brain-imaging study at UC Berkeley. Poor sleep makes worry and low mood harder to manage, and they in turn make sleep harder. You can loosen the loop from the sleep side, and you don’t need pills to start. <SourceTag ids={['sleepEmotion', 'cbti']} /></p>
        </Expand>
      </Section>
      <Section n={2} k="◌ check in" title="Is this insomnia?"><SleepCheck /></Section>
      <Section n={3} k="§ build a bedtime" title="Work backwards from your alarm"><BedtimeBuilder /></Section>
      <Section n={4} k="→ sleep resets" title="What sleep specialists suggest">
        <FlipCards labels={['reset', 'why it works']} items={[
          ['Same wake time, every day.', 'A fixed alarm, even after a bad night, is a core part of CBT-I, the first-choice treatment for insomnia.', ['cbti']],
          ['Can’t sleep? Get up.', 'CBT-I suggests leaving bed if you lie awake for more than about 10 minutes, and returning when sleepy.', ['cbti']],
          ['Worry earlier in the evening.', 'Moving worries to a set “worry time” reduced how long people spent worrying in several trials.', ['worryPost']],
          ['Get morning light.', 'Light in the morning moves your body clock earlier. Bright light late at night pushes it later.', ['light']],
          ['Keep naps short.', 'If you nap, 20 to 30 minutes refreshes you without dropping into deep sleep.', ['naps']],
          ['Stop caffeine 8 hours before bed.', 'Caffeine’s half-life can be up to 12 hours, so an afternoon cup can still be working at bedtime.', ['caffeine']],
        ]} />
        <p className="text-[0.95rem] text-muted">If sleep problems last for months, or you snore loudly or wake up gasping, see a doctor.</p>
      </Section>
      <Section n={5} k="↻ myth or fact" title="Sleep myths">
        <FlipCards items={[
          ['I can catch up at the weekend.', 'A steady wake time, every day, is what resets sleep. Big lie-ins work against it.', ['cbti']],
          ['If I can’t sleep, I should keep trying in bed.', 'Lying awake teaches your brain that bed means worrying. Getting up and coming back works better.', ['cbti']],
          ['A nightcap helps me sleep.', 'Alcohol can make you drowsy, but it causes lighter, broken sleep in the second half of the night.', ['alcohol']],
          ['I need a perfect number of hours.', 'Unrealistic expectations about sleep are one of the thoughts CBT-I works to loosen. Worrying about the number keeps you awake.', ['cbti']],
        ]} />
      </Section>
      <Sources ids={['cbti', 'sleepEmotion', 'caffeine', 'alcohol', 'light', 'naps', 'worryPost']} />
    </>
  )
}

export default function Understand() {
  const loc = useLocation() as { state?: { guide?: Guide } }
  const [g, setG] = useState<Guide>(loc.state?.guide ?? 'thoughts')
  // a guide you were sent to (or came back to) is the one to offer next time
  useEffect(() => { const k = loc.state?.guide; if (k) noteSpot('/understand', 'Understand', GUIDES[k], { guide: k }) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <ReadProgress />
      <RoomHero n="01" label="Understand" art="understand" bg="#2f5d50" fg="#f3ecdf" title="Make sense of what you feel"
        purpose="Short, hands-on guides to suicidal thoughts, anxiety and sleepless nights. Tap, flip and explore. Every claim links to its source." />
      <div className="sticky top-[4.5rem] z-30 mx-auto max-w-[84rem] px-5 py-3 sm:top-[5.2rem]">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 -top-3 -bottom-5 bg-[linear-gradient(to_bottom,var(--bg)_0%,var(--bg)_72%,transparent)]" />
        <Tabs id="guide" value={g} onChange={(k) => { setG(k); noteSpot('/understand', 'Understand', GUIDES[k], { guide: k }); document.getElementById('guide-top')?.scrollIntoView({ behavior: 'smooth' }) }}
          tabs={[{ key: 'thoughts', label: 'Suicidal thoughts' }, { key: 'anxiety', label: 'Anxiety' }, { key: 'sleep', label: 'Insomnia' }]} />
      </div>
      <div id="guide-top" className="mx-auto max-w-[84rem] scroll-mt-28 px-5 pb-16">
        <AnimatePresence mode="wait">
          <motion.div key={g} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.6, ease: EXHALE }}>
            {g === 'thoughts' ? <Thoughts /> : g === 'anxiety' ? <Anxiety /> : <Sleep />}
          </motion.div>
        </AnimatePresence>
      </div>
      <NextRoom from="/understand" />
    </>
  )
}
