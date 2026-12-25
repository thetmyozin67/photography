import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  FolderOpen,
  Inbox,
  LayoutDashboard,
  LogOut,
  RotateCcw,
  Settings,
  Upload,
} from 'lucide-react';
import type { Inquiry, MediaItem, SiteSettings } from '../../types/portfolio';
import { formatDisplayDate } from '../../lib/mediaUtils';
import { resetDemoData, signOutAdmin, type AuthSession } from '../../lib/repository';
import { isSupabaseConfigured } from '../../lib/supabase';
import { InquiriesManager } from './InquiriesManager';
import { MediaManager } from './MediaManager';
import { MediaUploader } from './MediaUploader';
import { SettingsManager } from './SettingsManager';

type AdminTab = 'overview' | 'upload' | 'media' | 'inquiries' | 'settings';

interface AdminDashboardProps {
  session: AuthSession;
  mediaItems: MediaItem[];
  inquiries: Inquiry[];
  settings: SiteSettings;
  onMediaChanged: (next: MediaItem[]) => void;
  onInquiriesChanged: (next: Inquiry[]) => void;
  onSettingsChanged: (next: SiteSettings) => void;
  onSignedOut: () => void;
  onBackToSite: () => void;
}

export function AdminDashboard({
  session,
  mediaItems,
  inquiries,
  settings,
  onMediaChanged,
  onInquiriesChanged,
  onSettingsChanged,
  onSignedOut,
  onBackToSite,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  const photos = useMemo(
    () => mediaItems.filter((m) => m.type === 'photo'),
    [mediaItems]
  );
  const videos = useMemo(
    () => mediaItems.filter((m) => m.type === 'video'),
    [mediaItems]
  );
  const newInquiries = useMemo(
    () => inquiries.filter((i) => i.status === 'New'),
    [inquiries]
  );
  const featuredCount = useMemo(
    () => mediaItems.filter((m) => m.featured).length,
    [mediaItems]
  );

  const handleSignOut = async () => {
    await signOutAdmin();
    onSignedOut();
  };

  const handleResetDemo = () => {
    if (
      !window.confirm(
        'Reset Demo Mode back to the original sample photos, inquiries, and settings?'
      )
    ) {
      return;
    }
    const restored = resetDemoData();
    onMediaChanged(restored.media);
    onInquiriesChanged(restored.inquiries);
    onSettingsChanged(restored.settings);
  };

  const navItems: {
    id: AdminTab;
    label: string;
    icon: typeof LayoutDashboard;
    count?: number;
  }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'upload', label: 'Upload Media', icon: Upload },
    {
      id: 'media',
      label: 'Media Manager',
      icon: FolderOpen,
      count: mediaItems.length,
    },
    {
      id: 'inquiries',
      label: 'Inquiries',
      icon: Inbox,
      count: newInquiries.length,
    },
    { id: 'settings', label: 'Site Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#070707] text-[#F4F2EE] flex flex-col lg:flex-row">
      {/* Sidebar (Desktop) / Top Bar (Mobile) */}
      <aside className="lg:w-64 shrink-0 bg-[#0B0B0D] border-b lg:border-b-0 lg:border-r border-[#1E1E21] flex flex-col">
        <div className="h-16 px-5 flex items-center justify-between border-b border-[#1E1E21]">
          <button
            type="button"
            onClick={onBackToSite}
            className="font-display text-2xl font-semibold text-[#F4F2EE] hover:text-[#D4AF6A] transition-colors cursor-pointer whitespace-nowrap"
          >
            {settings.shortName}
          </button>
          <span className="text-[11px] text-[#8E8A82]">Admin</span>
        </div>

        <nav className="flex lg:flex-col gap-1 p-3 overflow-x-auto no-scrollbar lg:flex-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#161511] text-[#D4AF6A]'
                    : 'text-[#A19E98] hover:text-[#F4F2EE] hover:bg-[#121215]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {typeof item.count === 'number' && item.count > 0 && (
                  <span className="font-mono text-[11px] tabular-nums text-[#D4AF6A]">
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="hidden lg:block p-4 border-t border-[#1E1E21] space-y-2 text-xs">
          <div className="text-[#8E8A82] truncate" title={session.email}>
            {session.email}
          </div>
          <div className="text-[11px] text-[#6E6C67]">
            {isSupabaseConfigured ? 'Connected to Supabase' : 'Demo LocalStorage Mode'}
          </div>
          <div className="pt-2 space-y-1">
            <button
              type="button"
              onClick={onBackToSite}
              className="w-full flex items-center gap-2 py-2 text-[#D8D4CD] hover:text-[#D4AF6A] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              View Live Site
            </button>
            {!isSupabaseConfigured && (
              <button
                type="button"
                onClick={handleResetDemo}
                className="w-full flex items-center gap-2 py-2 text-[#8E8A82] hover:text-[#F4F2EE] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Demo Data
              </button>
            )}
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="w-full flex items-center gap-2 py-2 text-[#8E8A82] hover:text-rose-400 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile Quick Utility Row */}
        <div className="lg:hidden flex items-center justify-between px-5 py-2.5 border-b border-[#1E1E21] bg-[#0A0A0C] text-xs">
          <button
            type="button"
            onClick={onBackToSite}
            className="inline-flex items-center gap-1.5 text-[#D8D4CD] hover:text-[#D4AF6A] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Live Site
          </button>
          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="inline-flex items-center gap-1.5 text-[#8E8A82] hover:text-rose-400 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>

        <main className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-8 lg:px-10 py-8 sm:py-10">
          {activeTab === 'overview' && (
            <div className="space-y-10">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#1E1E21] pb-6">
                <div>
                  <p className="text-xs text-[#D4AF6A] mb-1">
                    {isSupabaseConfigured
                      ? 'Supabase Cloud Studio'
                      : 'Demo Mode Studio'}
                  </p>
                  <h1 className="font-display text-3xl sm:text-5xl text-[#F4F2EE]">
                    Studio Overview
                  </h1>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('upload')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-[#D4AF6A] text-[#0A0908] hover:bg-[#E2C284] transition-colors cursor-pointer self-start"
                >
                  Upload Media
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* KPI Strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
                <div className="p-6 border border-[#222226] bg-[#0D0D0F]">
                  <div className="text-xs text-[#8E8A82]">Total Photos</div>
                  <div className="mt-2 font-display text-4xl text-[#F4F2EE] tabular-nums">
                    {photos.length}
                  </div>
                </div>
                <div className="p-6 border border-[#222226] bg-[#0D0D0F]">
                  <div className="text-xs text-[#8E8A82]">Total Videos</div>
                  <div className="mt-2 font-display text-4xl text-[#F4F2EE] tabular-nums">
                    {videos.length}
                  </div>
                </div>
                <div className="p-6 border border-[#222226] bg-[#0D0D0F]">
                  <div className="text-xs text-[#8E8A82]">
                    New Booking Inquiries
                  </div>
                  <div className="mt-2 font-display text-4xl text-[#D4AF6A] tabular-nums">
                    {newInquiries.length}
                  </div>
                </div>
                <div className="p-6 border border-[#222226] bg-[#0D0D0F]">
                  <div className="text-xs text-[#8E8A82]">Featured Works</div>
                  <div className="mt-2 font-display text-4xl text-[#F4F2EE] tabular-nums">
                    {featuredCount}
                  </div>
                </div>
              </div>

              {/* Recent Inquiries Snapshot */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-2xl text-[#F4F2EE]">
                    Recent Booking Requests
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('inquiries')}
                    className="text-xs text-[#D4AF6A] hover:underline cursor-pointer"
                  >
                    Manage All Inquiries
                  </button>
                </div>

                {inquiries.length === 0 ? (
                  <p className="py-10 text-center border border-[#1E1E21] text-sm text-[#A19E98]">
                    No booking inquiries yet.
                  </p>
                ) : (
                  <div className="divide-y divide-[#1E1E21] border border-[#222226] bg-[#0D0D0F]">
                    {inquiries.slice(0, 4).map((inq) => (
                      <div
                        key={inq.id}
                        className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm"
                      >
                        <div className="min-w-0">
                          <span className="font-medium text-[#F4F2EE]">
                            {inq.clientName}
                          </span>
                          <span className="mx-2 text-[#4A4844]">·</span>
                          <span className="text-xs text-[#A19E98]">
                            {inq.packageName}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 text-xs shrink-0">
                          <span className="text-[#8E8A82] font-mono tabular-nums">
                            {formatDisplayDate(inq.createdAt)}
                          </span>
                          <span
                            className={
                              inq.status === 'New'
                                ? 'text-[#D4AF6A]'
                                : 'text-[#A19E98]'
                            }
                          >
                            {inq.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'upload' && (
            <MediaUploader
              defaultHeroUrl={settings.heroImageUrl}
              onItemCreated={(item) => onMediaChanged([item, ...mediaItems])}
            />
          )}

          {activeTab === 'media' && (
            <MediaManager items={mediaItems} onItemsChanged={onMediaChanged} />
          )}

          {activeTab === 'inquiries' && (
            <InquiriesManager
              inquiries={inquiries}
              onInquiriesChanged={onInquiriesChanged}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsManager
              settings={settings}
              photos={photos}
              onSettingsSaved={onSettingsChanged}
            />
          )}
        </main>
      </div>
    </div>
  );
}
