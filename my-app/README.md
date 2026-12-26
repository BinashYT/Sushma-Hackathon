# Cyber Chautari

A bilingual (Nepali + English), community-powered scam warning platform for Nepal.

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Add `.env.local` in the project root:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://csnznkzzvcjswjhpawea.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_gTCfjjNk-4j_UygRCUeTAg_k51XhZsb
   ```

3. In Supabase, open the SQL editor and run `supabase/migrations.sql` once. This creates the schema, RLS policies, screenshots bucket, search RPC, and five demo reports.
   Then run `supabase/profile_setup.sql` once to add profile fields, public profile policies, and the avatar bucket.
   For the admin dashboard, run `supabase/admin_panel.sql` once. This adds staff-only report visibility and the secure admin role-change function.

4. Start the app:

   ```bash
   npm run dev
   ```

Open `http://localhost:3000`.

## Google OAuth setup

The app now includes the Google sign-in button and `/auth/callback` exchange route.

1. Create an OAuth 2.0 Web application in Google Cloud Console.
2. Add `http://localhost:3000/auth/callback` to Authorized redirect URIs for Google.
3. Copy the Google Client ID and Client Secret into Supabase Authentication > Providers > Google.
4. Enable Google and save.
5. In Supabase Authentication > URL Configuration:
   - Set the Site URL to `http://localhost:3000` for local development.
   - Add `http://localhost:3000/**` to Redirect URLs.
   - Add the production domain and callback URL before deployment.
6. Restart the Next.js server and test **Continue with Google** on `/login`.

## Routes

- `/feed` - shared warnings
- `/report/new` - submit a warning
- `/ask` - ask "Is this real?"
- `/check` - check a number or URL
- `/moderation` - volunteer-only moderation
- `/login` and `/signup` - email/password and magic-link auth
- `/about` - mission and sponsor firewall
