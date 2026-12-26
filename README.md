# Oson Til

Oson Til is a React and Vite language-learning app with a shared Supabase leaderboard.

## Run locally

1. Copy `.env.example` to `.env.local`.
2. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to the Supabase project URL and publishable key.
3. Apply `supabase/migrations/20261226054707_create_global_leaderboard.sql` to the project.
4. In Supabase, enable anonymous sign-ins under **Authentication → Sign In / Providers**.
5. Run `npm install` and `npm run dev`.

The publishable key is intended for browser use. Never use a Supabase secret or service-role key in the frontend.

## Deploy to Vercel

Add these project environment variables in **Vercel → Settings → Environment Variables**:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Apply the SQL migration and enable anonymous sign-ins in Supabase before deploying. Redeploy after changing Vercel environment variables.
