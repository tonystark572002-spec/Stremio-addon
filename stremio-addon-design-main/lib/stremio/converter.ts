/**
 * Converts provider data into Stremio protocol objects.
 */
import {
  MovieBoxMetadata,
  MovieBoxSearchResult,
  MovieBoxStream,
  MovieBoxSubtitle,
} from '../moviebox/types';
import { StremioMeta, StremioStream, StremioSubtitle } from './types';

const ADDON_ID_PREFIX = 'moviebox';

export function convertSearchResultToMeta(result: MovieBoxSearchResult): StremioMeta {
  return {
    id: buildStremioId(result.type, result.id),
    type: result.type,
    name: result.name,
    poster: result.posterUrl || '',
    posterShape: 'portrait',
    year: result.year,
    rating: result.rating,
    releaseInfo: result.year?.toString(),
  };
}

export function convertMetadataToMeta(metadata: MovieBoxMetadata): StremioMeta {
  const meta: StremioMeta = {
    id: buildStremioId(metadata.type, metadata.id),
    type: metadata.type,
    name: metadata.name,
    poster: metadata.posterUrl || '',
    posterShape: 'portrait',
    background: metadata.backgroundPosterUrl,
    description: metadata.plotText,
    year: metadata.year,
    rating: metadata.rating,
    genres: metadata.genres,
    director: metadata.directors,
    cast: metadata.actors,
    releaseInfo: metadata.year?.toString(),
    runtime: metadata.duration ? `${metadata.duration}m` : undefined,
  };

  if (metadata.type === 'series') {
    meta.videos = (metadata.seasons || []).flatMap((season) =>
      (season.episodes || []).map((episode) => ({
        id: `${ADDON_ID_PREFIX}:series:${metadata.id}:${season.season}:${episode.episode}`,
        title: episode.title || `Episode ${episode.episode}`,
        season: season.season,
        episode: episode.episode,
        released: episode.airDate ? new Date(episode.airDate * 1000).toISOString() : undefined,
        thumbnail: episode.image,
        overview: episode.plotText,
      }))
    );
    if (metadata.totalSeasons) {
      meta.releaseInfo = `${metadata.year || 'Unknown'} · ${metadata.totalSeasons} seasons`;
    }
  }
  return meta;
}

export function convertStreamsToStremio(
  streams: MovieBoxStream[],
  metadata?: MovieBoxMetadata
): StremioStream[] {
  return (streams || [])
    .filter((stream) => isHttpUrl(stream.url))
    .map((stream) => {
      const quality = normalizeQuality(stream.quality);
      const subtitles = convertSubtitlesToStremio(stream.subtitles);
      return {
        url: stream.url,
        title: [stream.name, quality].filter(Boolean).join(' · '),
        quality,
        type: stream.type,
        subtitles,
        behaviorHints: {
          default: quality === '1080p' || quality === '720p',
          bingeGroup: metadata ? `${metadata.id}:group` : undefined,
        },
      };
    });
}

function normalizeQuality(value?: string): string {
  if (!value) return 'Unknown';
  const key = value.toLowerCase().trim();
  const map: Record<string, string> = {
    '2160': '4K', '2160p': '4K', '4k': '4K',
    '1080': '1080p', '1080p': '1080p',
    '720': '720p', '720p': '720p',
    '480': '480p', '480p': '480p',
    '360': '360p', '360p': '360p',
    'hd': 'HD', 'sd': 'SD', 'full hd': '1080p',
  };
  return map[key] || value;
}

function convertSubtitlesToStremio(subtitles?: MovieBoxSubtitle[]): StremioSubtitle[] {
  return (subtitles || [])
    .filter((sub) => isHttpUrl(sub.url) && Boolean(sub.lang))
    .map((sub) => ({
      url: sub.url,
      lang: normalizeLanguage(sub.lang),
      mimeType: sub.mimeType || getMimeType(sub.type),
    }));
}

function getMimeType(type?: string): string {
  const map: Record<string, string> = {
    srt: 'application/x-subrip',
    vtt: 'text/vtt',
    ass: 'text/x-ssa',
    ssa: 'text/x-ssa',
  };
  return map[type?.toLowerCase() || ''] || 'application/x-subrip';
}

function normalizeLanguage(lang: string): string {
  const map: Record<string, string> = {
    en: 'eng', english: 'eng', es: 'spa', spanish: 'spa',
    fr: 'fra', french: 'fra', de: 'deu', german: 'deu',
    it: 'ita', italian: 'ita', pt: 'por', 'pt-br': 'por',
    ru: 'rus', russian: 'rus', ja: 'jpn', japanese: 'jpn',
    zh: 'zho', ko: 'kor', korean: 'kor', hi: 'hin', hindi: 'hin',
    ar: 'ara', tr: 'tur', pl: 'pol',
  };
  const key = lang.toLowerCase().trim();
  return map[key] || key;
}

function isHttpUrl(value?: string): boolean {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export function extractMovieBoxId(stremioId: string): string {
  const parsed = parseStremioId(stremioId);
  return parsed.id;
}

export function parseStremioId(stremioId: string): {
  type: 'movie' | 'series';
  id: string;
  season?: number;
  episode?: number;
} {
  const parts = (stremioId || '').split(':');
  if (parts[0] === ADDON_ID_PREFIX && (parts[1] === 'movie' || parts[1] === 'series')) {
    return {
      type: parts[1],
      id: parts[2] || '',
      season: parts[3] ? Number(parts[3]) : undefined,
      episode: parts[4] ? Number(parts[4]) : undefined,
    };
  }
  return { type: 'movie', id: stremioId || '' };
}

export function buildStremioId(type: 'movie' | 'series', movieboxId: string): string {
  return `${ADDON_ID_PREFIX}:${type}:${movieboxId}`;
}
