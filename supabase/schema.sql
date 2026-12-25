-- ============================================================================
-- Htet Aung Photography & Videography — Supabase Schema & Security Policies
-- ============================================================================
-- Run this entire script inside your Supabase Dashboard:
--   SQL Editor -> New query -> Paste -> Run
--
-- Storage Bucket Setup (Manual step in Supabase Dashboard):
--   1. Go to Storage -> New Bucket
--   2. Name: portfolio-media
--   3. Enable "Public bucket" (public read access)
--   4. Optional: Set File size limit to 50MB
--   5. Policies below automatically allow public reads and authenticated writes.
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. MEDIA ITEMS (Photos & Videos)
create table if not exists public.media_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  type text not null check (type in ('photo', 'video')),
  category text not null check (category in (
    'Wedding',
    'Pre-Wedding',
    'Portrait',
    'Commercial',
    'Event',
    'Video / Showreel'
  )),
  client_name text not null default '',
  caption text not null default '',
  url text not null,
  thumbnail_url text,
  video_source text check (video_source in ('youtube', 'vimeo', 'upload')),
  duration text,
  exif text,
  aspect_ratio text not null default 'landscape' check (aspect_ratio in ('landscape', 'portrait', 'square', 'wide')),
  featured boolean not null default false,
  is_hero_cover boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_media_items_category on public.media_items (category);
create index if not exists idx_media_items_created_at on public.media_items (created_at desc);

-- 2. BOOKING INQUIRIES
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  client_name text not null,
  contact text not null,
  event_date date,
  package_name text not null default 'Standard Photo & Film',
  message text not null default '',
  status text not null default 'New' check (status in ('New', 'Contacted', 'Booked', 'Archived')),
  created_at timestamptz not null default now()
);

create index if not exists idx_inquiries_status on public.inquiries (status);
create index if not exists idx_inquiries_created_at on public.inquiries (created_at desc);

-- 3. SERVICES & PACKAGES
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  code text not null default '01',
  name text not null,
  subtitle text not null default '',
  price text not null,
  duration text not null default '',
  deliverables jsonb not null default '[]'::jsonb,
  highlighted boolean not null default false,
  created_at timestamptz not null default now()
);

-- 4. SITE SETTINGS (Single Row id = 1)
create table if not exists public.site_settings (
  id integer primary key check (id = 1),
  brand_name text not null default 'Htet Aung Photography & Videography',
  short_name text not null default 'Htet Aung',
  tagline text not null default 'Timeless visual stories framed in natural light and cinema.',
  hero_subheadline text not null default 'Destination weddings, editorial portraits, brand campaigns, and 4K narrative films crafted across Yangon, Bagan, and beyond.',
  hero_image_url text not null default '',
  location text not null default 'Yangon, Myanmar',
  phone text not null default '+95 9 450 882 190',
  email text not null default 'booking@htetaungstudio.com',
  viber_url text not null default '',
  telegram_url text not null default '',
  facebook_url text not null default '',
  instagram_url text not null default '',
  about_heading text not null default 'Quiet observation, intentional cinema.',
  about_bio text not null default '',
  about_portrait_url text not null default '',
  years_experience text not null default '8+',
  projects_completed text not null default '140+',
  gear_list jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================

alter table public.media_items enable row level security;
alter table public.inquiries enable row level security;
alter table public.services enable row level security;
alter table public.site_settings enable row level security;

-- Media Items: Public read, authenticated admin write
drop policy if exists "Public can view media items" on public.media_items;
create policy "Public can view media items"
  on public.media_items for select
  using (true);

drop policy if exists "Authenticated admin manages media items" on public.media_items;
create policy "Authenticated admin manages media items"
  on public.media_items for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- Inquiries: Anyone can submit a booking inquiry; only authenticated admin reads/updates/deletes
drop policy if exists "Anyone can submit booking inquiry" on public.inquiries;
create policy "Anyone can submit booking inquiry"
  on public.inquiries for insert
  with check (true);

drop policy if exists "Authenticated admin manages inquiries" on public.inquiries;
create policy "Authenticated admin manages inquiries"
  on public.inquiries for select
  using (auth.role() = 'authenticated');

drop policy if exists "Authenticated admin updates inquiries" on public.inquiries;
create policy "Authenticated admin updates inquiries"
  on public.inquiries for update
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

drop policy if exists "Authenticated admin deletes inquiries" on public.inquiries;
create policy "Authenticated admin deletes inquiries"
  on public.inquiries for delete
  using (auth.role() = 'authenticated');

-- Services: Public read, authenticated admin write
drop policy if exists "Public can view services" on public.services;
create policy "Public can view services"
  on public.services for select
  using (true);

drop policy if exists "Authenticated admin manages services" on public.services;
create policy "Authenticated admin manages services"
  on public.services for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- Site Settings: Public read, authenticated admin write
drop policy if exists "Public can view site settings" on public.site_settings;
create policy "Public can view site settings"
  on public.site_settings for select
  using (true);

drop policy if exists "Authenticated admin updates site settings" on public.site_settings;
create policy "Authenticated admin updates site settings"
  on public.site_settings for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- ============================================================================
-- STORAGE BUCKET POLICIES (portfolio-media)
-- ============================================================================
-- Create the bucket named "portfolio-media" (Public) first in Dashboard -> Storage,
-- or uncomment the insert below if your role permits storage.buckets writes:
--
-- insert into storage.buckets (id, name, public)
-- values ('portfolio-media', 'portfolio-media', true)
-- on conflict (id) do nothing;

drop policy if exists "Public read portfolio media" on storage.objects;
create policy "Public read portfolio media"
  on storage.objects for select
  using (bucket_id = 'portfolio-media');

drop policy if exists "Authenticated upload portfolio media" on storage.objects;
create policy "Authenticated upload portfolio media"
  on storage.objects for insert
  with check (bucket_id = 'portfolio-media' and auth.role() = 'authenticated');

drop policy if exists "Authenticated delete portfolio media" on storage.objects;
create policy "Authenticated delete portfolio media"
  on storage.objects for delete
  using (bucket_id = 'portfolio-media' and auth.role() = 'authenticated');

-- ============================================================================
-- INITIAL SEED DATA
-- ============================================================================

insert into public.services (code, name, subtitle, price, duration, deliverables, highlighted)
values
  (
    '01',
    'Basic Session',
    'Ideal for portraits, engagements, or intimate brand shoots.',
    '750,000 MMK',
    '3 Hours Coverage',
    '["1 Lead Photographer", "60 Color-Graded High-Res Photos", "1 Location in Yangon", "Private Online Delivery Gallery (7 Days)"]'::jsonb,
    false
  ),
  (
    '02',
    'Standard Photo & Film',
    'Balanced storytelling for pre-weddings and signature ceremonies.',
    '1,800,000 MMK',
    '6 Hours Coverage',
    '["1 Photographer + 1 Cinematographer", "180 Edited High-Res Photos", "3–4 Minute 4K Highlight Film", "Drone Aerial Shots (Weather Permitting)", "Custom USB & Cloud Archive (14 Days)"]'::jsonb,
    true
  ),
  (
    '03',
    'Full-Day Event',
    'Complete multi-camera coverage for luxury weddings and galas.',
    '3,500,000 MMK',
    'Up to 12 Hours Coverage',
    '["2 Photographers + 2 Cinematographers", "450+ Edited High-Res Photos", "6–8 Minute 4K Feature Film + Teaser Reel", "Licensed Aerial Drone Coverage", "Fine-Art Linen Printed Photo Album", "Express 48-Hour Preview Set (25 Frames)"]'::jsonb,
    false
  )
on conflict do nothing;

insert into public.site_settings (
  id,
  brand_name,
  short_name,
  tagline,
  hero_subheadline,
  location,
  phone,
  email,
  viber_url,
  telegram_url,
  facebook_url,
  instagram_url,
  about_heading,
  about_bio,
  years_experience,
  projects_completed,
  gear_list
)
values (
  1,
  'Htet Aung Photography & Videography',
  'Htet Aung',
  'Timeless visual stories framed in natural light and cinema.',
  'Destination weddings, editorial portraits, brand campaigns, and 4K narrative films crafted across Yangon, Bagan, and beyond.',
  'Yangon, Myanmar',
  '+95 9 450 882 190',
  'booking@htetaungstudio.com',
  'viber://chat?number=%2B959450882190',
  'https://t.me/htetaungstudio',
  'https://facebook.com/htetaungphotography',
  'https://instagram.com/htetaungstudio',
  'Quiet observation, intentional cinema.',
  'Founded by visual director Htet Aung, our studio approaches every wedding, portrait session, and commercial commission like an editorial film. Rather than forcing stiff poses, we shape honest light, architectural composition, and subtle pacing so every photograph and film feels unmistakably yours decades from now.',
  '8+',
  '140+',
  '[
    {"id":"g-1","group":"Cameras","model":"Sony FX6 & A7R V","note":"4K 120fps cinema & 61MP stills"},
    {"id":"g-2","group":"Lenses","model":"Sony GM Primes (24 / 35 / 50 / 85mm)","note":"Fast f/1.4 low-light clarity"},
    {"id":"g-3","group":"Aerial","model":"DJI Mavic 3 Pro Cine","note":"Apple ProRes aerial coverage"},
    {"id":"g-4","group":"Motion & Light","model":"DJI RS4 Pro & Aputure 600d","note":"Stabilized movement & sculpted studio light"}
  ]'::jsonb
)
on conflict (id) do nothing;
