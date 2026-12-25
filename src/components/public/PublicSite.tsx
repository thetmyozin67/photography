import { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Mail,
  Menu,
  MessageCircle,
  Phone,
  Play,
  Send,
  Share2,
  X,
} from 'lucide-react';
import {
  PORTFOLIO_CATEGORIES,
  type FilterCategory,
  type Inquiry,
  type MediaItem,
  type ServicePackage,
  type SiteSettings,
} from '../../types/portfolio';
import { submitInquiry } from '../../lib/repository';
import { SafeImage } from '../common/SafeImage';
import { LightboxModal } from './LightboxModal';
import { VideoModal } from './VideoModal';

interface PublicSiteProps {
  mediaItems: MediaItem[];
  services: ServicePackage[];
  settings: SiteSettings;
  onInquiryCreated: (inquiry: Inquiry) => void;
  onNavigateAdmin: () => void;
}

export function PublicSite({
  mediaItems,
  services,
  settings,
  onInquiryCreated,
  onNavigateAdmin,
}: PublicSiteProps) {
  const [activeFilter, setActiveFilter] = useState<FilterCategory>('All');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [activeVideo, setActiveVideo] = useState<MediaItem | null>(null);

  // Booking Form State
  const [clientName, setClientName] = useState('');
  const [contact, setContact] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [packageName, setPackageName] = useState(
    services[1]?.name || services[0]?.name || 'Standard Photo & Film'
  );
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  const heroCoverUrl = useMemo(() => {
    const flagged = mediaItems.find((m) => m.type === 'photo' && m.isHeroCover);
    return flagged?.url || settings.heroImageUrl;
  }, [mediaItems, settings.heroImageUrl]);

  const photos = useMemo(
    () => mediaItems.filter((item) => item.type === 'photo'),
    [mediaItems]
  );

  const videos = useMemo(
    () => mediaItems.filter((item) => item.type === 'video'),
    [mediaItems]
  );

  const filteredItems = useMemo(() => {
    if (activeFilter === 'All') return mediaItems;
    if (activeFilter === 'Video / Showreel') return videos;
    return mediaItems.filter((item) => item.category === activeFilter);
  }, [activeFilter, mediaItems, videos]);

  const filteredPhotos = useMemo(
    () => filteredItems.filter((item) => item.type === 'photo'),
    [filteredItems]
  );

  const filteredVideos = useMemo(
    () => filteredItems.filter((item) => item.type === 'video'),
    [filteredItems]
  );

  const openPhotoLightbox = (photoId: string) => {
    const idx = filteredPhotos.findIndex((p) => p.id === photoId);
    if (idx >= 0) setLightboxIndex(idx);
  };

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSelectPackage = (pkgName: string) => {
    setPackageName(pkgName);
    setSubmittedSuccess(false);
    scrollToSection('contact');
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!clientName.trim() || !contact.trim()) {
      setSubmitError('Please enter your name and phone number or email.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await submitInquiry({
        clientName: clientName.trim(),
        contact: contact.trim(),
        eventDate,
        packageName,
        message: message.trim(),
      });
      onInquiryCreated(created);
      setSubmittedSuccess(true);
      setClientName('');
      setContact('');
      setEventDate('');
      setMessage('');
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Could not send your inquiry. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const cleanPhoneHref = `tel:${settings.phone.replace(/[^\d+]/g, '')}`;

  return (
    <div className="min-h-screen bg-[#070707] text-[#F4F2EE] flex flex-col">
      {/* Top Bar Contract: 3 clean zones separated by gap-8 */}
      <header className="sticky top-0 z-40 h-16 bg-[#070707]/88 backdrop-blur-md border-b border-[#1E1E21]">
        <div className="max-w-7xl mx-auto h-full px-5 sm:px-8 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-display text-2xl font-semibold tracking-tight text-[#F4F2EE] whitespace-nowrap shrink-0"
          >
            {settings.shortName}
          </a>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm text-[#A19E98]"
          >
            <button
              type="button"
              onClick={() => scrollToSection('work')}
              className="hover:text-[#F4F2EE] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Work
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('videos')}
              className="hover:text-[#F4F2EE] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Showreel
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('packages')}
              className="hover:text-[#F4F2EE] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Packages
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('about')}
              className="hover:text-[#F4F2EE] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              About
            </button>
            <button
              type="button"
              onClick={onNavigateAdmin}
              className="hover:text-[#D4AF6A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Admin
            </button>
          </nav>

          {/* Zone 3: 1 primary CTA (+ mobile menu trigger on narrow viewports) */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => scrollToSection('contact')}
              className="px-4 py-2 text-xs font-semibold tracking-wide bg-[#D4AF6A] text-[#0A0908] hover:bg-[#E2C284] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Book a Shoot
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 text-[#F4F2EE] hover:text-[#D4AF6A] transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#0C0C0E] border-b border-[#242427] px-5 py-5 space-y-1">
            {[
              { label: 'Work', id: 'work' },
              { label: 'Showreel', id: 'videos' },
              { label: 'Packages', id: 'packages' },
              { label: 'About', id: 'about' },
              { label: 'Contact', id: 'contact' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className="block w-full text-left py-2.5 text-base text-[#F4F2EE] hover:text-[#D4AF6A] border-b border-[#1A1A1D] cursor-pointer"
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigateAdmin();
              }}
              className="block w-full text-left pt-3 pb-1 text-sm text-[#D4AF6A] cursor-pointer"
            >
              Admin Studio Login
            </button>
          </div>
        )}
      </header>

      <main id="top" className="flex-1">
        {/* Full-Screen Hero Section */}
        <section className="relative min-h-[calc(100svh-4rem)] flex items-end overflow-hidden bg-[#070707]">
          <div className="absolute inset-0">
            <SafeImage
              src={heroCoverUrl}
              alt={`${settings.brandName} featured cover photograph`}
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#070707] via-[#070707]/55 to-[#070707]/25" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#070707]/85 via-[#070707]/30 to-transparent" />
          </div>

          <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8 pt-24 pb-16 sm:pb-24">
            <div className="max-w-3xl">
              <p className="text-xs sm:text-sm tracking-wide text-[#D4AF6A] mb-4">
                {settings.location} · Photography &amp; Cinema
              </p>
              <h1 className="font-display text-[clamp(2.5rem,6vw,5.25rem)] font-medium leading-[1.03] tracking-tight text-[#F4F2EE]">
                {settings.brandName}
              </h1>
              <p className="mt-5 text-base sm:text-lg text-[#D8D4CD] leading-relaxed max-w-2xl">
                {settings.tagline}
              </p>
              <p className="mt-2 text-sm text-[#A19E98] leading-relaxed max-w-xl">
                {settings.heroSubheadline}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => scrollToSection('work')}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold bg-[#D4AF6A] text-[#0A0908] hover:bg-[#E2C284] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  View Work
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('contact')}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium border border-[#F4F2EE]/35 text-[#F4F2EE] bg-[#070707]/40 hover:border-[#D4AF6A] hover:text-[#D4AF6A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Book a Shoot
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Full-Width Key Figures Row */}
        <section className="border-y border-[#1E1E21] bg-[#0A0A0C]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8 grid grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <div className="font-display text-3xl sm:text-4xl text-[#F4F2EE] tabular-nums">
                {settings.projectsCompleted}
              </div>
              <div className="mt-1 text-xs text-[#A19E98]">
                Weddings &amp; commissions filmed
              </div>
            </div>
            <div>
              <div className="font-display text-3xl sm:text-4xl text-[#F4F2EE] tabular-nums">
                {settings.yearsExperience}
              </div>
              <div className="mt-1 text-xs text-[#A19E98]">
                Years behind cinema glass
              </div>
            </div>
            <div>
              <div className="font-display text-3xl sm:text-4xl text-[#F4F2EE] tabular-nums">
                4K RAW
              </div>
              <div className="mt-1 text-xs text-[#A19E98]">
                Stills, aerial drone &amp; color grade
              </div>
            </div>
            <div>
              <div className="font-display text-3xl sm:text-4xl text-[#F4F2EE] tabular-nums">
                {photos.length + videos.length}
              </div>
              <div className="mt-1 text-xs text-[#A19E98]">
                Published works in archive
              </div>
            </div>
          </div>
        </section>

        {/* Filterable Portfolio Gallery */}
        <section id="work" className="max-w-7xl mx-auto px-5 sm:px-8 py-20 sm:py-24">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#1E1E21]">
            <div>
              <p className="text-xs text-[#D4AF6A] tracking-wide mb-2">
                Selected Archive
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-medium text-[#F4F2EE]">
                Portfolio Gallery
              </h2>
            </div>

            {/* Interactive Category Filter Controls */}
            <div
              role="tablist"
              aria-label="Filter portfolio by category"
              className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1"
            >
              {PORTFOLIO_CATEGORIES.map((category) => {
                const isActive = activeFilter === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveFilter(category)}
                    className={`px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                      isActive
                        ? 'text-[#F4F2EE] border-[#D4AF6A]'
                        : 'text-[#A19E98] border-transparent hover:text-[#F4F2EE]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          {filteredItems.length === 0 ? (
            <div className="py-20 text-center border border-[#1E1E21] mt-10 bg-[#0C0C0E]">
              <p className="text-[#F4F2EE] font-display text-2xl">
                No works in {activeFilter} yet
              </p>
              <p className="mt-2 text-sm text-[#A19E98]">
                Upload photos or publish videos in the Admin Studio to populate
                this category.
              </p>
            </div>
          ) : (
            <>
              {/* Masonry Editorial Grid for Photos */}
              {filteredPhotos.length > 0 && (
                <div className="mt-10 columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
                  {filteredPhotos.map((item) => (
                    <article
                      key={item.id}
                      className="break-inside-avoid group cursor-pointer"
                      onClick={() => openPhotoLightbox(item.id)}
                    >
                      <div className="relative overflow-hidden bg-[#101012]">
                        <SafeImage
                          src={item.url}
                          alt={item.title}
                          fallbackTitle={item.title}
                          className={`w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] ${
                            item.aspectRatio === 'portrait'
                              ? 'aspect-[3/4]'
                              : item.aspectRatio === 'wide'
                                ? 'aspect-[16/10]'
                                : item.aspectRatio === 'square'
                                  ? 'aspect-square'
                                  : 'aspect-[4/3]'
                          }`}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-5">
                          <span className="text-xs text-[#F4F2EE] tracking-wide">
                            View Fullscreen
                          </span>
                        </div>
                      </div>
                      <div className="pt-3 flex items-baseline justify-between gap-4">
                        <h3 className="font-display text-xl text-[#F4F2EE] group-hover:text-[#D4AF6A] transition-colors truncate">
                          {item.title}
                        </h3>
                        <span className="text-xs text-[#A19E98] whitespace-nowrap shrink-0">
                          {item.category}
                        </span>
                      </div>
                      <div className="mt-0.5 text-xs text-[#8E8A82] truncate">
                        {item.clientName}
                        {item.exif ? ` · ${item.exif}` : ''}
                      </div>
                    </article>
                  ))}
                </div>
              )}

              {/* Video Results when viewing Video filter */}
              {activeFilter === 'Video / Showreel' &&
                filteredVideos.length > 0 && (
                  <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredVideos.map((vid) => (
                      <article
                        key={vid.id}
                        className="group cursor-pointer"
                        onClick={() => setActiveVideo(vid)}
                      >
                        <div className="relative aspect-video overflow-hidden bg-[#101012]">
                          <SafeImage
                            src={vid.thumbnailUrl || settings.heroImageUrl}
                            alt={vid.title}
                            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                          />
                          <div className="absolute inset-0 bg-black/35 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                            <span className="flex items-center justify-center w-14 h-14 rounded-full bg-[#070707]/80 border border-[#D4AF6A] text-[#F4F2EE] transition-transform duration-200 group-hover:scale-105">
                              <Play className="w-5 h-5 ml-0.5" />
                            </span>
                          </div>
                        </div>
                        <div className="pt-3 flex items-baseline justify-between gap-3">
                          <h3 className="font-display text-xl text-[#F4F2EE] group-hover:text-[#D4AF6A] transition-colors truncate">
                            {vid.title}
                          </h3>
                          {vid.duration && (
                            <span className="font-mono text-xs text-[#A19E98] tabular-nums shrink-0">
                              {vid.duration}
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-[#8E8A82] truncate">
                          {vid.clientName || 'Showreel Film'}
                        </p>
                      </article>
                    ))}
                  </div>
                )}
            </>
          )}
        </section>

        {/* Subtle Editorial Marquee Divider */}
        <div
          aria-hidden="true"
          className="overflow-hidden border-y border-[#1E1E21] py-4 bg-[#0A0A0C]"
        >
          <div className="animate-editorial-marquee text-xs tracking-[0.22em] text-[#8E8A82] uppercase">
            {Array.from({ length: 8 }).map((_, idx) => (
              <span key={idx} className="mx-8 whitespace-nowrap">
                Weddings · Pre-Wedding · Editorial Portraits · Commercial Campaigns · 4K Cinema
              </span>
            ))}
          </div>
        </div>

        {/* Dedicated Video / Showreel Section */}
        <section
          id="videos"
          className="max-w-7xl mx-auto px-5 sm:px-8 py-20 sm:py-24"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#1E1E21]">
            <div>
              <p className="text-xs text-[#D4AF6A] tracking-wide mb-2">
                Motion &amp; Films
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-medium text-[#F4F2EE]">
                Featured Showreels
              </h2>
            </div>
            <p className="text-sm text-[#A19E98] max-w-sm">
              Watch highlight films in 4K via YouTube, Vimeo, or direct studio
              releases.
            </p>
          </div>

          {videos.length === 0 ? (
            <div className="mt-10 py-16 text-center border border-[#1E1E21] bg-[#0C0C0E]">
              <p className="text-sm text-[#A19E98]">
                No films published yet. Add a YouTube, Vimeo, or MP4 reel from
                the Admin panel.
              </p>
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {videos.map((vid, index) => {
                const isLead = index === 0;
                return (
                  <article
                    key={vid.id}
                    onClick={() => setActiveVideo(vid)}
                    className={`group cursor-pointer flex flex-col ${
                      isLead ? 'lg:col-span-7' : 'lg:col-span-5'
                    } ${!isLead && index > 1 ? 'lg:col-span-6' : ''}`}
                  >
                    <div
                      className={`relative overflow-hidden bg-[#101012] ${
                        isLead ? 'aspect-video lg:h-full lg:min-h-[340px]' : 'aspect-video'
                      }`}
                    >
                      <SafeImage
                        src={vid.thumbnailUrl || settings.heroImageUrl}
                        alt={vid.title}
                        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent flex flex-col justify-between p-5 sm:p-6">
                        <div className="flex justify-end">
                          {vid.duration && (
                            <span className="font-mono text-xs text-[#F4F2EE] bg-[#070707]/65 px-2 py-1 tabular-nums">
                              {vid.duration}
                            </span>
                          )}
                        </div>
                        <div className="flex items-end justify-between gap-4">
                          <div className="min-w-0">
                            <p className="text-xs text-[#D4AF6A] mb-1">
                              {vid.clientName || vid.category}
                            </p>
                            <h3 className="font-display text-2xl sm:text-3xl text-[#F4F2EE] leading-tight">
                              {vid.title}
                            </h3>
                          </div>
                          <span className="flex items-center justify-center w-12 h-12 rounded-full bg-[#D4AF6A] text-[#0A0908] shrink-0 transition-transform duration-200 group-hover:scale-105">
                            <Play className="w-5 h-5 ml-0.5 fill-current" />
                          </span>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Services & Packages */}
        <section
          id="packages"
          className="bg-[#0B0B0D] border-y border-[#1E1E21] py-20 sm:py-24"
        >
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="max-w-2xl pb-10">
              <p className="text-xs text-[#D4AF6A] tracking-wide mb-2">
                Investment
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-medium text-[#F4F2EE]">
                Photography &amp; Film Packages
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#A19E98] leading-relaxed">
                Transparent starting collections designed for intimate portrait
                sessions, destination pre-weddings, and full-day celebrations.
                Custom multi-day quotes available on request.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              {services.map((pkg) => (
                <article
                  key={pkg.id}
                  className={`flex flex-col justify-between p-7 sm:p-8 border transition-colors ${
                    pkg.highlighted
                      ? 'bg-[#12110E] border-[#D4AF6A]/60'
                      : 'bg-[#0E0E10] border-[#222226] hover:border-[#3A3A40]'
                  }`}
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-4 text-xs text-[#A19E98]">
                      <span className="font-mono text-[#D4AF6A]">
                        {pkg.code}. {pkg.duration}
                      </span>
                      {pkg.highlighted && (
                        <span className="text-[#D4AF6A]">Most Booked</span>
                      )}
                    </div>
                    <h3 className="mt-4 font-display text-3xl text-[#F4F2EE]">
                      {pkg.name}
                    </h3>
                    <p className="mt-2 text-sm text-[#A19E98] leading-relaxed">
                      {pkg.subtitle}
                    </p>

                    <div className="mt-6 pb-6 border-b border-[#222226]">
                      <span className="text-xs text-[#8E8A82]">Starting at</span>
                      <div className="mt-1 font-display text-4xl text-[#F4F2EE] tabular-nums">
                        {pkg.price}
                      </div>
                    </div>

                    <ul className="mt-6 space-y-3 text-sm text-[#D8D4CD]">
                      {pkg.deliverables.map((line) => (
                        <li key={line} className="flex items-start gap-2.5">
                          <Check className="w-4 h-4 text-[#D4AF6A] shrink-0 mt-0.5" />
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSelectPackage(pkg.name)}
                    className={`mt-8 w-full py-3 px-4 text-xs font-semibold tracking-wide transition-colors cursor-pointer ${
                      pkg.highlighted
                        ? 'bg-[#D4AF6A] text-[#0A0908] hover:bg-[#E2C284]'
                        : 'border border-[#343438] text-[#F4F2EE] hover:border-[#D4AF6A] hover:text-[#D4AF6A]'
                    }`}
                  >
                    Inquire for {pkg.name}
                  </button>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* About & Gear Highlights */}
        <section
          id="about"
          className="max-w-7xl mx-auto px-5 sm:px-8 py-20 sm:py-24"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
            <div className="lg:col-span-5">
              <div className="h-full overflow-hidden bg-[#101012]">
                <SafeImage
                  src={settings.aboutPortraitUrl}
                  alt={settings.shortName}
                  className="w-full h-full min-h-[380px] max-h-[620px] object-cover object-top"
                />
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col justify-center">
              <p className="text-xs text-[#D4AF6A] tracking-wide mb-3">
                About the Studio
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-medium text-[#F4F2EE] leading-[1.1]">
                {settings.aboutHeading}
              </h2>
              <p className="mt-5 text-base text-[#A19E98] leading-[1.75] max-w-2xl">
                {settings.aboutBio}
              </p>

              {/* Gear Highlights */}
              <div className="mt-10 pt-8 border-t border-[#1E1E21]">
                <h3 className="text-xs tracking-wide text-[#D4AF6A] mb-5">
                  Camera, Lens &amp; Aerial Kit
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
                  {settings.gearList.map((gear) => (
                    <div key={gear.id} className="border-b border-[#1A1A1D] pb-4">
                      <div className="text-xs text-[#8E8A82]">{gear.group}</div>
                      <div className="mt-1 text-base font-medium text-[#F4F2EE]">
                        {gear.model}
                      </div>
                      <div className="mt-0.5 text-xs text-[#A19E98]">
                        {gear.note}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Booking & Contact Section */}
        <section
          id="contact"
          className="bg-[#0B0B0D] border-t border-[#1E1E21] py-20 sm:py-24"
        >
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
              {/* Left Direct Contact */}
              <div className="lg:col-span-5 flex flex-col justify-between">
                <div>
                  <p className="text-xs text-[#D4AF6A] tracking-wide mb-3">
                    Availability &amp; Booking
                  </p>
                  <h2 className="font-display text-3xl sm:text-5xl font-medium text-[#F4F2EE] leading-[1.1]">
                    Reserve your date.
                  </h2>
                  <p className="mt-4 text-sm sm:text-base text-[#A19E98] leading-relaxed">
                    Share your event date, location, and preferred package. We
                    respond within 24 hours with availability and a tailored
                    proposal.
                  </p>

                  <div className="mt-8 space-y-3 text-sm">
                    <div className="flex items-center justify-between py-2.5 border-b border-[#1E1E21]">
                      <span className="text-[#8E8A82]">Direct Phone</span>
                      <a
                        href={cleanPhoneHref}
                        className="text-[#F4F2EE] hover:text-[#D4AF6A] font-mono tabular-nums transition-colors"
                      >
                        {settings.phone}
                      </a>
                    </div>
                    <div className="flex items-center justify-between py-2.5 border-b border-[#1E1E21]">
                      <span className="text-[#8E8A82]">Studio Email</span>
                      <a
                        href={`mailto:${settings.email}`}
                        className="text-[#F4F2EE] hover:text-[#D4AF6A] transition-colors truncate ml-4"
                      >
                        {settings.email}
                      </a>
                    </div>
                    <div className="flex items-center justify-between py-2.5 border-b border-[#1E1E21]">
                      <span className="text-[#8E8A82]">Base Studio</span>
                      <span className="text-[#F4F2EE]">{settings.location}</span>
                    </div>
                  </div>
                </div>

                {/* Direct Messaging Buttons: Call / Viber / Telegram / Facebook */}
                <div className="mt-8">
                  <p className="text-xs text-[#8E8A82] mb-3">
                    Message directly
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    <a
                      href={cleanPhoneHref}
                      className="inline-flex items-center justify-center gap-2 py-3 px-4 border border-[#28282C] bg-[#101012] text-xs font-medium text-[#F4F2EE] hover:border-[#D4AF6A] hover:text-[#D4AF6A] transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      Call Studio
                    </a>
                    <a
                      href={settings.viberUrl}
                      className="inline-flex items-center justify-center gap-2 py-3 px-4 border border-[#28282C] bg-[#101012] text-xs font-medium text-[#F4F2EE] hover:border-[#D4AF6A] hover:text-[#D4AF6A] transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      Viber
                    </a>
                    <a
                      href={settings.telegramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 py-3 px-4 border border-[#28282C] bg-[#101012] text-xs font-medium text-[#F4F2EE] hover:border-[#D4AF6A] hover:text-[#D4AF6A] transition-colors"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Telegram
                    </a>
                    <a
                      href={settings.facebookUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 py-3 px-4 border border-[#28282C] bg-[#101012] text-xs font-medium text-[#F4F2EE] hover:border-[#D4AF6A] hover:text-[#D4AF6A] transition-colors"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      Facebook
                    </a>
                  </div>
                </div>
              </div>

              {/* Right Booking Form */}
              <div className="lg:col-span-7 bg-[#101012] border border-[#222226] p-6 sm:p-10">
                {submittedSuccess ? (
                  <div className="py-10 text-center">
                    <div className="mx-auto w-12 h-12 rounded-full border border-[#D4AF6A] flex items-center justify-center text-[#D4AF6A] mb-5">
                      <Check className="w-6 h-6" />
                    </div>
                    <h3 className="font-display text-3xl text-[#F4F2EE]">
                      Inquiry received
                    </h3>
                    <p className="mt-3 text-sm text-[#A19E98] max-w-md mx-auto leading-relaxed">
                      Thank you for reaching out to {settings.brandName}. Your
                      booking request has been saved and can also be viewed in
                      the Admin Inquiries dashboard.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmittedSuccess(false)}
                      className="mt-8 px-6 py-2.5 text-xs font-semibold border border-[#343438] text-[#F4F2EE] hover:border-[#D4AF6A] hover:text-[#D4AF6A] transition-colors cursor-pointer"
                    >
                      Send Another Inquiry
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleBookingSubmit} className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label
                          htmlFor="inq-name"
                          className="block text-xs text-[#A19E98] mb-2"
                        >
                          Full Name *
                        </label>
                        <input
                          id="inq-name"
                          type="text"
                          required
                          value={clientName}
                          onChange={(e) => setClientName(e.target.value)}
                          placeholder="e.g. Su Myat Noe"
                          className="w-full px-4 py-3 text-sm bg-[#09090B] border border-[#26262A] text-[#F4F2EE] placeholder:text-[#5F5D59] focus:outline-none focus:border-[#D4AF6A]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="inq-contact"
                          className="block text-xs text-[#A19E98] mb-2"
                        >
                          Phone or Email *
                        </label>
                        <input
                          id="inq-contact"
                          type="text"
                          required
                          value={contact}
                          onChange={(e) => setContact(e.target.value)}
                          placeholder="+95 9 ... or email@domain.com"
                          className="w-full px-4 py-3 text-sm bg-[#09090B] border border-[#26262A] text-[#F4F2EE] placeholder:text-[#5F5D59] focus:outline-none focus:border-[#D4AF6A]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label
                          htmlFor="inq-date"
                          className="block text-xs text-[#A19E98] mb-2"
                        >
                          Event Date
                        </label>
                        <input
                          id="inq-date"
                          type="date"
                          value={eventDate}
                          onChange={(e) => setEventDate(e.target.value)}
                          className="w-full px-4 py-3 text-sm bg-[#09090B] border border-[#26262A] text-[#F4F2EE] focus:outline-none focus:border-[#D4AF6A]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="inq-package"
                          className="block text-xs text-[#A19E98] mb-2"
                        >
                          Preferred Package
                        </label>
                        <select
                          id="inq-package"
                          value={packageName}
                          onChange={(e) => setPackageName(e.target.value)}
                          className="w-full px-4 py-3 text-sm bg-[#09090B] border border-[#26262A] text-[#F4F2EE] focus:outline-none focus:border-[#D4AF6A]"
                        >
                          {services.map((pkg) => (
                            <option key={pkg.id} value={pkg.name}>
                              {pkg.name} ({pkg.price})
                            </option>
                          ))}
                          <option value="Custom Project">Custom Project</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="inq-message"
                        className="block text-xs text-[#A19E98] mb-2"
                      >
                        Tell us about your event
                      </label>
                      <textarea
                        id="inq-message"
                        rows={4}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Venue, guest count, photography or video goals, preferred style..."
                        className="w-full px-4 py-3 text-sm bg-[#09090B] border border-[#26262A] text-[#F4F2EE] placeholder:text-[#5F5D59] focus:outline-none focus:border-[#D4AF6A] resize-y"
                      />
                    </div>

                    {submitError && (
                      <p className="text-xs text-rose-400" role="alert">
                        {submitError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 text-sm font-semibold bg-[#D4AF6A] text-[#0A0908] hover:bg-[#E2C284] disabled:opacity-60 transition-colors cursor-pointer"
                    >
                      {submitting ? 'Sending Inquiry...' : 'Send Booking Inquiry'}
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[#1E1E21] bg-[#070707] py-10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#8E8A82]">
          <div>
            <span className="text-[#F4F2EE] font-display text-lg mr-3">
              {settings.shortName}
            </span>
            <span>
              © {new Date().getFullYear()} {settings.brandName}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <a
              href={`mailto:${settings.email}`}
              className="inline-flex items-center gap-1.5 hover:text-[#F4F2EE] transition-colors"
            >
              <Mail className="w-3.5 h-3.5" />
              Email
            </a>
            <a
              href={settings.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-[#F4F2EE] transition-colors"
            >
              Instagram
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={onNavigateAdmin}
              className="hover:text-[#D4AF6A] transition-colors cursor-pointer"
            >
              Admin Studio
            </button>
          </div>
        </div>
      </footer>

      {/* Lightbox Viewer */}
      <LightboxModal
        items={filteredPhotos}
        currentIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onSelectIndex={setLightboxIndex}
      />

      {/* Video Player Modal */}
      <VideoModal video={activeVideo} onClose={() => setActiveVideo(null)} />
    </div>
  );
}
