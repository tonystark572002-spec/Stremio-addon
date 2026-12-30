/**
 * Stremio Addon Manifest
 * Search-based MovieBox catalog with protocol-compatible resources.
 */
import { StremioManifest } from './types';

export function getManifest(addonUrl: string): StremioManifest {
  const base = addonUrl.replace(/\/+$/, '');
  return {
    id: 'moviebox.stremio',
    version: '1.1.0',
    name: 'MovieBox',
    description: 'Search MovieBox movie and series listings and resolve available streams.',
    logo: `${base}/logo.png`,
    catalogs: [
      {
        type: 'movie',
        id: 'moviebox_movies',
        name: 'MovieBox Movies',
        extra: [{ name: 'search', isRequired: true }],
      },
      {
        type: 'series',
        id: 'moviebox_series',
        name: 'MovieBox Series',
        extra: [{ name: 'search', isRequired: true }],
      },
    ],
    resources: [
      { name: 'catalog', types: ['movie', 'series'], idPrefixes: ['moviebox:'] },
      { name: 'meta', types: ['movie', 'series'], idPrefixes: ['moviebox:'] },
      { name: 'stream', types: ['movie', 'series'], idPrefixes: ['moviebox:'] },
    ],
    types: ['movie', 'series'],
    idPrefixes: ['moviebox:'],
  };
}

export interface AddonConfig {
  cacheMetadataHours: number;
  cacheStreamsHours: number;
  maxSearchResults: number;
  defaultQuality: string;
  enableSubtitles: boolean;
}

export const defaultConfig: AddonConfig = {
  cacheMetadataHours: 24,
  cacheStreamsHours: 4,
  maxSearchResults: 50,
  defaultQuality: '1080p',
  enableSubtitles: true,
};
