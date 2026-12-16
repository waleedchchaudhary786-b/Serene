# Serene setup (for a non-technical owner)

## 1. Run it on your computer
1. Install Node.js 20 or newer from nodejs.org.
2. In this folder run `npm install`, then `npm run dev`, and open the link it prints.
The site works straight away with built-in helplines, guides and example community posts.

## 2. Connect the database (shared community wall)
1. Create a free project at supabase.com.
2. Open **SQL editor**, paste everything in `supabase/schema.sql`, and press **Run**.
3. Copy **Project URL** and **anon public key** from Project settings → API.
4. Copy `.env.example` to `.env.local` and paste them in.
5. In Authentication → Sign In / Providers, turn on **Allow anonymous sign-ins**. This lets visitors post without an account while only letting them edit or delete their own posts.
Now forum threads and replies from one visitor appear for everyone, live.

## 3. Turn on the AI companion
Do step 2 first. The companion only answers signed-in visitors, and Supabase is what signs them in.
1. Get an API key from console.anthropic.com. In its **Billing** settings set a monthly spend limit you are comfortable with. That is your hard ceiling whatever happens.
2. Install the Supabase CLI, then in this folder run:
   - `supabase functions deploy companion --no-verify-jwt` (the function checks the visitor's token itself)
   - `supabase secrets set ANTHROPIC_API_KEY=your-key`
   - `supabase secrets set ALLOWED_ORIGINS=https://your-site-address` (comma-separate several; the apps are allowed already)
3. Add to `.env.local`: `VITE_COMPANION_ENDPOINT=https://YOUR-PROJECT.supabase.co/functions/v1/companion`

How it is protected from people spending your credit:
- Only visitors with a Serene session can use it. Anonymous sign-ins are rate limited by Supabase per IP address.
- Other websites are refused by origin.
- Each visitor gets 6 messages a minute and 60 a day, and the whole site gets 2,000 a day. Change these with the secrets `COMPANION_PER_MINUTE`, `COMPANION_PER_DAY` and `COMPANION_SITE_PER_DAY`.
- Messages are trimmed before they reach the model, and replies are capped at 300 tokens.
When a limit is reached the companion quietly switches to its scripted replies. Without any of this, the companion still works using those scripted replies.
Crisis detection always runs in the browser first.

## 4. Owners
After the three owners have signed up, run the last line of `supabase/schema.sql` with their emails filled in.

## 5. Publish
`npm run build` makes a `dist` folder. Upload it to Vercel, Netlify or GitHub Pages and add the same three `VITE_` values in the host's environment settings.

## Keep it safe
- Re-check helpline numbers every few months in `src/data/helplines.ts`.
- Every source the site cites is in `src/data/sources.ts`.


## Staff sign-in (owner and moderators)

1. Run `supabase/schema.sql` again in the SQL editor (it is safe to re-run). It adds the staff tables and rules.
2. Add the staff in the SQL editor: run `supabase/staff.private.sql` (it is on the build computer only,
   never in git). It makes the main admin and the owners. After that, they add everyone else from `/staff`.
   The pattern, if the file is missing:
   ```sql
   insert into staff_emails (email, role, main) values ('main@example.com', 'owner', true), ('owner@example.com', 'owner', false)
   on conflict (email) do update set role = excluded.role, main = excluded.main;
   ```
   Keep real addresses out of git. A `supabase/*.private.sql` file is ignored for exactly this.
3. In Supabase, **Authentication → URL Configuration**: set **Site URL** to the live site's address and add
   `https://<your-site>/staff` under **Redirect URLs**, so sign-in links come back to the staff room.
   With the domain serenepk.com that is `https://serenepk.com` and `https://serenepk.com/staff`
   (add `https://www.serenepk.com/staff` too if the www address is used).
4. So staff can also sign in with a code (handy on phones, where the link may open in another browser), open
   **Authentication → Emails → Magic Link** and add this line to the message:
   `Or type this code on the sign-in page: {{ .Token }}`
5. **Authentication → Sign In / Providers → Email** must be on (it is by default).
   Supabase's built-in email sends only a few messages an hour, which is enough for a small team.
   For more, add your own SMTP under **Authentication → Emails**.

What each role sees in `/staff`:

- **Moderators** (no limit on how many): Waiting, Held, Reports and Wall.
- **Owners**: those, plus Updates and Settings (staff list, review before posting).
- **The main admin**: everything, plus **Traffic** (anonymous visit counts with a short plain-words reading),
  **Activity** (a log of every staff action that nobody can edit), and an **Only me** switch in Settings that
  locks the owner tools so only she can change staff, settings, updates and helplines. Only she adds or removes owners,
  and nobody can demote or remove her. Traffic starts counting once the latest `schema.sql` has been run.


## Notifications (daily check-in, replies, "your post helped")

Everything is off until each person turns it on in **Your space**. Do step 2 (the database) first.
On iPhone, websites can only send notifications once Serene is added to the Home Screen and opened from there
(iOS 16.4 or newer). Android and computers work in the browser too. The store app keeps its own on-phone
check-in reminder and does not need any of this.

1. **Make a key pair** (once). On your computer, in this folder:
   `npx web-push generate-vapid-keys`
   It prints a public key and a private key. Keep the private key secret.
2. **Tell the site the public key.** Add to `.env.local` and to your host's environment settings, then rebuild:
   `VITE_VAPID_PUBLIC_KEY=the-public-key`
3. **Run `supabase/schema.sql` again** in the SQL editor (it is safe to re-run). It adds the notification tables and rules.
4. **Give the sender its secrets and deploy it:**
   - `supabase secrets set VAPID_PUBLIC_KEY=the-public-key VAPID_PRIVATE_KEY=the-private-key VAPID_SUBJECT=mailto:your-email`
   - `supabase functions deploy push --no-verify-jwt`
   (Calling it only sends what is already due, so it is harmless if someone else calls it.)
5. **Run it every five minutes.** In Supabase, **Database → Extensions**, turn on `pg_cron` and `pg_net`.
   Then in the SQL editor run this, with your project's address and service role key
   (Project settings → API) in place of the capitals:
   ```sql
   select cron.schedule('serene-push', '*/5 * * * *', $$
     select net.http_post(
       url := 'https://YOUR-PROJECT.supabase.co/functions/v1/push',
       headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer YOUR-SERVICE-ROLE-KEY'),
       body := '{}'::jsonb
     );
   $$);
   ```
   To stop it later: `select cron.unschedule('serene-push');`

How it behaves:
- The check-in comes within five minutes of the time the person picked, in their own time zone, once a day.
- "Someone replied to you" is sent when a reply to their post is published (after moderation), never for their own replies.
  "Something you shared helped someone" is sent when someone taps "This helped" on their post or hearts their reply,
  at most once a day for each post.
- Community alerts wait until 8 in the morning if they arrive between 11 at night and 8, and come at most once an hour.
  Several at once become one.
- The words on the lock screen never include what anyone wrote.
