import { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Pause, Play, X } from 'lucide-react';
import { ASSET_IMAGES } from '../../data/seedData';
import type { MediaItem } from '../../types/portfolio';
import { parseVideoUrl } from '../../lib/mediaUtils';
import { SafeImage } from '../common/SafeImage';

interface VideoModalProps {
  video: MediaItem | null;
  onClose: () => void;
}

const DEMO_REEL_FRAMES: Record<string, { src: string; caption: string }[]> = {
  'demo-showreel-wedding': [
    { src: ASSET_IMAGES.heroWedding, caption: '01 · Bagan Twilight Portraits' },
    { src: ASSET_IMAGES.weddingCeremony, caption: '02 · Candlelit Evening Vows' },
    { src: ASSET_IMAGES.preWeddingGolden, caption: '03 · Golden Terrace Pre-Wedding' },
    { src: ASSET_IMAGES.eventGala, caption: '04 · Reception Toast & Live Music' },
  ],
  'demo-showreel-commercial': [
    { src: ASSET_IMAGES.commercialLuxury, caption: '01 · Aurelia Macro Lighting Study' },
    { src: ASSET_IMAGES.portraitStudio, caption: '02 · Studio Cinema Framing' },
  ],
  'demo-showreel-event': [
    { src: ASSET_IMAGES.eventGala, caption: '01 · Main Hall Lighting & Crowd' },
    { src: ASSET_IMAGES.weddingCeremony, caption: '02 · Evening Atmosphere & Toasts' },
  ],
};

export function VideoModal({ video, onClose }: VideoModalProps) {
  const [isPlayingDemo, setIsPlayingDemo] = useState(true);
  const [demoSlide, setDemoSlide] = useState(0);
  const [progress, setProgress] = useState(0);

  const isDemoReel = Boolean(video?.url?.startsWith('demo-showreel-'));
  const parsed = useMemo(() => parseVideoUrl(video?.url || ''), [video?.url]);
  const demoFrames = useMemo(
    () => (video?.url ? DEMO_REEL_FRAMES[video.url] || [] : []),
    [video?.url]
  );

  useEffect(() => {
    setIsPlayingDemo(true);
    setDemoSlide(0);
    setProgress(0);
  }, [video?.id]);

  useEffect(() => {
    if (!video) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [video, onClose]);

  useEffect(() => {
    if (!video || !isDemoReel || !isPlayingDemo || demoFrames.length === 0) {
      return;
    }
    const timer = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          setDemoSlide((s) => (s + 1) % demoFrames.length);
          return 0;
        }
        return prev + 2.5;
      });
    }, 100);
    return () => window.clearInterval(timer);
  }, [video, isDemoReel, isPlayingDemo, demoFrames.length]);

  if (!video) return null;

  const isExternalEmbed =
    parsed.source === 'youtube' || parsed.source === 'vimeo';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#050506]/95 backdrop-blur-sm p-4 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={video.title}
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl bg-[#0D0D0F] border border-[#242427] overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-[#1E1E21]">
          <div className="min-w-0 pr-4">
            <h3 className="font-display text-xl sm:text-2xl text-[#F4F2EE] truncate">
              {video.title}
            </h3>
            <p className="text-xs text-[#A19E98] mt-0.5 truncate">
              {video.clientName || video.category}
              {video.duration ? ` · ${video.duration}` : ''}
              {isExternalEmbed
                ? ` · ${parsed.source === 'youtube' ? 'YouTube' : 'Vimeo'}`
                : isDemoReel
                  ? ' · Demo Showreel Preview'
                  : ' · Direct MP4'}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {isExternalEmbed && (
              <a
                href={video.url}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-[#A19E98] hover:text-[#D4AF6A] transition-colors whitespace-nowrap"
              >
                Open source
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close video player"
              className="flex items-center justify-center w-9 h-9 text-[#F4F2EE] hover:text-[#D4AF6A] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Player Surface */}
        <div className="relative aspect-video w-full bg-black overflow-hidden">
          {isExternalEmbed && parsed.embedUrl ? (
            <iframe
              src={parsed.embedUrl}
              title={video.title}
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : isDemoReel && demoFrames.length > 0 ? (
            <div className="relative w-full h-full select-none">
              {demoFrames.map((frame, index) => (
                <div
                  key={frame.src + index}
                  className={`absolute inset-0 transition-opacity duration-700 ${
                    index === demoSlide ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  <SafeImage
                    src={frame.src}
                    alt={frame.caption}
                    className={`w-full h-full object-cover transition-transform duration-[4500ms] ease-out ${
                      index === demoSlide && isPlayingDemo
                        ? 'scale-105'
                        : 'scale-100'
                    }`}
                  />
                </div>
              ))}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />

              {/* Center Play/Pause click area */}
              <button
                type="button"
                onClick={() => setIsPlayingDemo((p) => !p)}
                aria-label={isPlayingDemo ? 'Pause reel preview' : 'Play reel preview'}
                className="absolute inset-0 flex items-center justify-center group cursor-pointer"
              >
                <span
                  className={`flex items-center justify-center w-16 h-16 rounded-full bg-[#070707]/70 border border-[#D4AF6A]/80 text-[#F4F2EE] transition-opacity duration-200 ${
                    isPlayingDemo
                      ? 'opacity-0 group-hover:opacity-100'
                      : 'opacity-100'
                  }`}
                >
                  {isPlayingDemo ? (
                    <Pause className="w-6 h-6" />
                  ) : (
                    <Play className="w-6 h-6 ml-0.5" />
                  )}
                </span>
              </button>

              {/* Bottom Controls */}
              <div className="absolute bottom-0 inset-x-0 p-4 sm:p-6">
                <div className="flex items-center justify-between gap-4 mb-2.5 text-xs">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setIsPlayingDemo((p) => !p)}
                      className="text-[#F4F2EE] hover:text-[#D4AF6A] transition-colors cursor-pointer"
                      aria-label={isPlayingDemo ? 'Pause' : 'Play'}
                    >
                      {isPlayingDemo ? (
                        <Pause className="w-4 h-4" />
                      ) : (
                        <Play className="w-4 h-4" />
                      )}
                    </button>
                    <span className="text-[#F4F2EE] font-medium">
                      {demoFrames[demoSlide]?.caption}
                    </span>
                  </div>
                  <span className="font-mono text-[#A19E98] tabular-nums">
                    Sample Reel · Replace via Admin
                  </span>
                </div>
                <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${demoFrames.length}, minmax(0, 1fr))` }}>
                  {demoFrames.map((frame, i) => (
                    <button
                      key={frame.caption}
                      type="button"
                      onClick={() => {
                        setDemoSlide(i);
                        setProgress(0);
                      }}
                      aria-label={`Jump to scene ${i + 1}`}
                      className="h-1 bg-white/20 overflow-hidden cursor-pointer"
                    >
                      <div
                        className="h-full bg-[#D4AF6A] transition-all duration-100"
                        style={{
                          width:
                            i < demoSlide
                              ? '100%'
                              : i === demoSlide
                                ? `${progress}%`
                                : '0%',
                        }}
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <video
              src={video.url}
              poster={video.thumbnailUrl}
              controls
              autoPlay
              playsInline
              className="w-full h-full object-contain bg-black"
            >
              Your browser does not support embedded MP4 playback.
            </video>
          )}
        </div>

        {/* Caption */}
        {video.caption && (
          <div className="px-5 sm:px-6 py-4 bg-[#0B0B0D] border-t border-[#1E1E21]">
            <p className="text-sm text-[#A19E98] leading-relaxed max-w-3xl">
              {video.caption}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
