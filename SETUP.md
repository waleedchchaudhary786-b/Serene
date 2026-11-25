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
1. Get an API key from console.anthropic.com.
2. Install the Supabase CLI, then in this folder run:
   - `supabase functions deploy companion --no-verify-jwt`
   - `supabase secrets set ANTHROPIC_API_KEY=your-key`
3. Add to `.env.local`: `VITE_COMPANION_ENDPOINT=https://YOUR-PROJECT.supabase.co/functions/v1/companion`
Without this, the companion still works using its built-in scripted replies. Crisis detection always runs in the browser first.

## 4. Owners
After the three owners have signed up, run the last line of `supabase/schema.sql` with their emails filled in.

## 5. Publish
`npm run build` makes a `dist` folder. Upload it to Vercel, Netlify or GitHub Pages and add the same three `VITE_` values in the host's environment settings.

## Keep it safe
- Re-check helpline numbers every few months in `src/data/helplines.ts`.
- Every source the site cites is in `src/data/sources.ts`.
