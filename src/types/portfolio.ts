export type MediaCategory =
  | 'Wedding'
  | 'Pre-Wedding'
  | 'Portrait'
  | 'Commercial'
  | 'Event'
  | 'Video / Showreel';

export type MediaType = 'photo' | 'video';

export type VideoSourceType = 'youtube' | 'vimeo' | 'upload';

export interface MediaItem {
  id: string;
  title: string;
  type: MediaType;
  category: MediaCategory;
  clientName: string;
  caption: string;
  url: string;
  thumbnailUrl?: string;
  videoSource?: VideoSourceType;
  duration?: string;
  exif?: string;
  aspectRatio?: 'landscape' | 'portrait' | 'square' | 'wide';
  featured: boolean;
  isHeroCover?: boolean;
  createdAt: string;
}

export type InquiryStatus = 'New' | 'Contacted' | 'Booked' | 'Archived';

export interface Inquiry {
  id: string;
  clientName: string;
  contact: string;
  eventDate: string;
  packageName: string;
  message: string;
  status: InquiryStatus;
  createdAt: string;
}

export interface ServicePackage {
  id: string;
  code: string;
  name: string;
  subtitle: string;
  price: string;
  duration: string;
  deliverables: string[];
  highlighted?: boolean;
}

export interface GearItem {
  id: string;
  group: string;
  model: string;
  note: string;
}

export interface SiteSettings {
  brandName: string;
  shortName: string;
  tagline: string;
  heroSubheadline: string;
  heroImageUrl: string;
  location: string;
  phone: string;
  email: string;
  viberUrl: string;
  telegramUrl: string;
  facebookUrl: string;
  instagramUrl: string;
  aboutHeading: string;
  aboutBio: string;
  aboutPortraitUrl: string;
  yearsExperience: string;
  projectsCompleted: string;
  gearList: GearItem[];
}

export type FilterCategory = 'All' | MediaCategory;

export const PORTFOLIO_CATEGORIES: FilterCategory[] = [
  'All',
  'Wedding',
  'Pre-Wedding',
  'Portrait',
  'Commercial',
  'Event',
  'Video / Showreel',
];

export const UPLOAD_CATEGORIES: MediaCategory[] = [
  'Wedding',
  'Pre-Wedding',
  'Portrait',
  'Commercial',
  'Event',
  'Video / Showreel',
];

export const INQUIRY_STATUSES: InquiryStatus[] = [
  'New',
  'Contacted',
  'Booked',
  'Archived',
];
