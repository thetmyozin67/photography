import {
  INITIAL_INQUIRIES,
  INITIAL_MEDIA,
  INITIAL_SERVICES,
  INITIAL_SETTINGS,
} from '../data/seedData';
import type {
  Inquiry,
  InquiryStatus,
  MediaItem,
  ServicePackage,
  SiteSettings,
} from '../types/portfolio';
import { isSupabaseConfigured, STORAGE_BUCKET, supabase } from './supabase';

const STORAGE_KEYS = {
  media: 'htet_aung_portfolio_media_v1',
  inquiries: 'htet_aung_portfolio_inquiries_v1',
  settings: 'htet_aung_portfolio_settings_v1',
  services: 'htet_aung_portfolio_services_v2',
};

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    throw new Error(
      'Local browser storage is full. Please delete an older uploaded item or connect Supabase Storage for unlimited uploads.'
    );
  }
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

// ---------------------------------------------------------------------------
// Auth (Supabase Auth Only)
// ---------------------------------------------------------------------------

export interface AuthSession {
  email: string;
  mode: 'supabase';
}

export async function getCurrentSession(): Promise<AuthSession | null> {
  if (!isSupabaseConfigured || !supabase) {
    return null;
  }
  const { data, error } = await supabase.auth.getSession();
  if (error || !data.session?.user?.email) return null;
  return { email: data.session.user.email, mode: 'supabase' };
}

export async function signInAdmin(
  email: string,
  password: string
): Promise<AuthSession> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(
      'Supabase is not configured yet. Please add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.'
    );
  }

  const cleanEmail = email.trim().toLowerCase();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: cleanEmail,
    password,
  });
  if (error || !data.user?.email) {
    throw new Error(error?.message || 'Invalid Supabase login credentials.');
  }
  return { email: data.user.email, mode: 'supabase' };
}

export async function signOutAdmin(): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    return;
  }
  await supabase.auth.signOut();
}

// ---------------------------------------------------------------------------
// Media Items
// ---------------------------------------------------------------------------

export async function fetchMediaItems(): Promise<MediaItem[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('media_items')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);

    return (data || []).map((row: Record<string, unknown>) => ({
      id: String(row.id),
      title: String(row.title || 'Untitled'),
      type: (row.type as MediaItem['type']) || 'photo',
      category: (row.category as MediaItem['category']) || 'Wedding',
      clientName: String(row.client_name || ''),
      caption: String(row.caption || ''),
      url: String(row.url || ''),
      thumbnailUrl: row.thumbnail_url ? String(row.thumbnail_url) : undefined,
      videoSource: row.video_source
        ? (row.video_source as MediaItem['videoSource'])
        : undefined,
      duration: row.duration ? String(row.duration) : undefined,
      exif: row.exif ? String(row.exif) : undefined,
      aspectRatio: (row.aspect_ratio as MediaItem['aspectRatio']) || 'landscape',
      featured: Boolean(row.featured),
      isHeroCover: Boolean(row.is_hero_cover),
      createdAt: String(row.created_at || new Date().toISOString()),
    }));
  }

  return readLocal<MediaItem[]>(STORAGE_KEYS.media, INITIAL_MEDIA);
}

export async function uploadFileToStorage(
  fileOrBlob: File | Blob,
  filename: string,
  folder: 'photos' | 'videos' | 'thumbnails'
): Promise<string> {
  if (isSupabaseConfigured && supabase) {
    const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, '_');
    const filePath = `${folder}/${Date.now()}_${safeName}`;
    const { error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(filePath, fileOrBlob, { upsert: false });

    if (error) throw new Error(`Storage upload failed: ${error.message}`);

    const { data } = supabase.storage
      .from(STORAGE_BUCKET)
      .getPublicUrl(filePath);
    return data.publicUrl;
  }

  // Demo Mode fallback: return object URL for videos; callers pass compressed dataUrl for photos
  if (folder === 'videos') {
    return URL.createObjectURL(fileOrBlob);
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not process image preview.'));
    reader.readAsDataURL(fileOrBlob);
  });
}

export async function createMediaItem(
  input: Omit<MediaItem, 'id' | 'createdAt'>
): Promise<MediaItem> {
  if (isSupabaseConfigured && supabase) {
    if (input.isHeroCover) {
      await supabase
        .from('media_items')
        .update({ is_hero_cover: false })
        .eq('is_hero_cover', true);
    }
    const payload = {
      title: input.title,
      type: input.type,
      category: input.category,
      client_name: input.clientName,
      caption: input.caption,
      url: input.url,
      thumbnail_url: input.thumbnailUrl || null,
      video_source: input.videoSource || null,
      duration: input.duration || null,
      exif: input.exif || null,
      aspect_ratio: input.aspectRatio || 'landscape',
      featured: input.featured,
      is_hero_cover: Boolean(input.isHeroCover),
    };
    const { data, error } = await supabase
      .from('media_items')
      .insert(payload)
      .select()
      .single();

    if (error) throw new Error(error.message);

    return {
      ...input,
      id: String(data.id),
      createdAt: String(data.created_at),
    };
  }

  const current = readLocal<MediaItem[]>(STORAGE_KEYS.media, INITIAL_MEDIA);
  const newItem: MediaItem = {
    ...input,
    id: makeId('media'),
    createdAt: new Date().toISOString(),
  };

  const next = input.isHeroCover
    ? [newItem, ...current.map((m) => ({ ...m, isHeroCover: false }))]
    : [newItem, ...current];

  writeLocal(STORAGE_KEYS.media, next);
  return newItem;
}

export async function updateMediaItem(
  id: string,
  patch: Partial<MediaItem>
): Promise<MediaItem[]> {
  if (isSupabaseConfigured && supabase) {
    if (patch.isHeroCover) {
      await supabase
        .from('media_items')
        .update({ is_hero_cover: false })
        .eq('is_hero_cover', true);
    }
    const payload: Record<string, unknown> = {};
    if (patch.title !== undefined) payload.title = patch.title;
    if (patch.category !== undefined) payload.category = patch.category;
    if (patch.clientName !== undefined) payload.client_name = patch.clientName;
    if (patch.caption !== undefined) payload.caption = patch.caption;
    if (patch.exif !== undefined) payload.exif = patch.exif;
    if (patch.duration !== undefined) payload.duration = patch.duration;
    if (patch.featured !== undefined) payload.featured = patch.featured;
    if (patch.isHeroCover !== undefined)
      payload.is_hero_cover = patch.isHeroCover;

    const { error } = await supabase
      .from('media_items')
      .update(payload)
      .eq('id', id);

    if (error) throw new Error(error.message);
    return fetchMediaItems();
  }

  const current = readLocal<MediaItem[]>(STORAGE_KEYS.media, INITIAL_MEDIA);
  const next = current.map((item) => {
    if (item.id === id) return { ...item, ...patch };
    if (patch.isHeroCover) return { ...item, isHeroCover: false };
    return item;
  });
  writeLocal(STORAGE_KEYS.media, next);
  return next;
}

export async function deleteMediaItem(id: string): Promise<MediaItem[]> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('media_items').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return fetchMediaItems();
  }

  const current = readLocal<MediaItem[]>(STORAGE_KEYS.media, INITIAL_MEDIA);
  const next = current.filter((item) => item.id !== id);
  writeLocal(STORAGE_KEYS.media, next);
  return next;
}

// ---------------------------------------------------------------------------
// Inquiries
// ---------------------------------------------------------------------------

export async function fetchInquiries(): Promise<Inquiry[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('inquiries')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return (data || []).map((row: Record<string, unknown>) => ({
      id: String(row.id),
      clientName: String(row.client_name || ''),
      contact: String(row.contact || ''),
      eventDate: String(row.event_date || ''),
      packageName: String(row.package_name || ''),
      message: String(row.message || ''),
      status: (row.status as InquiryStatus) || 'New',
      createdAt: String(row.created_at || new Date().toISOString()),
    }));
  }

  return readLocal<Inquiry[]>(STORAGE_KEYS.inquiries, INITIAL_INQUIRIES);
}

export async function submitInquiry(
  input: Omit<Inquiry, 'id' | 'status' | 'createdAt'>
): Promise<Inquiry> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('inquiries')
      .insert({
        client_name: input.clientName,
        contact: input.contact,
        event_date: input.eventDate || null,
        package_name: input.packageName,
        message: input.message,
        status: 'New',
      })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return {
      ...input,
      id: String(data.id),
      status: 'New',
      createdAt: String(data.created_at),
    };
  }

  const current = readLocal<Inquiry[]>(STORAGE_KEYS.inquiries, INITIAL_INQUIRIES);
  const created: Inquiry = {
    ...input,
    id: makeId('inq'),
    status: 'New',
    createdAt: new Date().toISOString(),
  };
  writeLocal(STORAGE_KEYS.inquiries, [created, ...current]);
  return created;
}

export async function updateInquiryStatus(
  id: string,
  status: InquiryStatus
): Promise<Inquiry[]> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase
      .from('inquiries')
      .update({ status })
      .eq('id', id);
    if (error) throw new Error(error.message);
    return fetchInquiries();
  }

  const current = readLocal<Inquiry[]>(STORAGE_KEYS.inquiries, INITIAL_INQUIRIES);
  const next = current.map((inq) => (inq.id === id ? { ...inq, status } : inq));
  writeLocal(STORAGE_KEYS.inquiries, next);
  return next;
}

export async function deleteInquiry(id: string): Promise<Inquiry[]> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('inquiries').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return fetchInquiries();
  }

  const current = readLocal<Inquiry[]>(STORAGE_KEYS.inquiries, INITIAL_INQUIRIES);
  const next = current.filter((inq) => inq.id !== id);
  writeLocal(STORAGE_KEYS.inquiries, next);
  return next;
}

// ---------------------------------------------------------------------------
// Services / Packages
// ---------------------------------------------------------------------------

const LEGACY_USD_TO_MMK: Record<string, string> = {
  '$350': '750,000 MMK',
  '$850': '1,800,000 MMK',
  '$1,600': '3,500,000 MMK',
};

function normalizePackagePrice(raw: unknown): string {
  const value = String(raw || '').trim();
  return LEGACY_USD_TO_MMK[value] || value;
}

export async function fetchServices(): Promise<ServicePackage[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('services')
      .select('*')
      .order('code', { ascending: true });

    if (error || !data || data.length === 0) return INITIAL_SERVICES;
    return data.map((row: Record<string, unknown>) => ({
      id: String(row.id),
      code: String(row.code || '01'),
      name: String(row.name || ''),
      subtitle: String(row.subtitle || ''),
      price: normalizePackagePrice(row.price),
      duration: String(row.duration || ''),
      deliverables: Array.isArray(row.deliverables)
        ? (row.deliverables as string[])
        : [],
      highlighted: Boolean(row.highlighted),
    }));
  }

  // Also remove old v1 USD cache if present and normalize any cached values
  try {
    window.localStorage.removeItem('htet_aung_portfolio_services_v1');
  } catch {
    // ignore
  }

  const cached = readLocal<ServicePackage[]>(
    STORAGE_KEYS.services,
    INITIAL_SERVICES
  );
  return cached.map((pkg) => ({
    ...pkg,
    price: normalizePackagePrice(pkg.price),
  }));
}

// ---------------------------------------------------------------------------
// Site Settings
// ---------------------------------------------------------------------------

export async function fetchSiteSettings(): Promise<SiteSettings> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('site_settings')
      .select('*')
      .eq('id', 1)
      .maybeSingle();

    if (error || !data) return INITIAL_SETTINGS;

    return {
      brandName: String(data.brand_name || INITIAL_SETTINGS.brandName),
      shortName: String(data.short_name || INITIAL_SETTINGS.shortName),
      tagline: String(data.tagline || INITIAL_SETTINGS.tagline),
      heroSubheadline: String(
        data.hero_subheadline || INITIAL_SETTINGS.heroSubheadline
      ),
      heroImageUrl: String(data.hero_image_url || INITIAL_SETTINGS.heroImageUrl),
      location: String(data.location || INITIAL_SETTINGS.location),
      phone: String(data.phone || INITIAL_SETTINGS.phone),
      email: String(data.email || INITIAL_SETTINGS.email),
      viberUrl: String(data.viber_url || INITIAL_SETTINGS.viberUrl),
      telegramUrl: String(data.telegram_url || INITIAL_SETTINGS.telegramUrl),
      facebookUrl: String(data.facebook_url || INITIAL_SETTINGS.facebookUrl),
      instagramUrl: String(data.instagram_url || INITIAL_SETTINGS.instagramUrl),
      aboutHeading: String(data.about_heading || INITIAL_SETTINGS.aboutHeading),
      aboutBio: String(data.about_bio || INITIAL_SETTINGS.aboutBio),
      aboutPortraitUrl: String(
        data.about_portrait_url || INITIAL_SETTINGS.aboutPortraitUrl
      ),
      yearsExperience: String(
        data.years_experience || INITIAL_SETTINGS.yearsExperience
      ),
      projectsCompleted: String(
        data.projects_completed || INITIAL_SETTINGS.projectsCompleted
      ),
      gearList: Array.isArray(data.gear_list)
        ? data.gear_list
        : INITIAL_SETTINGS.gearList,
    };
  }

  return readLocal<SiteSettings>(STORAGE_KEYS.settings, INITIAL_SETTINGS);
}

export async function saveSiteSettings(
  settings: SiteSettings
): Promise<SiteSettings> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('site_settings').upsert({
      id: 1,
      brand_name: settings.brandName,
      short_name: settings.shortName,
      tagline: settings.tagline,
      hero_subheadline: settings.heroSubheadline,
      hero_image_url: settings.heroImageUrl,
      location: settings.location,
      phone: settings.phone,
      email: settings.email,
      viber_url: settings.viberUrl,
      telegram_url: settings.telegramUrl,
      facebook_url: settings.facebookUrl,
      instagram_url: settings.instagramUrl,
      about_heading: settings.aboutHeading,
      about_bio: settings.aboutBio,
      about_portrait_url: settings.aboutPortraitUrl,
      years_experience: settings.yearsExperience,
      projects_completed: settings.projectsCompleted,
      gear_list: settings.gearList,
      updated_at: new Date().toISOString(),
    });
    if (error) throw new Error(error.message);
    return settings;
  }

  writeLocal(STORAGE_KEYS.settings, settings);
  return settings;
}

export function resetDemoData(): {
  media: MediaItem[];
  inquiries: Inquiry[];
  settings: SiteSettings;
} {
  writeLocal(STORAGE_KEYS.media, INITIAL_MEDIA);
  writeLocal(STORAGE_KEYS.inquiries, INITIAL_INQUIRIES);
  writeLocal(STORAGE_KEYS.settings, INITIAL_SETTINGS);
  writeLocal(STORAGE_KEYS.services, INITIAL_SERVICES);
  return {
    media: INITIAL_MEDIA,
    inquiries: INITIAL_INQUIRIES,
    settings: INITIAL_SETTINGS,
  };
}
