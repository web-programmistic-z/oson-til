# Oson Til

Oson Til is a React and Vite language-learning app with a shared Supabase leaderboard.

## Run locally

1. Copy `.env.example` to `.env.local`.
2. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to the Supabase project URL and publishable key.
3. Apply all SQL migrations in `supabase/migrations` to the project.
4. In Supabase, enable anonymous sign-ins under **Authentication → Sign In / Providers**.
5. Run `npm install` and `npm run dev`.

The publishable key is intended for browser use. Never use a Supabase secret or service-role key in the frontend.

## Deploy to Vercel

Add these project environment variables in **Vercel → Settings → Environment Variables**:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Apply the SQL migration and enable anonymous sign-ins in Supabase before deploying. Redeploy after changing Vercel environment variables.

## SMS reminders

SMS delivery uses Twilio from a Supabase Edge Function; Twilio credentials must never be added to the frontend.

1. Create a Twilio account and configure an alphanumeric sender ID. Add `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, and `TWILIO_SENDER_ID` as Supabase Edge Function secrets. For Uzbekistan, Twilio requires a registered sender ID for Ucell; see [Twilio's Uzbekistan SMS guidance](https://www.twilio.com/en-us/guidelines/uz/sms).
2. Deploy `supabase/functions/send-sms-reminders` with the Supabase CLI. The function uses Supabase's `SUPABASE_SERVICE_ROLE_KEY` and `SUPABASE_URL` runtime secrets; keep the service-role key private.
3. Enable the `pg_cron`, `pg_net`, and `vault` extensions in Supabase. Store the project URL and service-role key in Vault, then schedule the function hourly from the Supabase SQL editor:

   ```sql
   select vault.create_secret('https://YOUR_PROJECT_REF.supabase.co', 'sms_project_url');
   select vault.create_secret('YOUR_SERVICE_ROLE_KEY', 'sms_service_role_key');

   select cron.schedule(
     'oson-til-sms-reminders',
     '0 * * * *',
     $$
       select net.http_post(
         url := (select decrypted_secret from vault.decrypted_secrets where name = 'sms_project_url')
           || '/functions/v1/send-sms-reminders',
         headers := jsonb_build_object(
           'Content-Type', 'application/json',
           'Authorization', 'Bearer ' || (
             select decrypted_secret from vault.decrypted_secrets where name = 'sms_service_role_key'
           )
         ),
         body := '{}'::jsonb
       );
     $$
   );
   ```

SMS is off by default. Users may enter a local Uzbek number (`901234567` or `0901234567`) or an international-format number (`+998901234567`), explicitly consent, and enable SMS in site settings. Local numbers are converted to E.164 format before saving. Phone numbers are not verified by OTP. Reminders use Asia/Tashkent time: the morning greeting is sent at 07:00, the test reminder is sent after 1, 2, 3, 7, or 10 days without a recorded visit, and a leaderboard message is sent when a player's rank drops. Each category and all SMS can be switched off separately.
