/**
 * Stremio Addon Protocol Types
 * Complete specification for Stremio addon responses
 */

export interface StremioManifest {
  id: string;
  version: string;
  name: string;
  description: string;
  logo: string;
  contactEmail?: string;
  behaviorHints?: {
    configurable: boolean;
    configurationRequired: boolean;
  };
  catalogs: StremioApiCatalog[];
  resources: StremioResource[];
  types: string[];
  idPrefixes?: string[];
}

export interface StremioApiCatalog {
  type: string;
  id: string;
  name: string;
  genres?: string[];
  extra?: StremioExtra[];
  extraSupported?: string[];
}

export interface StremioExtra {
  name: string;
  isRequired?: boolean;
}

export interface StremioResource {
  name: string;
  types: string[];
  idPrefixes?: string[];
}

export interface StremioCatalogResponse {
  metas: StremioMeta[];
}

export interface StremioMeta {
  id: string;
  type: string;
  name: string;
  poster: string;
  posterShape?: 'landscape' | 'portrait' | 'square';
  background?: string;
  logo?: string;
  description?: string;
  releaseInfo?: string;
  year?: number;
  rating?: number;
  imdbRating?: number;
  genres?: string[];
  director?: string[];
  cast?: string[];
  dvdRelease?: number;
  releaseDate?: number;
  trailer?: string;
  links?: StremioLink[];
  trailerStreams?: StremioStream[];
  inTheaters?: boolean;
  watched?: boolean;
  popularity?: number;
  certifications?: string[];
  runtime?: string;
  language?: string;
  country?: string;
  awards?: string[];
  website?: string;
  isTop?: boolean;
  videos?: StremioVideo[];
}

export interface StremioVideo {
  id: string;
  title: string;
  season: number;
  episode: number;
  released?: string;
  thumbnail?: string;
  overview?: string;
}

export interface StremioLink {
  category: string;
  title: string;
  url: string;
}

export interface StremioMetaResponse {
  meta: StremioMeta;
}

export interface StremioStream {
  url: string;
  title?: string;
  quality?: string;
  type?: string;
  thumbnail?: string;
  subtitles?: StremioSubtitle[];
  externalUrl?: string;
  behaviorHints?: {
    bingeGroup?: string;
    default?: boolean;
  };
}

export interface StremioSubtitle {
  url: string;
  lang: string;
  mimeType?: string;
}

export interface StremioStreamsResponse {
  streams: StremioStream[];
}

export interface StremioAddonRequest {
  type: string;
  id: string;
  extra?: Record<string, string>;
}

export type StremioResourceType =
  | 'catalog'
  | 'meta'
  | 'stream'
  | 'subtitles'
  | 'addon_catalog';

export interface StremioRequest {
  resource: StremioResourceType;
  type: string;
  id: string;
  extra?: Record<string, string>;
}
