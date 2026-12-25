import type {
  Inquiry,
  MediaItem,
  ServicePackage,
  SiteSettings,
} from '../types/portfolio';

export const ASSET_IMAGES = {
  heroWedding: '/src/assets/images/hero_wedding_cinema_1798178759972.jpg',
  weddingCeremony: '/src/assets/images/portfolio_wedding_ceremony_1798178762019.jpg',
  preWeddingGolden: '/src/assets/images/portfolio_prewedding_golden_1798178762295.jpg',
  portraitStudio: '/src/assets/images/portfolio_portrait_studio_1798178760022.jpg',
  commercialLuxury: '/src/assets/images/portfolio_commercial_luxury_1798178761738.jpg',
  eventGala: '/src/assets/images/portfolio_event_gala_1798178763938.jpg',
};

export const INITIAL_SETTINGS: SiteSettings = {
  brandName: 'Htet Aung Photography & Videography',
  shortName: 'Htet Aung',
  tagline: 'Timeless visual stories framed in natural light and cinema.',
  heroSubheadline:
    'Destination weddings, editorial portraits, brand campaigns, and 4K narrative films crafted across Yangon, Bagan, and beyond.',
  heroImageUrl: ASSET_IMAGES.heroWedding,
  location: 'Yangon, Myanmar',
  phone: '+95 9 450 882 190',
  email: 'booking@htetaungstudio.com',
  viberUrl: 'viber://chat?number=%2B959450882190',
  telegramUrl: 'https://t.me/htetaungstudio',
  facebookUrl: 'https://facebook.com/htetaungphotography',
  instagramUrl: 'https://instagram.com/htetaungstudio',
  aboutHeading: 'Quiet observation, intentional cinema.',
  aboutBio:
    'Founded by visual director Htet Aung, our studio approaches every wedding, portrait session, and commercial commission like an editorial film. Rather than forcing stiff poses, we shape honest light, architectural composition, and subtle pacing so every photograph and film feels unmistakably yours decades from now.',
  aboutPortraitUrl: ASSET_IMAGES.portraitStudio,
  yearsExperience: '8+',
  projectsCompleted: '140+',
  gearList: [
    {
      id: 'g-1',
      group: 'Cameras',
      model: 'Sony FX6 & A7R V',
      note: '4K 120fps cinema & 61MP stills',
    },
    {
      id: 'g-2',
      group: 'Lenses',
      model: 'Sony GM Primes (24 / 35 / 50 / 85mm)',
      note: 'Fast f/1.4 low-light clarity',
    },
    {
      id: 'g-3',
      group: 'Aerial',
      model: 'DJI Mavic 3 Pro Cine',
      note: 'Apple ProRes aerial coverage',
    },
    {
      id: 'g-4',
      group: 'Motion & Light',
      model: 'DJI RS4 Pro & Aputure 600d',
      note: 'Stabilized movement & sculpted studio light',
    },
  ],
};

export const INITIAL_SERVICES: ServicePackage[] = [
  {
    id: 'pkg-basic',
    code: '01',
    name: 'Basic Session',
    subtitle: 'Ideal for portraits, engagements, or intimate brand shoots.',
    price: '$350',
    duration: '3 Hours Coverage',
    deliverables: [
      '1 Lead Photographer',
      '60 Color-Graded High-Res Photos',
      '1 Location in Yangon',
      'Private Online Delivery Gallery (7 Days)',
    ],
  },
  {
    id: 'pkg-standard',
    code: '02',
    name: 'Standard Photo & Film',
    subtitle: 'Balanced storytelling for pre-weddings and signature ceremonies.',
    price: '$850',
    duration: '6 Hours Coverage',
    deliverables: [
      '1 Photographer + 1 Cinematographer',
      '180 Edited High-Res Photos',
      '3–4 Minute 4K Highlight Film',
      'Drone Aerial Shots (Weather Permitting)',
      'Custom USB & Cloud Archive (14 Days)',
    ],
    highlighted: true,
  },
  {
    id: 'pkg-fullday',
    code: '03',
    name: 'Full-Day Event',
    subtitle: 'Complete multi-camera coverage for luxury weddings and galas.',
    price: '$1,600',
    duration: 'Up to 12 Hours Coverage',
    deliverables: [
      '2 Photographers + 2 Cinematographers',
      '450+ Edited High-Res Photos',
      '6–8 Minute 4K Feature Film + Teaser Reel',
      'Licensed Aerial Drone Coverage',
      'Fine-Art Linen Printed Photo Album',
      'Express 48-Hour Preview Set (25 Frames)',
    ],
  },
];

export const INITIAL_MEDIA: MediaItem[] = [
  {
    id: 'm-1',
    title: 'Twilight Over Old Plains',
    type: 'photo',
    category: 'Wedding',
    clientName: 'Min Khant & Claire',
    caption:
      'Golden hour portrait captured overlooking historic temple silhouettes just minutes before dusk settled across the valley.',
    url: ASSET_IMAGES.heroWedding,
    exif: '35mm · f/1.8 · 1/1000s · ISO 200',
    aspectRatio: 'wide',
    featured: true,
    isHeroCover: true,
    createdAt: '2026-11-18T10:00:00Z',
  },
  {
    id: 'm-2',
    title: 'Vows Under Warm Tungsten',
    type: 'photo',
    category: 'Wedding',
    clientName: 'Daniel & Hannah',
    caption:
      'An intimate candlelit exchange surrounded by close family beneath warm suspended bulbs and quiet architectural shadows.',
    url: ASSET_IMAGES.weddingCeremony,
    exif: '35mm · f/1.4 · 1/250s · ISO 1250',
    aspectRatio: 'landscape',
    featured: true,
    createdAt: '2026-11-04T14:30:00Z',
  },
  {
    id: 'm-3',
    title: 'Stone Terrace at Sunset',
    type: 'photo',
    category: 'Pre-Wedding',
    clientName: 'Kyaw Zin & Su Myat',
    caption:
      'Low golden sunlight catching a sheer silk veil along a quiet hillside stone terrace during their afternoon pre-wedding session.',
    url: ASSET_IMAGES.preWeddingGolden,
    exif: '50mm · f/2.0 · 1/800s · ISO 160',
    aspectRatio: 'portrait',
    featured: true,
    createdAt: '2026-10-21T11:15:00Z',
  },
  {
    id: 'm-4',
    title: 'Behind the Glass',
    type: 'photo',
    category: 'Portrait',
    clientName: 'Studio Monograph Series',
    caption:
      'Sculpted single-source Rembrandt window lighting emphasizing lens detail and quiet presence against an obsidian backdrop.',
    url: ASSET_IMAGES.portraitStudio,
    exif: '85mm · f/1.4 · 1/320s · ISO 400',
    aspectRatio: 'portrait',
    featured: true,
    createdAt: '2026-10-08T09:00:00Z',
  },
  {
    id: 'm-5',
    title: 'Nocturne Fragrance & Steel',
    type: 'photo',
    category: 'Commercial',
    clientName: 'Aurelia Objects',
    caption:
      'Campaign still life pairing dark amber glass and brushed steel on wet volcanic slate with directional warm rim lighting.',
    url: ASSET_IMAGES.commercialLuxury,
    exif: '90mm Macro · f/5.6 · 1/200s · ISO 100',
    aspectRatio: 'landscape',
    featured: true,
    createdAt: '2026-09-26T16:40:00Z',
  },
  {
    id: 'm-6',
    title: 'Evening Gala & Live Stage',
    type: 'photo',
    category: 'Event',
    clientName: 'Inya Architectural Forum',
    caption:
      'Ambient tungsten beams cutting through subtle hall haze during the annual dinner toast and acoustic stage showcase.',
    url: ASSET_IMAGES.eventGala,
    exif: '50mm · f/1.6 · 1/320s · ISO 1600',
    aspectRatio: 'wide',
    featured: false,
    createdAt: '2026-09-12T20:10:00Z',
  },
  {
    id: 'm-7',
    title: '2026 Signature Wedding Showreel',
    type: 'video',
    category: 'Video / Showreel',
    clientName: 'Htet Aung Films',
    caption:
      'Selected 4K cinema highlights spanning sunrise temple pre-weddings, candlelit vows, and evening gala celebrations.',
    url: 'demo-showreel-wedding',
    thumbnailUrl: ASSET_IMAGES.heroWedding,
    videoSource: 'upload',
    duration: '02:48',
    aspectRatio: 'wide',
    featured: true,
    createdAt: '2026-12-01T12:00:00Z',
  },
  {
    id: 'm-8',
    title: 'Aurelia Objects Campaign Film',
    type: 'video',
    category: 'Video / Showreel',
    clientName: 'Aurelia Objects',
    caption:
      'Tactile macro motion study exploring dark stone, water droplets, and brushed metal reflections in slow-motion 120fps.',
    url: 'demo-showreel-commercial',
    thumbnailUrl: ASSET_IMAGES.commercialLuxury,
    videoSource: 'upload',
    duration: '01:15',
    aspectRatio: 'landscape',
    featured: false,
    createdAt: '2026-11-10T15:20:00Z',
  },
  {
    id: 'm-9',
    title: 'Inya Gala Aftermovie',
    type: 'video',
    category: 'Video / Showreel',
    clientName: 'Inya Architectural Forum',
    caption:
      'Atmospheric event recap edited to live acoustic audio with sweeping gimbal transitions across the main hall.',
    url: 'demo-showreel-event',
    thumbnailUrl: ASSET_IMAGES.eventGala,
    videoSource: 'upload',
    duration: '01:54',
    aspectRatio: 'landscape',
    featured: false,
    createdAt: '2026-10-15T18:45:00Z',
  },
];

export const INITIAL_INQUIRIES: Inquiry[] = [
  {
    id: 'inq-1',
    clientName: 'May Thu Aung',
    contact: '+95 9 772 310 442',
    eventDate: '2027-02-14',
    packageName: 'Full-Day Event',
    message:
      'We are planning a sunset wedding ceremony and evening reception in Yangon for around 220 guests. Would love to check your availability and cinema options.',
    status: 'New',
    createdAt: '2026-12-22T09:15:00Z',
  },
  {
    id: 'inq-2',
    clientName: 'Ko Zaw Lin',
    contact: 'zawlin.design@example.com',
    eventDate: '2027-01-19',
    packageName: 'Standard Photo & Film',
    message:
      'Looking for an editorial pre-wedding shoot in Bagan over two mornings, including drone aerials and a short highlight film.',
    status: 'Contacted',
    createdAt: '2026-12-18T14:40:00Z',
  },
  {
    id: 'inq-3',
    clientName: 'Nadia Tan',
    contact: '+95 9 421 008 912',
    eventDate: '2027-03-05',
    packageName: 'Basic Session',
    message:
      'Need updated portrait photography and product stills for our upcoming skincare launch studio lookbook.',
    status: 'Booked',
    createdAt: '2026-12-12T11:05:00Z',
  },
];

export const DEMO_ADMIN_EMAIL = 'admin@htetaungstudio.com';
export const DEMO_ADMIN_PASSWORD = 'demo2026';
