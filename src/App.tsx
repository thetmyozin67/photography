import { useEffect, useState } from 'react';
import {
  INITIAL_INQUIRIES,
  INITIAL_MEDIA,
  INITIAL_SERVICES,
  INITIAL_SETTINGS,
} from './data/seedData';
import type {
  Inquiry,
  MediaItem,
  ServicePackage,
  SiteSettings,
} from './types/portfolio';
import {
  fetchInquiries,
  fetchMediaItems,
  fetchServices,
  fetchSiteSettings,
  getCurrentSession,
  type AuthSession,
} from './lib/repository';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { AdminLogin } from './components/admin/AdminLogin';
import { PublicSite } from './components/public/PublicSite';

function isAdminPath(): boolean {
  const path = window.location.pathname.toLowerCase();
  const hash = window.location.hash.toLowerCase();
  return path === '/admin' || path.startsWith('/admin/') || hash === '#/admin';
}

export default function App() {
  const [routeAdmin, setRouteAdmin] = useState<boolean>(isAdminPath);
  const [session, setSession] = useState<AuthSession | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [mediaItems, setMediaItems] = useState<MediaItem[]>(INITIAL_MEDIA);
  const [inquiries, setInquiries] = useState<Inquiry[]>(INITIAL_INQUIRIES);
  const [services, setServices] = useState<ServicePackage[]>(INITIAL_SERVICES);
  const [settings, setSettings] = useState<SiteSettings>(INITIAL_SETTINGS);

  useEffect(() => {
    const handlePopState = () => setRouteAdmin(isAdminPath());
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    let active = true;
    async function bootstrap() {
      try {
        const [loadedMedia, loadedServices, loadedSettings, loadedSession] =
          await Promise.all([
            fetchMediaItems(),
            fetchServices(),
            fetchSiteSettings(),
            getCurrentSession(),
          ]);

        if (!active) return;
        setMediaItems(loadedMedia);
        setServices(loadedServices);
        setSettings(loadedSettings);
        setSession(loadedSession);

        if (loadedSession) {
          const loadedInquiries = await fetchInquiries();
          if (active) setInquiries(loadedInquiries);
        }
      } catch (err) {
        if (!active) return;
        setLoadError(
          err instanceof Error
            ? err.message
            : 'Unable to connect to the database. Showing bundled showcase data.'
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    void bootstrap();
    return () => {
      active = false;
    };
  }, []);

  // Keep page title synced with admin-editable brand name
  useEffect(() => {
    document.title = routeAdmin
      ? `Admin Studio · ${settings.brandName}`
      : settings.brandName;
  }, [routeAdmin, settings.brandName]);

  const navigateTo = (path: '/' | '/admin') => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setRouteAdmin(path === '/admin');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleAuthenticated = async (newSession: AuthSession) => {
    setSession(newSession);
    try {
      const loadedInquiries = await fetchInquiries();
      setInquiries(loadedInquiries);
    } catch {
      // Keep current state if inquiry fetch fails transiently
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070707] text-[#F4F2EE] flex items-center justify-center">
        <div className="text-center space-y-2">
          <div className="font-display text-3xl tracking-tight text-[#F4F2EE]">
            Htet Aung
          </div>
          <div className="text-xs text-[#8E8A82]">Loading studio archive...</div>
        </div>
      </div>
    );
  }

  if (routeAdmin) {
    if (!session) {
      return (
        <AdminLogin
          brandName={settings.brandName}
          onAuthenticated={(s) => void handleAuthenticated(s)}
          onBackToSite={() => navigateTo('/')}
        />
      );
    }

    return (
      <AdminDashboard
        session={session}
        mediaItems={mediaItems}
        inquiries={inquiries}
        settings={settings}
        onMediaChanged={setMediaItems}
        onInquiriesChanged={setInquiries}
        onSettingsChanged={setSettings}
        onSignedOut={() => setSession(null)}
        onBackToSite={() => navigateTo('/')}
      />
    );
  }

  return (
    <>
      {loadError && (
        <div className="bg-[#1B1710] border-b border-[#D4AF6A]/40 px-5 py-2 text-center text-xs text-[#E2C284]">
          {loadError}
        </div>
      )}
      <PublicSite
        mediaItems={mediaItems}
        services={services}
        settings={settings}
        onInquiryCreated={(inq) => setInquiries((prev) => [inq, ...prev])}
        onNavigateAdmin={() => navigateTo('/admin')}
      />
    </>
  );
}
