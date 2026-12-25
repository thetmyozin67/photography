import { useState } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import type { GearItem, MediaItem, SiteSettings } from '../../types/portfolio';
import { compressImageFile } from '../../lib/mediaUtils';
import { saveSiteSettings, uploadFileToStorage } from '../../lib/repository';
import { isSupabaseConfigured } from '../../lib/supabase';

interface SettingsManagerProps {
  settings: SiteSettings;
  photos: MediaItem[];
  onSettingsSaved: (settings: SiteSettings) => void;
}

export function SettingsManager({
  settings,
  photos,
  onSettingsSaved,
}: SettingsManagerProps) {
  const [form, setForm] = useState<SiteSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const updateField = <K extends keyof SiteSettings>(
    key: K,
    value: SiteSettings[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleHeroFileUpload = async (file?: File | null) => {
    if (!file) return;
    setUploadingBanner(true);
    setError(null);
    try {
      const compressed = await compressImageFile(file, 1920, 0.84);
      const url = isSupabaseConfigured
        ? await uploadFileToStorage(compressed.blob, 'hero-banner.jpg', 'photos')
        : compressed.dataUrl;
      updateField('heroImageUrl', url);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to upload banner photo.'
      );
    } finally {
      setUploadingBanner(false);
    }
  };

  const handleGearChange = (
    id: string,
    field: keyof GearItem,
    value: string
  ) => {
    setForm((prev) => ({
      ...prev,
      gearList: prev.gearList.map((g) =>
        g.id === id ? { ...g, [field]: value } : g
      ),
    }));
  };

  const addGearRow = () => {
    setForm((prev) => ({
      ...prev,
      gearList: [
        ...prev.gearList,
        {
          id: `g-${Date.now()}`,
          group: 'Accessory',
          model: '',
          note: '',
        },
      ],
    }));
  };

  const removeGearRow = (id: string) => {
    setForm((prev) => ({
      ...prev,
      gearList: prev.gearList.filter((g) => g.id !== id),
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    setError(null);
    try {
      const saved = await saveSiteSettings(form);
      onSettingsSaved(saved);
      setFeedback('Site settings saved and updated on the live showcase.');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not save site settings.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#1E1E21] pb-6">
        <div>
          <h2 className="font-display text-3xl sm:text-4xl text-[#F4F2EE]">
            Site Settings
          </h2>
          <p className="mt-1 text-sm text-[#A19E98]">
            Update your brand identity, contact links, hero banner, bio, and
            camera gear list.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="px-6 py-2.5 text-xs font-semibold bg-[#D4AF6A] text-[#0A0908] hover:bg-[#E2C284] disabled:opacity-60 transition-colors cursor-pointer self-start"
        >
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>

      {feedback && (
        <div className="flex items-center gap-2 p-4 border border-[#D4AF6A]/40 bg-[#12110E] text-sm text-[#F4F2EE]">
          <Check className="w-4 h-4 text-[#D4AF6A] shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="p-4 border border-rose-500/40 bg-rose-950/20 text-sm text-rose-300"
        >
          {error}
        </div>
      )}

      {/* Brand & Hero */}
      <section className="space-y-5 border-b border-[#1E1E21] pb-8">
        <h3 className="text-xs tracking-wide text-[#D4AF6A]">
          Brand &amp; Hero Banner
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs text-[#A19E98] mb-2">
              Full Brand Name
            </label>
            <input
              type="text"
              value={form.brandName}
              onChange={(e) => updateField('brandName', e.target.value)}
              className="w-full px-4 py-3 text-sm bg-[#09090B] border border-[#26262A] text-[#F4F2EE] focus:outline-none focus:border-[#D4AF6A]"
            />
          </div>
          <div>
            <label className="block text-xs text-[#A19E98] mb-2">
              Header Wordmark (Short)
            </label>
            <input
              type="text"
              value={form.shortName}
              onChange={(e) => updateField('shortName', e.target.value)}
              className="w-full px-4 py-3 text-sm bg-[#09090B] border border-[#26262A] text-[#F4F2EE] focus:outline-none focus:border-[#D4AF6A]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs text-[#A19E98] mb-2">Tagline</label>
          <input
            type="text"
            value={form.tagline}
            onChange={(e) => updateField('tagline', e.target.value)}
            className="w-full px-4 py-3 text-sm bg-[#09090B] border border-[#26262A] text-[#F4F2EE] focus:outline-none focus:border-[#D4AF6A]"
          />
        </div>

        <div>
          <label className="block text-xs text-[#A19E98] mb-2">
            Hero Subtitle
          </label>
          <textarea
            rows={2}
            value={form.heroSubheadline}
            onChange={(e) => updateField('heroSubheadline', e.target.value)}
            className="w-full px-4 py-3 text-sm bg-[#09090B] border border-[#26262A] text-[#F4F2EE] focus:outline-none focus:border-[#D4AF6A]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-start">
          <div className="space-y-3">
            <label className="block text-xs text-[#A19E98]">
              Hero Banner Image URL
            </label>
            <input
              type="text"
              value={form.heroImageUrl}
              onChange={(e) => updateField('heroImageUrl', e.target.value)}
              className="w-full px-4 py-3 text-sm bg-[#09090B] border border-[#26262A] text-[#F4F2EE] focus:outline-none focus:border-[#D4AF6A]"
            />
            <div className="flex flex-wrap items-center gap-3">
              <label className="px-4 py-2 text-xs border border-[#343438] text-[#F4F2EE] hover:border-[#D4AF6A] hover:text-[#D4AF6A] transition-colors cursor-pointer">
                {uploadingBanner ? 'Uploading...' : 'Upload New Banner'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) =>
                    void handleHeroFileUpload(e.target.files?.[0] || null)
                  }
                />
              </label>
              {photos.length > 0 && (
                <select
                  aria-label="Pick hero image from uploaded gallery"
                  value=""
                  onChange={(e) => {
                    if (e.target.value) updateField('heroImageUrl', e.target.value);
                  }}
                  className="px-3 py-2 text-xs bg-[#09090B] border border-[#26262A] text-[#D8D4CD] focus:outline-none focus:border-[#D4AF6A]"
                >
                  <option value="">Or pick from gallery...</option>
                  {photos.map((p) => (
                    <option key={p.id} value={p.url}>
                      {p.title}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>
          <div className="aspect-video overflow-hidden border border-[#222226] bg-black">
            <img
              src={form.heroImageUrl}
              alt="Hero banner preview"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Contact & Social Links */}
      <section className="space-y-5 border-b border-[#1E1E21] pb-8">
        <h3 className="text-xs tracking-wide text-[#D4AF6A]">
          Contact &amp; Social Links
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div>
            <label className="block text-xs text-[#A19E98] mb-2">Phone</label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => updateField('phone', e.target.value)}
              className="w-full px-4 py-3 text-sm bg-[#09090B] border border-[#26262A] text-[#F4F2EE] focus:outline-none focus:border-[#D4AF6A]"
            />
          </div>
          <div>
            <label className="block text-xs text-[#A19E98] mb-2">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => updateField('email', e.target.value)}
              className="w-full px-4 py-3 text-sm bg-[#09090B] border border-[#26262A] text-[#F4F2EE] focus:outline-none focus:border-[#D4AF6A]"
            />
          </div>
          <div>
            <label className="block text-xs text-[#A19E98] mb-2">
              Location
            </label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => updateField('location', e.target.value)}
              className="w-full px-4 py-3 text-sm bg-[#09090B] border border-[#26262A] text-[#F4F2EE] focus:outline-none focus:border-[#D4AF6A]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs text-[#A19E98] mb-2">
              Viber Link
            </label>
            <input
              type="text"
              value={form.viberUrl}
              onChange={(e) => updateField('viberUrl', e.target.value)}
              className="w-full px-4 py-3 text-sm bg-[#09090B] border border-[#26262A] text-[#F4F2EE] focus:outline-none focus:border-[#D4AF6A]"
            />
          </div>
          <div>
            <label className="block text-xs text-[#A19E98] mb-2">
              Telegram Link
            </label>
            <input
              type="text"
              value={form.telegramUrl}
              onChange={(e) => updateField('telegramUrl', e.target.value)}
              className="w-full px-4 py-3 text-sm bg-[#09090B] border border-[#26262A] text-[#F4F2EE] focus:outline-none focus:border-[#D4AF6A]"
            />
          </div>
          <div>
            <label className="block text-xs text-[#A19E98] mb-2">
              Facebook Link
            </label>
            <input
              type="text"
              value={form.facebookUrl}
              onChange={(e) => updateField('facebookUrl', e.target.value)}
              className="w-full px-4 py-3 text-sm bg-[#09090B] border border-[#26262A] text-[#F4F2EE] focus:outline-none focus:border-[#D4AF6A]"
            />
          </div>
          <div>
            <label className="block text-xs text-[#A19E98] mb-2">
              Instagram Link
            </label>
            <input
              type="text"
              value={form.instagramUrl}
              onChange={(e) => updateField('instagramUrl', e.target.value)}
              className="w-full px-4 py-3 text-sm bg-[#09090B] border border-[#26262A] text-[#F4F2EE] focus:outline-none focus:border-[#D4AF6A]"
            />
          </div>
        </div>
      </section>

      {/* About & Gear */}
      <section className="space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs tracking-wide text-[#D4AF6A]">
            About Bio &amp; Gear Kit
          </h3>
          <button
            type="button"
            onClick={addGearRow}
            className="inline-flex items-center gap-1.5 text-xs text-[#D8D4CD] hover:text-[#D4AF6A] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Gear Item
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs text-[#A19E98] mb-2">
              About Heading
            </label>
            <input
              type="text"
              value={form.aboutHeading}
              onChange={(e) => updateField('aboutHeading', e.target.value)}
              className="w-full px-4 py-3 text-sm bg-[#09090B] border border-[#26262A] text-[#F4F2EE] focus:outline-none focus:border-[#D4AF6A]"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#A19E98] mb-2">
                Years Exp.
              </label>
              <input
                type="text"
                value={form.yearsExperience}
                onChange={(e) => updateField('yearsExperience', e.target.value)}
                className="w-full px-4 py-3 text-sm bg-[#09090B] border border-[#26262A] text-[#F4F2EE] focus:outline-none focus:border-[#D4AF6A]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A19E98] mb-2">
                Projects Done
              </label>
              <input
                type="text"
                value={form.projectsCompleted}
                onChange={(e) =>
                  updateField('projectsCompleted', e.target.value)
                }
                className="w-full px-4 py-3 text-sm bg-[#09090B] border border-[#26262A] text-[#F4F2EE] focus:outline-none focus:border-[#D4AF6A]"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs text-[#A19E98] mb-2">
            Studio Bio
          </label>
          <textarea
            rows={3}
            value={form.aboutBio}
            onChange={(e) => updateField('aboutBio', e.target.value)}
            className="w-full px-4 py-3 text-sm bg-[#09090B] border border-[#26262A] text-[#F4F2EE] focus:outline-none focus:border-[#D4AF6A]"
          />
        </div>

        <div className="space-y-3">
          {form.gearList.map((gear) => (
            <div
              key={gear.id}
              className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center"
            >
              <input
                type="text"
                value={gear.group}
                onChange={(e) =>
                  handleGearChange(gear.id, 'group', e.target.value)
                }
                placeholder="Category"
                className="sm:col-span-3 px-3 py-2.5 text-xs bg-[#09090B] border border-[#26262A] text-[#F4F2EE] focus:outline-none focus:border-[#D4AF6A]"
              />
              <input
                type="text"
                value={gear.model}
                onChange={(e) =>
                  handleGearChange(gear.id, 'model', e.target.value)
                }
                placeholder="Camera / Lens model"
                className="sm:col-span-4 px-3 py-2.5 text-xs bg-[#09090B] border border-[#26262A] text-[#F4F2EE] focus:outline-none focus:border-[#D4AF6A]"
              />
              <input
                type="text"
                value={gear.note}
                onChange={(e) =>
                  handleGearChange(gear.id, 'note', e.target.value)
                }
                placeholder="Highlight spec"
                className="sm:col-span-4 px-3 py-2.5 text-xs bg-[#09090B] border border-[#26262A] text-[#F4F2EE] focus:outline-none focus:border-[#D4AF6A]"
              />
              <button
                type="button"
                onClick={() => removeGearRow(gear.id)}
                aria-label="Remove gear item"
                className="sm:col-span-1 flex items-center justify-center h-9 text-[#8E8A82] hover:text-rose-400 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      <div className="pt-4">
        <button
          type="submit"
          disabled={saving}
          className="px-8 py-3.5 text-sm font-semibold bg-[#D4AF6A] text-[#0A0908] hover:bg-[#E2C284] disabled:opacity-60 transition-colors cursor-pointer"
        >
          {saving ? 'Saving Settings...' : 'Save All Changes'}
        </button>
      </div>
    </form>
  );
}
