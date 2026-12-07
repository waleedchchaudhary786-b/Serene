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
4. **Authentication → Sign In / Providers → Email** must be on (it is by default).
   Supabase's built-in email sends only a few messages an hour, which is enough for a small team.
   For more, add your own SMTP under **Authentication → Emails**.
