# PCM Exam Tracker 2026

Quick overview
--------------
This Next.js app lists PCM entrance exams and allows users to subscribe with an email. A serverless endpoint checks upcoming deadlines and sends email reminders.

Setup (5–15 minutes)
--------------------
1. Create a Supabase project (free): https://app.supabase.com
   - Create a table `subscribers` with columns:
     - `id` (uuid, default: gen_random_uuid(), primary key)
     - `email` text
     - `exam_id` text
     - `created_at` timestamptz default now()

   - Copy your `SUPABASE_URL` and `SUPABASE_ANON_KEY` (anon key) and add them to Vercel env vars as `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

2. SMTP (email)
   - You can use Gmail (Gmail SMTP requires an App Password if 2FA enabled) or a transactional provider (Mailgun / SendGrid).
   - Add these env vars in Vercel:
     - `SMTP_HOST` (e.g. smtp.gmail.com)
     - `SMTP_PORT` (587 or 465)
     - `SMTP_USER` (your SMTP username / email)
     - `SMTP_PASS` (SMTP password or app password)
     - `FROM_EMAIL` (optional)
     - `ALERTS_SECRET` (random secret string)

3. Deploy
   - Push this repo to GitHub.
   - On Vercel, import the GitHub repo and deploy.
   - Set the environment variables on Vercel as noted above.

4. Schedule the alerts
   - Use Vercel Cron Jobs (or GitHub Actions) to call the endpoint daily:
     - GET https://<your-vercel-app>/api/sendAlerts?secret=<ALERTS_SECRET>
     - Or set header x-alerts-secret: <ALERTS_SECRET>

5. Edit exam list
   - Update `data/exams.json` with more exams (private colleges, states, university-specific) and redeploy.

Notes and customization
-----------------------
- The `sendAlerts` endpoint uses a simple rule: notify 1 day before application start, 3 days before application end, and 7 days before exam. Adjust logic as you like.
- You can extend the `subscribers` table to include `phone` for SMS (via Twilio) or `timezone` to localize dates.

Enjoy! 🎉
