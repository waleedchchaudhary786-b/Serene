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

## 3. Turn on the AI companion (free, off by default)
Without this the companion answers from its own written replies, on the visitor's device. With it, an open AI model on
Cloudflare Workers AI writes the replies. Do step 2 first, because Supabase signs visitors in.

Do not swap in Google AI Studio (the Gemini API): its terms forbid sites that under-18s are likely to use.

1. Make a free account at dash.cloudflare.com. Stay on the free plan and add no card, so it can never cost money.
2. Workers AI → **Use REST API**. Copy the **Account ID**, and create a **Workers AI API token**.
3. Supabase → Edge Functions → Secrets. Add these three (never put them in the code or in a chat):
   - `CLOUDFLARE_ACCOUNT_ID`
   - `CLOUDFLARE_AI_TOKEN`
   - `ALLOWED_ORIGINS` = `https://serenepk.com,https://www.serenepk.com`
4. Supabase → Edge Functions → **Deploy a new function → Via editor**. Name it `companion`, paste
   `supabase/functions/companion/index.ts`, add a second file `guard.ts` with the same file from this folder, and deploy.
   Leave **Verify JWT** on: it works with the way visitors are signed in (checked 30 December 2026). If that ever stops, the
   function also checks the visitor itself, so it can be turned off.
5. Test it well in English, Roman Urdu and Urdu **before** the next step.
6. Vercel → Settings → Environment Variables: `VITE_COMPANION_ENDPOINT` =
   `https://YOUR-PROJECT.supabase.co/functions/v1/companion`, then redeploy. This is the on switch. Remove it to switch off.
   The privacy page, About page and chat change their wording by themselves.

How people are protected:
- Crisis, blackmail and sexual messages are answered on the device and never sent. Swear words, phone numbers, emails, links and
  "my name is…" are taken out of the rest, on the device and again on the server.
- `guard.ts` tells the model how to answer, then checks each reply for medicines, diagnoses, numbers, links, promises, blame,
  claims of being human, and the wrong language. If a reply fails, the visitor gets one of Serene's own.
- Each visitor gets 10 messages a minute and 60 a day (reading a reply in Urdu counts as one), and the site 500 a day (`COMPANION_PER_MINUTE`, `COMPANION_PER_DAY`,
  `COMPANION_SITE_PER_DAY`), to stay inside Cloudflare's free daily allowance. Past that, Serene's own replies take over.
- To try another model set `COMPANION_MODEL`. Check its licence first. Tests: `node --experimental-strip-types --test supabase/functions/companion/guard.test.ts`

## 4. Owners
Staff (the main admin, owners and moderators) are set up by email, before or after they first sign in.
Follow **Staff sign-in** below: run `supabase/staff.private.sql` once, and the main admin adds everyone else from `/staff`.

## 5. Publish (serenepk.com)
The site is ready for **Vercel** or **Cloudflare Pages** (both free). The files that make direct links such as
`serenepk.com/toolkit` work are already included (`vercel.json`, `public/_redirects`), and so are `robots.txt`,
`sitemap.xml` and the share picture `og.jpg`.

1. **Merge** the `mobile-polish` branch into `main` on GitHub.
2. **Create the project.** On vercel.com (or Cloudflare → Workers & Pages → Pages), sign in with GitHub and import
   the Serene repository. Framework: Vite. Build command `npm run build`, output folder `dist`.
3. **Environment variables** (Settings → Environment Variables), the same values as `.env.local`:
   `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and if they are set up, `VITE_COMPANION_ENDPOINT`,
   `VITE_VAPID_PUBLIC_KEY`, `VITE_CONTACT_EMAIL`. Then redeploy.
4. **Domain.** In the project's Domains settings add `serenepk.com` and `www.serenepk.com`, and copy the DNS records it
   shows into the registrar where the domain was bought. It can take up to a day to go live.
5. **Privacy inbox.** The Privacy page lists `hello@serenepk.com` for data requests. Turn on free email forwarding at the
   registrar (or Cloudflare Email Routing) so that address forwards to a real inbox, or set `VITE_CONTACT_EMAIL`
   to an address you already read. Test it by sending yourself an email.
6. **Supabase** → Authentication → URL Configuration: Site URL `https://serenepk.com`, Redirect URLs
   `https://serenepk.com/staff` and `https://www.serenepk.com/staff` (see Staff sign-in below).
7. **Check on a phone:** open the site, tap a call button (it should open the dialler), post in Community,
   sign in at `/staff` as the main admin, and share the link on WhatsApp to see the preview card.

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
