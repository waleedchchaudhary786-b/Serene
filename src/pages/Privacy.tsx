import { Link } from 'react-router-dom'
import { PageHeader } from '../components/PageHeader'

// TODO before the Play Store upload: put the inbox people should write to about their data.
const CONTACT_EMAIL = 'serene.privacy@example.com'
const UPDATED = '1 December 2026'

export default function Privacy() {
  return (
    <div className="zone min-h-full">
      <PageHeader index="§" label="Site information" title="Privacy policy"
        purpose="What Serene stores, where it is kept, and how you can remove it." />
      <div className="mx-auto max-w-[84rem] px-5 pb-16">
        <div className="measure space-y-5 text-[1.02rem]">
          <p className="label">Last updated {UPDATED}. This policy covers the Serene website and the Serene app for Android and iOS.</p>

          <h2 className="pt-4 text-xl font-semibold">The short version</h2>
          <p>Serene does not ask for your name, email address, phone number or location, and you never need an account to use it. Most of what you write stays on your own device. We do not sell data, show adverts or use tracking or analytics tools.</p>

          <h2 className="pt-4 text-xl font-semibold">What stays on your device</h2>
          <p>Your journal, brain dump, safety plan, reasons for living, staying-well plan, thought checks, worry jar, sleep diary, trusted people, hope box, energy and mood tracking, and your light or dark theme choice are saved in your browser or app storage on your own phone or computer. They are never sent to us. Clearing the app’s data, uninstalling the app or clearing your browser storage deletes them for good.</p>

          <h2 className="pt-4 text-xl font-semibold">What is stored on our server</h2>
          <p>The forum and community wall are shared with other visitors, so posts you choose to publish there are stored in our database, which is hosted by Supabase. Each post is saved with the pseudonym shown beside it, the text you wrote and the time it was posted. To let you edit or delete your own posts, Serene signs your device in anonymously. This creates a random identifier that is not linked to your name, email or phone. If you report a post, we store which post was reported so a moderator can review it. A moderator reads new posts before other visitors see them, and posts that sound like a crisis are kept private between you and the moderators.</p>

          <h2 className="pt-4 text-xl font-semibold">The companion</h2>
          <p>When you talk to the companion, your recent messages are sent to Serene’s server function, which passes them to an AI model provided by Anthropic to write a reply. Messages are used only to produce that reply and are not saved in our database. Safety checks for crisis language run on your device before anything is sent. Please do not share your full name, address or other identifying details in the companion.</p>

          <h2 className="pt-4 text-xl font-semibold">Links and phone numbers</h2>
          <p>Tapping a helpline number opens your phone’s dialler, and tapping an outside website opens it in a browser. Those services have their own privacy policies, and Serene does not see what happens there.</p>

          <h2 className="pt-4 text-xl font-semibold">Deleting your data</h2>
          <p>You can delete your own forum threads at any time from the thread itself. For community wall posts or replies, email us. Data on your device is removed when you clear the app’s storage or uninstall it. To ask us to remove anything else, email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> and include the post or pseudonym you mean. We will act on requests within 30 days.</p>

          <h2 className="pt-4 text-xl font-semibold">Security</h2>
          <p>All data sent between your device and our server is encrypted in transit. Database rules only let an author change their own forum threads, and moderators remove posts that break the <Link to="/about">safety policy</Link>.</p>

          <h2 className="pt-4 text-xl font-semibold">Young people</h2>
          <p>Serene is written for teenagers and adults, and it collects no personal identifying information from anyone. If you are under 13, please use Serene with a parent or trusted adult.</p>

          <h2 className="pt-4 text-xl font-semibold">Changes and contact</h2>
          <p>If this policy changes, the new version will appear on this page with a new date. Questions about privacy can be sent to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>

          <p><strong>Serene is not a medical or emergency service.</strong> If you are in danger, call 1122, 115 or 15.</p>
        </div>
      </div>
    </div>
  )
}
