# Htet Aung Photography & Videography

A responsive dark-mode editorial Photography & Videography showcase with a **Public Client Site (`/`)** and a **Protected Admin Studio (`/admin`)**.

It supports **two modes automatically**:
1. **Demo / LocalStorage Mode (Zero Setup):** Works immediately out of the box so you can test photo uploads, video embeds, hero cover switching, booking forms, and the Admin Dashboard on desktop or mobile right away.
2. **Live Supabase Mode (Free Cloud Backend):** Connect your free Supabase project to enable real Auth login, PostgreSQL database persistence, and direct cloud uploads to the `portfolio-media` Storage bucket.

---

## 1. Test Immediately in Demo Mode (Mobile or Desktop)

You do **not** need Supabase keys to test the website.

```bash
npm install
npm run dev
```

Open the local URL shown in your terminal (or on mobile via your local network IP / preview URL).

- **Public Client Site:** `/`
  - Filter photos by **All, Wedding, Pre-Wedding, Portrait, Commercial, Event, Video / Showreel**.
  - Tap any photo to open the **Fullscreen Lightbox Viewer** (swipe left/right on mobile, or use `←` / `→` / `ESC` keys on desktop).
  - Tap any video card to open the **Embedded Video Player Modal**.
  - Submit a test booking request from the **Reserve your date** form.
- **Protected Admin Studio:** `/admin` (open `/admin` directly in the browser — hidden from the public client site)
  - Sign in using your **Supabase Auth** email and password (configured in Steps 2–3 below).
  - Upload photos directly from your **phone gallery** or drag-and-drop on desktop (images are automatically compressed to max `1600px` JPEG for fast mobile loading).
  - Publish a **YouTube / Vimeo link** (recommended for 4K films) or a short **.mp4** clip.
  - Edit captions, pick any photo as your **Homepage Hero Cover**, manage **Booking Inquiries** (`New` → `Contacted` → `Booked` → `Archived`), and update your **Brand Name, Phone, Email, Viber, Telegram, Facebook, Bio & Gear**.

> **Note:** On the public client site, starter showcase content displays automatically before Supabase keys are connected, while `/admin` login requires Supabase Authentication.

---

## 2. Create Your Free Supabase Project

1. Go to [https://supabase.com](https://supabase.com) and create a free account.
2. Click **New Project**, pick a name (for example `htet-aung-studio`), set a strong database password, and choose the closest region (e.g., **Singapore**).
3. Wait ~1 minute for the database to finish provisioning.

### Step A: Run `supabase/schema.sql`
1. In your Supabase Dashboard, open **SQL Editor** → **New query**.
2. Open the file `supabase/schema.sql` from this project and copy all contents.
3. Paste into the SQL Editor and click **Run**.
4. This creates:
   - `media_items` (photos & videos)
   - `inquiries` (client booking requests)
   - `services` (photography/video packages)
   - `site_settings` (brand name, hero banner, contact/social links, bio, gear)
   - Row Level Security (RLS) policies so visitors can view the portfolio and submit inquiries, while only signed-in admins can upload/edit/delete.

### Step B: Create the Public `portfolio-media` Storage Bucket
1. In your Supabase Dashboard, open **Storage** → **New bucket**.
2. Name the bucket **exactly**: `portfolio-media`
3. Turn **ON** the toggle **Public bucket** (allows public read access so website visitors can see uploaded photos).
4. Click **Save**.
   *(The storage policies inside `schema.sql` automatically allow public reads and authenticated admin uploads/deletes.)*

### Step C: Create Your Admin Login User
1. In Supabase Dashboard, go to **Authentication** → **Users** → **Add user** → **Create new user**.
2. Enter your real admin email and a strong password (check **Auto Confirm User**).
3. Use this email & password to sign in at `/admin` once connected.

---

## 3. Connect Supabase via `.env`

1. In Supabase Dashboard, go to **Project Settings** → **API**.
2. Copy your **Project URL** and **`anon` `public` key**.
3. Copy `.env.example` to `.env` in the root folder of your project:

```bash
cp .env.example .env
```

4. Fill in your keys (never commit `.env` to GitHub!):

```env
VITE_SUPABASE_URL="https://YOUR_PROJECT_ID.supabase.co"
VITE_SUPABASE_ANON_KEY="YOUR_SUPABASE_ANON_KEY"
```

5. Restart the dev server (`npm run dev`). The site automatically detects the keys and switches from **Demo Mode** to **Live Supabase Mode**.

---

## 4. Deploy for Free on Vercel or Netlify (via GitHub)

### Push to GitHub
1. Create a new repository on [https://github.com](https://github.com).
2. Push this project folder to your GitHub repo (`git init`, `git add .`, `git commit -m "Initial studio site"`, `git push`).

### Option A: Deploy on Vercel (Free)
1. Go to [https://vercel.com](https://vercel.com) and sign in with GitHub.
2. Click **Add New → Project** and select your repository.
3. Framework Preset will auto-detect **Vite**.
4. Open **Environment Variables** and add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Click **Deploy**.
   *(`vercel.json` is already included so refreshing `/admin` works seamlessly.)*

### Option B: Deploy on Netlify (Free)
1. Go to [https://netlify.com](https://netlify.com) and sign in with GitHub.
2. Click **Add new site → Import an existing project** and select your repo.
3. Build command: `npm run build` | Publish directory: `dist`
4. Open **Environment variables** and add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Click **Deploy site**.
   *(`public/_redirects` is already included so `/admin` routes cleanly without 404 errors.)*

---

## Project Structure

- `src/components/public/` — Public Client Site, Fullscreen Lightbox Viewer, Embedded Video Modal
- `src/components/admin/` — Protected Admin Login, Dashboard Overview, Photo/Video Uploader, Media Manager, Booking Inquiries Manager, Site Settings Editor
- `src/lib/supabase.ts` — Supabase client initialization & Demo Mode detection
- `src/lib/repository.ts` — Unified data layer supporting both Supabase and LocalStorage
- `src/lib/mediaUtils.ts` — YouTube/Vimeo parser & client-side image auto-compression
- `supabase/schema.sql` — Complete database schema, RLS policies, Storage policies, and starter seed data
