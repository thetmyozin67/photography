import { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { MediaItem } from '../../types/portfolio';
import { formatDisplayDate } from '../../lib/mediaUtils';
import { SafeImage } from '../common/SafeImage';

interface LightboxModalProps {
  items: MediaItem[];
  currentIndex: number | null;
  onClose: () => void;
  onSelectIndex: (index: number) => void;
}

export function LightboxModal({
  items,
  currentIndex,
  onClose,
  onSelectIndex,
}: LightboxModalProps) {
  const touchStartX = useRef<number | null>(null);

  const isOpen = currentIndex !== null && items[currentIndex] !== undefined;
  const activeItem = isOpen ? items[currentIndex] : null;

  const goPrev = () => {
    if (currentIndex === null || items.length === 0) return;
    onSelectIndex((currentIndex - 1 + items.length) % items.length);
  };

  const goNext = () => {
    if (currentIndex === null || items.length === 0) return;
    onSelectIndex((currentIndex + 1) % items.length);
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === 'ArrowRight') goNext();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  });

  if (!isOpen || !activeItem || currentIndex === null) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#050506]/96 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={activeItem.title}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const delta = e.changedTouches[0].clientX - touchStartX.current;
        touchStartX.current = null;
        if (Math.abs(delta) > 50) {
          if (delta > 0) goPrev();
          else goNext();
        }
      }}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between px-5 sm:px-8 py-4 border-b border-[#1E1E21]">
        <div className="flex items-center gap-3 text-xs text-[#A19E98] tabular-nums">
          <span className="font-mono text-[#D4AF6A]">
            {String(currentIndex + 1).padStart(2, '0')} /{' '}
            {String(items.length).padStart(2, '0')}
          </span>
          <span aria-hidden="true">·</span>
          <span>{activeItem.category}</span>
          {activeItem.clientName && (
            <>
              <span aria-hidden="true" className="hidden sm:inline">
                ·
              </span>
              <span className="hidden sm:inline text-[#F4F2EE]">
                {activeItem.clientName}
              </span>
            </>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs text-[#F4F2EE] hover:text-[#D4AF6A] transition-colors cursor-pointer"
          aria-label="Close viewer"
        >
          <span className="hidden sm:inline">Close</span>
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main Viewport */}
      <div className="relative flex-1 flex items-center justify-center px-4 sm:px-16 py-6 min-h-0">
        {items.length > 1 && (
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous photograph"
            className="absolute left-3 sm:left-6 z-10 flex items-center justify-center w-11 h-11 rounded-full bg-[#101012]/90 border border-[#242427] text-[#F4F2EE] hover:border-[#D4AF6A] hover:text-[#D4AF6A] transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        <div className="max-w-6xl max-h-full w-full h-full flex items-center justify-center">
          <SafeImage
            src={activeItem.url}
            alt={activeItem.title}
            fallbackTitle={activeItem.title}
            className="max-w-full max-h-[72vh] w-auto h-auto object-contain rounded-sm shadow-2xl"
          />
        </div>

        {items.length > 1 && (
          <button
            type="button"
            onClick={goNext}
            aria-label="Next photograph"
            className="absolute right-3 sm:right-6 z-10 flex items-center justify-center w-11 h-11 rounded-full bg-[#101012]/90 border border-[#242427] text-[#F4F2EE] hover:border-[#D4AF6A] hover:text-[#D4AF6A] transition-colors cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Caption & Metadata Footer */}
      <div className="px-5 sm:px-8 py-5 border-t border-[#1E1E21] bg-[#070707]/90">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h3 className="font-display text-2xl sm:text-3xl font-medium text-[#F4F2EE] leading-tight">
              {activeItem.title}
            </h3>
            {activeItem.caption && (
              <p className="mt-1.5 text-sm text-[#A19E98] leading-relaxed">
                {activeItem.caption}
              </p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono text-[#A19E98] tabular-nums shrink-0">
            {activeItem.exif && <span>{activeItem.exif}</span>}
            {activeItem.exif && <span aria-hidden="true">·</span>}
            <span>{formatDisplayDate(activeItem.createdAt)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
