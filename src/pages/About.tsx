import { PageHeader } from '../components/PageHeader'

export default function About() {
  return (
    <div className="zone min-h-full">
      <PageHeader index="§" label="Site information" title="About & safety policy"
        purpose="What Serene is, what it is not, and how we keep this space safe." />
      <div className="mx-auto max-w-[84rem] px-5 pb-16">
        <div className="measure space-y-5 text-[1.02rem]">
          <p><strong>Serene is not a medical or emergency service.</strong> It offers general information and self-help tools. It cannot diagnose, treat or respond to emergencies. If you are in danger, call 1122, 115 or 15.</p>
          <p>Everything that helps you is open to everyone. Helplines, tools, guides and the companion never sit behind a login.</p>
          <p>The brain dump in the Calm Toolkit stays on your device and is never sent anywhere. If you need to leave quickly, the Quick exit button in the “Need help now?” panel (or pressing Esc twice) takes you away from the site and out of your back button.</p>
          <p>Community posts are moderated. We do not publish descriptions of self-harm or methods, or advice on medication doses. If a post sounds like someone is in crisis, we hold it back and show them helplines privately.</p>
        </div>
      </div>
    </div>
  )
}
