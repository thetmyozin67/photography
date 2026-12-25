import { useRef, useState } from 'react';
import {
  Check,
  Film,
  ImagePlus,
  Link as LinkIcon,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  UPLOAD_CATEGORIES,
  type MediaCategory,
  type MediaItem,
} from '../../types/portfolio';
import {
  compressImageFile,
  detectAspectFromDimensions,
  formatBytes,
  parseVideoUrl,
} from '../../lib/mediaUtils';
import { createMediaItem, uploadFileToStorage } from '../../lib/repository';
import { isSupabaseConfigured } from '../../lib/supabase';

interface QueuedPhoto {
  id: string;
  file: File;
  title: string;
  previewUrl: string;
  blob: Blob;
  originalBytes: number;
  compressedBytes: number;
  aspectRatio: 'landscape' | 'portrait' | 'square' | 'wide';
}

interface MediaUploaderProps {
  onItemCreated: (item: MediaItem) => void;
  defaultHeroUrl: string;
}

export function MediaUploader({
  onItemCreated,
  defaultHeroUrl,
}: MediaUploaderProps) {
  const [mode, setMode] = useState<'photo' | 'video'>('photo');

  // Shared Photo Form
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [queuedPhotos, setQueuedPhotos] = useState<QueuedPhoto[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [compressing, setCompressing] = useState(false);
  const [photoCategory, setPhotoCategory] = useState<MediaCategory>('Wedding');
  const [photoClient, setPhotoClient] = useState('');
  const [photoExif, setPhotoExif] = useState('');
  const [photoCaption, setPhotoCaption] = useState('');
  const [photoFeatured, setPhotoFeatured] = useState(true);
  const [photoHeroCover, setPhotoHeroCover] = useState(false);

  // Video Form
  const [videoSourceMode, setVideoSourceMode] = useState<'link' | 'mp4'>('link');
  const [videoTitle, setVideoTitle] = useState('');
  const [videoCategory, setVideoCategory] =
    useState<MediaCategory>('Video / Showreel');
  const [videoClient, setVideoClient] = useState('');
  const [videoDuration, setVideoDuration] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [videoMp4File, setVideoMp4File] = useState<File | null>(null);
  const [videoThumbUrl, setVideoThumbUrl] = useState('');
  const [videoThumbFile, setVideoThumbFile] = useState<File | null>(null);
  const [videoCaption, setVideoCaption] = useState('');
  const [videoFeatured, setVideoFeatured] = useState(true);

  const [uploading, setUploading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handlePhotoFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setErrorMessage(null);
    setStatusMessage(null);
    setCompressing(true);

    try {
      const files = Array.from(fileList).filter((f) =>
        f.type.startsWith('image/')
      );
      if (files.length === 0) {
        setErrorMessage('Please select valid image files (JPG, PNG, WebP).');
        return;
      }

      const processed: QueuedPhoto[] = [];
      for (const file of files) {
        const res = await compressImageFile(file, 1600, 0.82);
        const cleanTitle = file.name
          .replace(/\.[^.]+$/, '')
          .replace(/[-_]+/g, ' ')
          .replace(/\b\w/g, (c) => c.toUpperCase());

        processed.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          file,
          title: cleanTitle,
          previewUrl: res.dataUrl,
          blob: res.blob,
          originalBytes: res.originalBytes,
          compressedBytes: res.compressedBytes,
          aspectRatio: detectAspectFromDimensions(res.width, res.height),
        });
      }
      setQueuedPhotos((prev) => [...prev, ...processed]);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Failed to compress selected image.'
      );
    } finally {
      setCompressing(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handlePublishPhotos = async (e: React.FormEvent) => {
    e.preventDefault();
    if (queuedPhotos.length === 0) {
      setErrorMessage('Select at least one photo to upload.');
      return;
    }

    setUploading(true);
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      let count = 0;
      for (let i = 0; i < queuedPhotos.length; i++) {
        const q = queuedPhotos[i];
        const finalUrl = isSupabaseConfigured
          ? await uploadFileToStorage(q.blob, `${q.title}.jpg`, 'photos')
          : q.previewUrl;

        const created = await createMediaItem({
          title: q.title.trim() || 'Untitled Photograph',
          type: 'photo',
          category: photoCategory,
          clientName: photoClient.trim(),
          caption: photoCaption.trim(),
          url: finalUrl,
          exif: photoExif.trim() || undefined,
          aspectRatio: q.aspectRatio,
          featured: photoFeatured,
          isHeroCover: photoHeroCover && i === 0,
        });
        onItemCreated(created);
        count++;
      }

      setQueuedPhotos([]);
      setPhotoCaption('');
      setPhotoExif('');
      setPhotoHeroCover(false);
      setStatusMessage(
        `Published ${count} photograph${count === 1 ? '' : 's'} to ${photoCategory}.`
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Upload failed. Please try again.'
      );
    } finally {
      setUploading(false);
    }
  };

  const handlePublishVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);

    if (!videoTitle.trim()) {
      setErrorMessage('Please enter a title for your video.');
      return;
    }

    setUploading(true);
    try {
      let finalVideoUrl = '';
      let videoSource: MediaItem['videoSource'] = 'upload';
      let autoThumb: string | null = null;

      if (videoSourceMode === 'link') {
        const parsed = parseVideoUrl(videoUrl);
        if (parsed.source === 'upload' && !videoUrl.trim().endsWith('.mp4')) {
          throw new Error(
            'Paste a valid YouTube, Vimeo, or direct .mp4 video URL.'
          );
        }
        finalVideoUrl = videoUrl.trim();
        videoSource = parsed.source;
        autoThumb = parsed.thumbnailUrl;
      } else {
        if (!videoMp4File) {
          throw new Error('Choose a short MP4 video file to upload.');
        }
        finalVideoUrl = await uploadFileToStorage(
          videoMp4File,
          videoMp4File.name,
          'videos'
        );
        videoSource = 'upload';
      }

      let finalThumbUrl = videoThumbUrl.trim() || autoThumb || defaultHeroUrl;
      if (videoThumbFile) {
        const compressed = await compressImageFile(videoThumbFile, 1280, 0.8);
        finalThumbUrl = isSupabaseConfigured
          ? await uploadFileToStorage(
              compressed.blob,
              videoThumbFile.name,
              'thumbnails'
            )
          : compressed.dataUrl;
      }

      const created = await createMediaItem({
        title: videoTitle.trim(),
        type: 'video',
        category: videoCategory,
        clientName: videoClient.trim(),
        caption: videoCaption.trim(),
        url: finalVideoUrl,
        thumbnailUrl: finalThumbUrl,
        videoSource,
        duration: videoDuration.trim() || undefined,
        aspectRatio: 'wide',
        featured: videoFeatured,
      });

      onItemCreated(created);
      setVideoTitle('');
      setVideoUrl('');
      setVideoClient('');
      setVideoDuration('');
      setVideoCaption('');
      setVideoMp4File(null);
      setVideoThumbUrl('');
      setVideoThumbFile(null);
      setStatusMessage(`Published video "${created.title}" to the showcase.`);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Failed to publish video.'
      );
    } finally {
      setUploading(false);
    }
  };

  const parsedPreview = parseVideoUrl(videoUrl);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#1E1E21] pb-6">
        <div>
          <h2 className="font-display text-3xl sm:text-4xl text-[#F4F2EE]">
            Upload Media
          </h2>
          <p className="mt-1 text-sm text-[#A19E98]">
            {isSupabaseConfigured
              ? 'Uploading directly to Supabase Storage (portfolio-media bucket).'
              : 'Demo Mode: Photos auto-compress locally. Connect Supabase for permanent cloud uploads.'}
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#101012] border border-[#222226] self-start">
          <button
            type="button"
            onClick={() => {
              setMode('photo');
              setErrorMessage(null);
              setStatusMessage(null);
            }}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              mode === 'photo'
                ? 'bg-[#D4AF6A] text-[#0A0908]'
                : 'text-[#A19E98] hover:text-[#F4F2EE]'
            }`}
          >
            <ImagePlus className="w-3.5 h-3.5" />
            Upload Photos
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('video');
              setErrorMessage(null);
              setStatusMessage(null);
            }}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              mode === 'video'
                ? 'bg-[#D4AF6A] text-[#0A0908]'
                : 'text-[#A19E98] hover:text-[#F4F2EE]'
            }`}
          >
            <Film className="w-3.5 h-3.5" />
            Publish Video
          </button>
        </div>
      </div>

      {statusMessage && (
        <div className="flex items-center gap-2.5 p-4 border border-[#D4AF6A]/40 bg-[#12110E] text-sm text-[#F4F2EE]">
          <Check className="w-4 h-4 text-[#D4AF6A] shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="p-4 border border-rose-500/40 bg-rose-950/20 text-sm text-rose-300"
        >
          {errorMessage}
        </div>
      )}

      {mode === 'photo' ? (
        <form onSubmit={handlePublishPhotos} className="space-y-6">
          {/* Drag & Drop / Phone Gallery Area */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              void handlePhotoFiles(e.dataTransfer.files);
            }}
            className={`border border-dashed p-8 sm:p-12 text-center transition-colors ${
              isDragging
                ? 'border-[#D4AF6A] bg-[#14120D]'
                : 'border-[#323236] bg-[#0D0D0F] hover:border-[#525258]'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => void handlePhotoFiles(e.target.files)}
            />
            <Upload className="w-7 h-7 mx-auto text-[#D4AF6A] mb-3" strokeWidth={1.5} />
            <p className="text-base text-[#F4F2EE] font-medium">
              {compressing
                ? 'Optimizing & compressing selected images...'
                : 'Drag and drop photos here, or pick from phone / desktop'}
            </p>
            <p className="mt-1.5 text-xs text-[#8E8A82]">
              Multi-select supported · Auto-compressed to max 1600px JPEG for
              fast loading on mobile networks.
            </p>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-5 px-5 py-2.5 text-xs font-semibold border border-[#343438] text-[#F4F2EE] hover:border-[#D4AF6A] hover:text-[#D4AF6A] transition-colors cursor-pointer"
            >
              Choose Photos
            </button>
          </div>

          {/* Selected Photo Previews */}
          {queuedPhotos.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-[#A19E98]">
                <span>{queuedPhotos.length} photo(s) ready to publish</span>
                <button
                  type="button"
                  onClick={() => setQueuedPhotos([])}
                  className="hover:text-rose-400 cursor-pointer"
                >
                  Clear all
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {queuedPhotos.map((q) => (
                  <div
                    key={q.id}
                    className="border border-[#222226] bg-[#0D0D0F] p-3 flex flex-col gap-3"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden bg-black">
                      <img
                        src={q.previewUrl}
                        alt={q.title}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setQueuedPhotos((prev) =>
                            prev.filter((item) => item.id !== q.id)
                          )
                        }
                        aria-label={`Remove ${q.title}`}
                        className="absolute top-2 right-2 w-8 h-8 flex items-center justify-center bg-black/75 text-[#F4F2EE] hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div>
                      <input
                        type="text"
                        value={q.title}
                        onChange={(e) =>
                          setQueuedPhotos((prev) =>
                            prev.map((item) =>
                              item.id === q.id
                                ? { ...item, title: e.target.value }
                                : item
                            )
                          )
                        }
                        placeholder="Photo title"
                        className="w-full px-3 py-2 text-xs bg-[#09090B] border border-[#242427] text-[#F4F2EE] focus:outline-none focus:border-[#D4AF6A]"
                      />
                      <div className="mt-2 flex items-center justify-between text-[11px] font-mono text-[#8E8A82] tabular-nums">
                        <span>{q.aspectRatio}</span>
                        <span>
                          {formatBytes(q.originalBytes)} →{' '}
                          <span className="text-[#D4AF6A]">
                            {formatBytes(q.compressedBytes)}
                          </span>
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Metadata Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div>
              <label className="block text-xs text-[#A19E98] mb-2">
                Category / Album
              </label>
              <select
                value={photoCategory}
                onChange={(e) =>
                  setPhotoCategory(e.target.value as MediaCategory)
                }
                className="w-full px-4 py-3 text-sm bg-[#09090B] border border-[#26262A] text-[#F4F2EE] focus:outline-none focus:border-[#D4AF6A]"
              >
                {UPLOAD_CATEGORIES.filter((c) => c !== 'Video / Showreel').map(
                  (c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  )
                )}
              </select>
            </div>
            <div>
              <label className="block text-xs text-[#A19E98] mb-2">
                Client / Project Name
              </label>
              <input
                type="text"
                value={photoClient}
                onChange={(e) => setPhotoClient(e.target.value)}
                placeholder="e.g. Aung & May Wedding"
                className="w-full px-4 py-3 text-sm bg-[#09090B] border border-[#26262A] text-[#F4F2EE] placeholder:text-[#5F5D59] focus:outline-none focus:border-[#D4AF6A]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A19E98] mb-2">
                EXIF / Camera Note (Optional)
              </label>
              <input
                type="text"
                value={photoExif}
                onChange={(e) => setPhotoExif(e.target.value)}
                placeholder="35mm · f/1.4 · ISO 200"
                className="w-full px-4 py-3 text-sm bg-[#09090B] border border-[#26262A] text-[#F4F2EE] placeholder:text-[#5F5D59] focus:outline-none focus:border-[#D4AF6A]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#A19E98] mb-2">
              Shared Caption (Optional)
            </label>
            <textarea
              rows={2}
              value={photoCaption}
              onChange={(e) => setPhotoCaption(e.target.value)}
              placeholder="Story behind this shoot or lighting note..."
              className="w-full px-4 py-3 text-sm bg-[#09090B] border border-[#26262A] text-[#F4F2EE] placeholder:text-[#5F5D59] focus:outline-none focus:border-[#D4AF6A]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm text-[#D8D4CD]">
            <label className="inline-flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={photoFeatured}
                onChange={(e) => setPhotoFeatured(e.target.checked)}
                className="accent-[#D4AF6A] w-4 h-4"
              />
              <span>Mark as Featured work</span>
            </label>
            <label className="inline-flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={photoHeroCover}
                onChange={(e) => setPhotoHeroCover(e.target.checked)}
                className="accent-[#D4AF6A] w-4 h-4"
              />
              <span>Set first photo as Homepage Hero Cover</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={uploading || compressing || queuedPhotos.length === 0}
            className="inline-flex items-center gap-2 px-7 py-3.5 text-sm font-semibold bg-[#D4AF6A] text-[#0A0908] hover:bg-[#E2C284] disabled:opacity-50 transition-colors cursor-pointer"
          >
            {uploading
              ? 'Uploading...'
              : `Publish ${queuedPhotos.length || ''} Photo${
                  queuedPhotos.length === 1 ? '' : 's'
                }`}
          </button>
        </form>
      ) : (
        <form onSubmit={handlePublishVideo} className="space-y-6">
          <div className="flex items-center gap-4 border-b border-[#1E1E21] pb-4 text-xs">
            <button
              type="button"
              onClick={() => setVideoSourceMode('link')}
              className={`inline-flex items-center gap-2 pb-2 border-b-2 transition-colors cursor-pointer ${
                videoSourceMode === 'link'
                  ? 'border-[#D4AF6A] text-[#F4F2EE]'
                  : 'border-transparent text-[#8E8A82] hover:text-[#F4F2EE]'
              }`}
            >
              <LinkIcon className="w-3.5 h-3.5" />
              YouTube / Vimeo Link (Recommended for 4K)
            </button>
            <button
              type="button"
              onClick={() => setVideoSourceMode('mp4')}
              className={`inline-flex items-center gap-2 pb-2 border-b-2 transition-colors cursor-pointer ${
                videoSourceMode === 'mp4'
                  ? 'border-[#D4AF6A] text-[#F4F2EE]'
                  : 'border-transparent text-[#8E8A82] hover:text-[#F4F2EE]'
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              Direct Short MP4 Upload
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs text-[#A19E98] mb-2">
                Video Title *
              </label>
              <input
                type="text"
                required
                value={videoTitle}
                onChange={(e) => setVideoTitle(e.target.value)}
                placeholder="e.g. Kyaw & Su Bagan Wedding Film"
                className="w-full px-4 py-3 text-sm bg-[#09090B] border border-[#26262A] text-[#F4F2EE] placeholder:text-[#5F5D59] focus:outline-none focus:border-[#D4AF6A]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A19E98] mb-2">
                Client / Project Name
              </label>
              <input
                type="text"
                value={videoClient}
                onChange={(e) => setVideoClient(e.target.value)}
                placeholder="e.g. Kyaw Zin & Su Myat"
                className="w-full px-4 py-3 text-sm bg-[#09090B] border border-[#26262A] text-[#F4F2EE] placeholder:text-[#5F5D59] focus:outline-none focus:border-[#D4AF6A]"
              />
            </div>
          </div>

          {videoSourceMode === 'link' ? (
            <div className="space-y-3">
              <label className="block text-xs text-[#A19E98]">
                YouTube or Vimeo URL *
              </label>
              <input
                type="url"
                required
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=... or https://vimeo.com/..."
                className="w-full px-4 py-3 text-sm bg-[#09090B] border border-[#26262A] text-[#F4F2EE] placeholder:text-[#5F5D59] focus:outline-none focus:border-[#D4AF6A]"
              />
              {parsedPreview.source !== 'upload' && (
                <p className="text-xs text-[#D4AF6A]">
                  Detected{' '}
                  {parsedPreview.source === 'youtube' ? 'YouTube' : 'Vimeo'}{' '}
                  video ID: <span className="font-mono">{parsedPreview.videoId}</span>
                </p>
              )}
            </div>
          ) : (
            <div className="border border-dashed border-[#323236] bg-[#0D0D0F] p-6">
              <label className="block text-xs text-[#A19E98] mb-2">
                Select Short MP4 / WebM Clip
              </label>
              <input
                type="file"
                accept="video/mp4,video/webm"
                onChange={(e) => setVideoMp4File(e.target.files?.[0] || null)}
                className="block w-full text-xs text-[#A19E98] file:mr-4 file:py-2 file:px-4 file:border-0 file:bg-[#D4AF6A] file:text-[#0A0908] file:font-semibold file:cursor-pointer"
              />
              <p className="mt-2 text-xs text-[#8E8A82]">
                For full 4K films, YouTube/Vimeo embedding keeps the gallery
                instant and free.{' '}
                {!isSupabaseConfigured &&
                  'In Demo Mode, uploaded MP4 files play during the current browser session.'}
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div>
              <label className="block text-xs text-[#A19E98] mb-2">
                Category
              </label>
              <select
                value={videoCategory}
                onChange={(e) =>
                  setVideoCategory(e.target.value as MediaCategory)
                }
                className="w-full px-4 py-3 text-sm bg-[#09090B] border border-[#26262A] text-[#F4F2EE] focus:outline-none focus:border-[#D4AF6A]"
              >
                {UPLOAD_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-[#A19E98] mb-2">
                Duration (Optional)
              </label>
              <input
                type="text"
                value={videoDuration}
                onChange={(e) => setVideoDuration(e.target.value)}
                placeholder="e.g. 03:20"
                className="w-full px-4 py-3 text-sm bg-[#09090B] border border-[#26262A] text-[#F4F2EE] placeholder:text-[#5F5D59] focus:outline-none focus:border-[#D4AF6A]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A19E98] mb-2">
                Custom Thumbnail URL (Optional)
              </label>
              <input
                type="text"
                value={videoThumbUrl}
                onChange={(e) => setVideoThumbUrl(e.target.value)}
                placeholder="Auto-detected for YouTube"
                className="w-full px-4 py-3 text-sm bg-[#09090B] border border-[#26262A] text-[#F4F2EE] placeholder:text-[#5F5D59] focus:outline-none focus:border-[#D4AF6A]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#A19E98] mb-2">
              Or Upload Custom Poster Thumbnail
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setVideoThumbFile(e.target.files?.[0] || null)}
              className="block w-full text-xs text-[#A19E98] file:mr-4 file:py-2 file:px-4 file:border file:border-[#343438] file:bg-transparent file:text-[#F4F2EE] file:cursor-pointer"
            />
          </div>

          <div>
            <label className="block text-xs text-[#A19E98] mb-2">
              Description / Credits
            </label>
            <textarea
              rows={2}
              value={videoCaption}
              onChange={(e) => setVideoCaption(e.target.value)}
              placeholder="Camera gear, location, or film story..."
              className="w-full px-4 py-3 text-sm bg-[#09090B] border border-[#26262A] text-[#F4F2EE] placeholder:text-[#5F5D59] focus:outline-none focus:border-[#D4AF6A]"
            />
          </div>

          <label className="inline-flex items-center gap-2.5 text-sm text-[#D8D4CD] cursor-pointer">
            <input
              type="checkbox"
              checked={videoFeatured}
              onChange={(e) => setVideoFeatured(e.target.checked)}
              className="accent-[#D4AF6A] w-4 h-4"
            />
            <span>Feature in Showreel section</span>
          </label>

          <div>
            <button
              type="submit"
              disabled={uploading}
              className="inline-flex items-center gap-2 px-7 py-3.5 text-sm font-semibold bg-[#D4AF6A] text-[#0A0908] hover:bg-[#E2C284] disabled:opacity-50 transition-colors cursor-pointer"
            >
              {uploading ? 'Publishing...' : 'Publish Video'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
