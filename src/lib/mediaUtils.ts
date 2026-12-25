import type { VideoSourceType } from '../types/portfolio';

export interface ParsedVideoUrl {
  source: VideoSourceType;
  embedUrl: string | null;
  thumbnailUrl: string | null;
  videoId: string | null;
}

/**
 * Extracts embeddable URL and thumbnail preview for YouTube or Vimeo links.
 */
export function parseVideoUrl(rawUrl: string): ParsedVideoUrl {
  const url = rawUrl.trim();
  if (!url) {
    return { source: 'upload', embedUrl: null, thumbnailUrl: null, videoId: null };
  }

  // YouTube patterns: watch?v=, youtu.be/, embed/, shorts/
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
  );
  if (ytMatch?.[1]) {
    const id = ytMatch[1];
    return {
      source: 'youtube',
      videoId: id,
      embedUrl: `https://www.youtube.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`,
      thumbnailUrl: `https://img.youtube.com/vi/${id}/hqdefault.jpg`,
    };
  }

  // Vimeo patterns: vimeo.com/123456, player.vimeo.com/video/123456
  const vimeoMatch = url.match(/(?:vimeo\.com\/(?:video\/)?)(\d+)/);
  if (vimeoMatch?.[1]) {
    const id = vimeoMatch[1];
    return {
      source: 'vimeo',
      videoId: id,
      embedUrl: `https://player.vimeo.com/video/${id}?autoplay=1&title=0&byline=0&portrait=0`,
      thumbnailUrl: null,
    };
  }

  return { source: 'upload', embedUrl: url, thumbnailUrl: null, videoId: null };
}

export interface CompressedImageResult {
  blob: Blob;
  dataUrl: string;
  originalBytes: number;
  compressedBytes: number;
  width: number;
  height: number;
}

/**
 * Client-side auto-compression before uploading to Supabase Storage or Demo LocalStorage.
 * Resizes images larger than maxDimension and encodes as clean high-quality JPEG.
 */
export async function compressImageFile(
  file: File,
  maxDimension = 1600,
  quality = 0.82
): Promise<CompressedImageResult> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file format.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          if (width >= height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable for compression.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error('Could not generate compressed image blob.'));
              return;
            }
            resolve({
              blob,
              dataUrl,
              originalBytes: file.size,
              compressedBytes: blob.size,
              width,
              height,
            });
          },
          'image/jpeg',
          quality
        );
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatDisplayDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function detectAspectFromDimensions(
  width: number,
  height: number
): 'landscape' | 'portrait' | 'square' | 'wide' {
  const ratio = width / Math.max(height, 1);
  if (ratio >= 1.65) return 'wide';
  if (ratio >= 1.15) return 'landscape';
  if (ratio <= 0.85) return 'portrait';
  return 'square';
}

export function extractFirstName(fullName: string): string {
  const cleaned = fullName.trim();
  if (!cleaned) return 'Htet Aung';
  return cleaned.split(' ').slice(0, 2).join(' ');
}
