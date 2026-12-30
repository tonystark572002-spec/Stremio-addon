import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Format bytes to human-readable size
 */
export function formatBytes(bytes: number, decimals: number = 2): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

/**
 * Format seconds to human-readable duration
 */
export function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  const parts = [];
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0) parts.push(`${minutes}m`);
  if (secs > 0) parts.push(`${secs}s`);
  return parts.join(' ') || '0s';
}

/**
 * Sanitize search query
 */
export function sanitizeQuery(query: string): string {
  return query.trim().replace(/[<>]/g, '').substring(0, 100);
}

/**
 * Parse quality string to numeric value
 */
export function parseQuality(quality: string): number {
  const qualityMap: Record<string, number> = {
    '4k': 2160,
    '1080p': 1080,
    '1080': 1080,
    '720p': 720,
    '720': 720,
    '480p': 480,
    '480': 480,
    '360p': 360,
    '360': 360,
    'hd': 1080,
    'sd': 480,
  };
  const normalized = quality.toLowerCase().trim();
  return qualityMap[normalized] || 0;
}

/**
 * Sort streams by quality preference
 */
export function sortStreamsByQuality(streams: any[]): any[] {
  return [...streams].sort((a, b) => {
    const qualityA = parseQuality(a.quality || '');
    const qualityB = parseQuality(b.quality || '');
    return qualityB - qualityA;
  });
}
