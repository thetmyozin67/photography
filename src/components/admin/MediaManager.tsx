import { useMemo, useState } from 'react';
import {
  Film,
  Image as ImageIcon,
  Pencil,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import {
  PORTFOLIO_CATEGORIES,
  UPLOAD_CATEGORIES,
  type FilterCategory,
  type MediaCategory,
  type MediaItem,
} from '../../types/portfolio';
import { deleteMediaItem, updateMediaItem } from '../../lib/repository';
import { SafeImage } from '../common/SafeImage';

interface MediaManagerProps {
  items: MediaItem[];
  onItemsChanged: (items: MediaItem[]) => void;
}

export function MediaManager({ items, onItemsChanged }: MediaManagerProps) {
  const [filter, setFilter] = useState<FilterCategory>('All');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<MediaItem | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      const catOk =
        filter === 'All' ||
        (filter === 'Video / Showreel'
          ? item.type === 'video'
          : item.category === filter);
      if (!catOk) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.clientName.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [items, filter, search]);

  const handleToggleFeatured = async (item: MediaItem) => {
    setBusyId(item.id);
    setFeedback(null);
    try {
      const updated = await updateMediaItem(item.id, {
        featured: !item.featured,
      });
      onItemsChanged(updated);
    } catch (err) {
      setFeedback(
        err instanceof Error ? err.message : 'Failed to update featured flag.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleSetHeroCover = async (item: MediaItem) => {
    if (item.type !== 'photo') return;
    setBusyId(item.id);
    setFeedback(null);
    try {
      const updated = await updateMediaItem(item.id, { isHeroCover: true });
      onItemsChanged(updated);
      setFeedback(`"${item.title}" is now the Homepage Hero Cover.`);
    } catch (err) {
      setFeedback(
        err instanceof Error ? err.message : 'Failed to set hero cover.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (item: MediaItem) => {
    if (!window.confirm(`Delete "${item.title}" from the portfolio?`)) return;
    setBusyId(item.id);
    setFeedback(null);
    try {
      const updated = await deleteMediaItem(item.id);
      onItemsChanged(updated);
      setFeedback(`Deleted "${item.title}".`);
    } catch (err) {
      setFeedback(
        err instanceof Error ? err.message : 'Failed to delete media item.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setBusyId(editing.id);
    setFeedback(null);
    try {
      const updated = await updateMediaItem(editing.id, {
        title: editing.title.trim(),
        category: editing.category,
        clientName: editing.clientName.trim(),
        caption: editing.caption.trim(),
        exif: editing.exif?.trim() || undefined,
        duration: editing.duration?.trim() || undefined,
      });
      onItemsChanged(updated);
      setEditing(null);
      setFeedback(`Updated "${editing.title}".`);
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Could not save edits.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#1E1E21] pb-6">
        <div>
          <h2 className="font-display text-3xl sm:text-4xl text-[#F4F2EE]">
            Media Manager
          </h2>
          <p className="mt-1 text-sm text-[#A19E98]">
            Edit captions, assign categories, pick your Hero cover photo, or
            remove items.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-[#777570] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title or client..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-[#09090B] border border-[#26262A] text-[#F4F2EE] placeholder:text-[#5F5D59] focus:outline-none focus:border-[#D4AF6A]"
          />
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {PORTFOLIO_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilter(cat)}
            className={`px-3.5 py-2 text-xs font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              filter === cat
                ? 'border-[#D4AF6A] text-[#F4F2EE]'
                : 'border-transparent text-[#A19E98] hover:text-[#F4F2EE]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {feedback && (
        <div className="p-3.5 border border-[#D4AF6A]/40 bg-[#12110E] text-xs text-[#F4F2EE]">
          {feedback}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="py-16 text-center border border-[#1E1E21] bg-[#0D0D0F] text-sm text-[#A19E98]">
          No media matches your current filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="border border-[#222226] bg-[#0D0D0F] flex flex-col justify-between overflow-hidden"
            >
              <div>
                <div className="relative aspect-[16/10] bg-black overflow-hidden">
                  <SafeImage
                    src={item.type === 'video' ? item.thumbnailUrl : item.url}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 bg-black/75 px-2 py-1 text-[11px] text-[#F4F2EE]">
                    {item.type === 'video' ? (
                      <Film className="w-3 h-3 text-[#D4AF6A]" />
                    ) : (
                      <ImageIcon className="w-3 h-3 text-[#D4AF6A]" />
                    )}
                    <span>{item.type === 'video' ? 'Video' : 'Photo'}</span>
                  </div>
                  {item.isHeroCover && (
                    <div className="absolute top-2.5 right-2.5 bg-[#D4AF6A] text-[#0A0908] px-2 py-1 text-[10px] font-semibold uppercase tracking-wide">
                      Hero Cover
                    </div>
                  )}
                </div>

                <div className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-display text-xl text-[#F4F2EE] truncate">
                      {item.title}
                    </h3>
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => void handleToggleFeatured(item)}
                      title={
                        item.featured
                          ? 'Remove from Featured'
                          : 'Mark as Featured'
                      }
                      className={`shrink-0 p-1 transition-colors cursor-pointer ${
                        item.featured
                          ? 'text-[#D4AF6A]'
                          : 'text-[#5F5D59] hover:text-[#F4F2EE]'
                      }`}
                    >
                      <Star
                        className={`w-4 h-4 ${item.featured ? 'fill-current' : ''}`}
                      />
                    </button>
                  </div>
                  <p className="mt-0.5 text-xs text-[#A19E98] truncate">
                    {item.category}
                    {item.clientName ? ` · ${item.clientName}` : ''}
                  </p>
                  {item.caption && (
                    <p className="mt-2 text-xs text-[#8E8A82] line-clamp-2 leading-relaxed">
                      {item.caption}
                    </p>
                  )}
                </div>
              </div>

              <div className="px-4 py-3 border-t border-[#1E1E21] flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setEditing({ ...item })}
                    className="inline-flex items-center gap-1 text-[#D8D4CD] hover:text-[#D4AF6A] cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  {item.type === 'photo' && !item.isHeroCover && (
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => void handleSetHeroCover(item)}
                      className="text-[#A19E98] hover:text-[#D4AF6A] cursor-pointer"
                    >
                      Set as Cover
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  disabled={busyId === item.id}
                  onClick={() => void handleDelete(item)}
                  className="inline-flex items-center gap-1 text-[#8E8A82] hover:text-rose-400 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Edit Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSaveEdit}
            className="w-full max-w-lg bg-[#0E0E10] border border-[#2A2A2E] p-6 space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#1E1E21]">
              <h3 className="font-display text-2xl text-[#F4F2EE]">
                Edit Details
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="text-[#A19E98] hover:text-[#F4F2EE] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs text-[#A19E98] mb-1.5">
                Title
              </label>
              <input
                type="text"
                required
                value={editing.title}
                onChange={(e) =>
                  setEditing({ ...editing, title: e.target.value })
                }
                className="w-full px-3.5 py-2.5 text-sm bg-[#09090B] border border-[#26262A] text-[#F4F2EE] focus:outline-none focus:border-[#D4AF6A]"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-[#A19E98] mb-1.5">
                  Category
                </label>
                <select
                  value={editing.category}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      category: e.target.value as MediaCategory,
                    })
                  }
                  className="w-full px-3 py-2.5 text-sm bg-[#09090B] border border-[#26262A] text-[#F4F2EE] focus:outline-none focus:border-[#D4AF6A]"
                >
                  {UPLOAD_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#A19E98] mb-1.5">
                  Client Name
                </label>
                <input
                  type="text"
                  value={editing.clientName}
                  onChange={(e) =>
                    setEditing({ ...editing, clientName: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 text-sm bg-[#09090B] border border-[#26262A] text-[#F4F2EE] focus:outline-none focus:border-[#D4AF6A]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#A19E98] mb-1.5">
                {editing.type === 'video' ? 'Duration' : 'EXIF Metadata'}
              </label>
              <input
                type="text"
                value={
                  editing.type === 'video'
                    ? editing.duration || ''
                    : editing.exif || ''
                }
                onChange={(e) =>
                  editing.type === 'video'
                    ? setEditing({ ...editing, duration: e.target.value })
                    : setEditing({ ...editing, exif: e.target.value })
                }
                className="w-full px-3.5 py-2.5 text-sm bg-[#09090B] border border-[#26262A] text-[#F4F2EE] focus:outline-none focus:border-[#D4AF6A]"
              />
            </div>

            <div>
              <label className="block text-xs text-[#A19E98] mb-1.5">
                Caption
              </label>
              <textarea
                rows={3}
                value={editing.caption}
                onChange={(e) =>
                  setEditing({ ...editing, caption: e.target.value })
                }
                className="w-full px-3.5 py-2.5 text-sm bg-[#09090B] border border-[#26262A] text-[#F4F2EE] focus:outline-none focus:border-[#D4AF6A]"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 text-xs border border-[#343438] text-[#D8D4CD] hover:text-[#F4F2EE] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busyId === editing.id}
                className="px-5 py-2 text-xs font-semibold bg-[#D4AF6A] text-[#0A0908] hover:bg-[#E2C284] cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
