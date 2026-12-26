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

4. Start the app:

   ```bash
   npm run dev
   ```

Open `http://localhost:3000`.

## Routes

- `/feed` - shared warnings
- `/report/new` - submit a warning
- `/ask` - ask "Is this real?"
- `/check` - check a number or URL
- `/moderation` - volunteer-only moderation
- `/login` and `/signup` - email/password and magic-link auth
- `/about` - mission and sponsor firewall
