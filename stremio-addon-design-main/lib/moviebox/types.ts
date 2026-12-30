/**
 * MovieBox CloudStream3 Provider Types
 * Complete API specification for the MovieBox streaming provider
 */

export interface MovieBoxSearchResult {
  id: string;
  name: string;
  posterUrl: string;
  type: 'movie' | 'series';
  year?: number;
  rating?: number;
  quality?: string;
}

export interface MovieBoxMetadata {
  id: string;
  name: string;
  posterUrl: string;
  backgroundPosterUrl?: string;
  plotText?: string;
  year?: number;
  rating?: number;
  ratingCount?: number;
  duration?: number; // in minutes
  genres?: string[];
  directors?: string[];
  actors?: string[];
  writers?: string[];
  type: 'movie' | 'series';
  status?: string; // ongoing, completed
  nextAiringDate?: number; // unix timestamp
  nbEpisodes?: number;
  seasons?: MovieBoxSeason[];
  recommendations?: MovieBoxSearchResult[];
  totalSeasons?: number;
}

export interface MovieBoxSeason {
  season: number;
  episodes: MovieBoxEpisode[];
  posters?: MovieBoxSeasonPoster[];
}

export interface MovieBoxSeasonPoster {
  season: number;
  posters: string[];
}

export interface MovieBoxEpisode {
  id: string;
  episode: number;
  title?: string;
  plotText?: string;
  image?: string;
  airDate?: number; // unix timestamp
  rating?: number;
}

export interface MovieBoxStream {
  name: string;
  url: string;
  type: 'server' | 'torrent' | 'direct';
  quality?: string;
  headers?: Record<string, string>;
  subtitles?: MovieBoxSubtitle[];
}

export interface MovieBoxSubtitle {
  lang: string;
  url: string;
  type?: 'srt' | 'vtt' | 'ass' | 'ssa';
  mimeType?: string;
}

export interface MovieBoxLoadResponse {
  sources?: MovieBoxStream[];
  subtitles?: MovieBoxSubtitle[];
  tracks?: MovieBoxTrack[];
  headers?: Record<string, string>;
}

export interface MovieBoxTrack {
  name: string;
  url: string;
  type: 'subtitle' | 'audio';
  mimeType?: string;
  lang?: string;
}

export interface MovieBoxEpisodeLoad {
  id: string;
  season: number;
  episode: number;
  title?: string;
}

export interface MovieBoxApiResponse<T = any> {
  code?: number;
  msg?: string;
  data?: T;
  success?: boolean;
  error?: string;
}

export interface MovieBoxSearchRequest {
  keyword: string;
  page?: number;
  pageSize?: number;
}

export interface MovieBoxDetailed {
  id: string;
  name: string;
  type: 'movie' | 'series';
  seasonCount?: number;
  seasons?: MovieBoxSeason[];
  [key: string]: any;
}

export interface CachedMetadata {
  data: MovieBoxMetadata;
  timestamp: number;
  ttl: number;
}

export interface CachedStreams {
  data: MovieBoxStream[];
  timestamp: number;
  ttl: number;
}

export interface CacheStats {
  metadataSize: number;
  streamSize: number;
  totalSize: number;
  entries: number;
}
