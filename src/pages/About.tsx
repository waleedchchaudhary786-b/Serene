import { PageHeader } from '../components/PageHeader'

export default function About() {
  return (
    <div className="zone min-h-full">
      <PageHeader index="§" label="Site information" title="About & safety policy"
        purpose="What Sukoon is, what it is not, and how we keep this space safe." />
      <div className="mx-auto max-w-[84rem] px-5 pb-16">
        <div className="measure space-y-5 text-[1.02rem]">
          <p><strong>Sukoon is not a medical or emergency service.</strong> It offers general information and self-help tools. It cannot diagnose, treat or respond to emergencies. If you are in danger, call 1122, 115 or 15.</p>
          <p>Everything that helps you is open to everyone. Helplines, tools, guides and the companion never sit behind a login.</p>
          <p>The brain dump in the Calm Toolkit stays on your device and is never sent anywhere. Quick exit, or pressing Esc twice, leaves the site at once and removes it from your back button.</p>
          <p>Community posts are moderated. We do not publish descriptions of self-harm or methods, or advice on medication doses. If a post sounds like someone is in crisis, we hold it back and show them helplines privately.</p>
        </div>
      </div>
    </div>
  )
}
