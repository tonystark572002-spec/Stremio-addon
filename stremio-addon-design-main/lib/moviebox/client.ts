/**
 * MovieBox API Client
 * Handles all communication with MovieBox CloudStream3 provider
 */

import axios, { AxiosInstance } from 'axios';
import { movieBoxCache } from './cache';
import {
  buildAuthenticatedParams,
  generateClientToken,
  getMovieBoxHeaders,
} from './auth';
import {
  MovieBoxApiResponse,
  MovieBoxDetailed,
  MovieBoxEpisodeLoad,
  MovieBoxLoadResponse,
  MovieBoxMetadata,
  MovieBoxSearchResult,
  MovieBoxStream,
  MovieBoxSubtitle,
} from './types';

const MOVIEBOX_BASE_URL = 'https://moviebox.fun/api';
const REQUEST_TIMEOUT = 15000;

export class MovieBoxClient {
  private axiosInstance: AxiosInstance;

  constructor() {
    this.axiosInstance = axios.create({
      baseURL: MOVIEBOX_BASE_URL,
      timeout: REQUEST_TIMEOUT,
      headers: getMovieBoxHeaders(),
    });

    // Add request interceptor for authentication
    this.axiosInstance.interceptors.request.use((config) => {
    config.headers.set(
        'X-Client-Token',
          generateClientToken()
          );
      return config;
    });

    // Add response interceptor for error handling
    this.axiosInstance.interceptors.response.use(
      (response) => response,
      (error) => {
        console.error('[MovieBox] API Error:', {
          status: error.response?.status,
          statusText: error.response?.statusText,
          data: error.response?.data,
        });
        throw error;
      }
    );
  }

  /**
   * Search for movies/series
   */
  async search(keyword: string, page: number = 1): Promise<MovieBoxSearchResult[]> {
    const cacheKey = `search:${keyword}:${page}`;
    const cached = movieBoxCache.getMetadata(cacheKey);
    if (cached) return cached;

    try {
      const params = buildAuthenticatedParams({
        keyword,
        page,
        pageSize: 20,
      });

      const response = await this.axiosInstance.get<MovieBoxApiResponse>(
        '/search',
        { params }
      );

      const results = this.parseSearchResults(response.data);
      movieBoxCache.setMetadata(cacheKey, results, 12); // 12 hour cache
      return results;
    } catch (error) {
      console.error('[MovieBox] Search failed:', error);
      return [];
    }
  }

  /**
   * Get detailed metadata for a movie/series
   */
  async getMetadata(id: string): Promise<MovieBoxMetadata | null> {
    const cacheKey = `metadata:${id}`;
    const cached = movieBoxCache.getMetadata(cacheKey);
    if (cached) return cached;

    try {
      const params = buildAuthenticatedParams({
        id,
      });

      const response = await this.axiosInstance.get<MovieBoxApiResponse>(
        '/detail',
        { params }
      );

      const metadata = this.parseMetadata(response.data, id);
      if (metadata) {
        movieBoxCache.setMetadata(cacheKey, metadata, 24); // 24 hour cache
      }
      return metadata;
    } catch (error) {
      console.error('[MovieBox] Metadata fetch failed:', error);
      return null;
    }
  }

  /**
   * Get streams for a movie
   */
  async getMovieStreams(id: string): Promise<MovieBoxStream[]> {
    const cacheKey = `streams:movie:${id}`;
    const cached = movieBoxCache.getStreams(cacheKey);
    if (cached) return cached;

    try {
      const params = buildAuthenticatedParams({
        id,
        type: 'movie',
      });

      const response = await this.axiosInstance.get<MovieBoxApiResponse>(
        '/load',
        { params }
      );

      const streams = this.parseStreams(response.data);
      movieBoxCache.setStreams(cacheKey, streams, 4); // 4 hour cache
      return streams;
    } catch (error) {
      console.error('[MovieBox] Movie streams fetch failed:', error);
      return [];
    }
  }

  /**
   * Get streams for an episode
   */
  async getEpisodeStreams(
    id: string,
    season: number,
    episode: number
  ): Promise<MovieBoxStream[]> {
    const cacheKey = `streams:episode:${id}:${season}:${episode}`;
    const cached = movieBoxCache.getStreams(cacheKey);
    if (cached) return cached;

    try {
      const params = buildAuthenticatedParams({
        id,
        season,
        episode,
        type: 'series',
      });

      const response = await this.axiosInstance.get<MovieBoxApiResponse>(
        '/load',
        { params }
      );

      const streams = this.parseStreams(response.data);
      movieBoxCache.setStreams(cacheKey, streams, 4); // 4 hour cache
      return streams;
    } catch (error) {
      console.error('[MovieBox] Episode streams fetch failed:', error);
      return [];
    }
  }

  /**
   * Parse search results from API response
   */
  private parseSearchResults(response: MovieBoxApiResponse): MovieBoxSearchResult[] {
    const data = response.data || [];
    if (!Array.isArray(data)) return [];

    return data
      .map((item: any): MovieBoxSearchResult => ({
          id: item.id || item.boxId || '',
              name: item.name || item.title || '',
                  posterUrl: item.posterUrl || item.poster || '',
                      type: item.type === '1' ? 'series' : 'movie',
                          year: parseInt(item.year) || undefined,
                              rating: parseFloat(item.imdbScore || item.rating) || undefined,
                                  quality: item.quality,
                                    }))
                                      .filter((item) => item.id && item.name);
  }

  /**
   * Parse metadata from API response
   */
  private parseMetadata(
    response: MovieBoxApiResponse,
    id: string
  ): MovieBoxMetadata | null {
    const data = response.data as MovieBoxDetailed;
    if (!data) return null;

    const type = data.type === 'series' ? 'series' : 'movie';

    const metadata: MovieBoxMetadata = {
      id,
      name: data.name || '',
      posterUrl: data.posterUrl || '',
      backgroundPosterUrl: data.backgroundPosterUrl,
      plotText: data.plotText || data.description,
      year: data.year ? parseInt(data.year as any) : undefined,
      rating: data.rating ? parseFloat(data.rating as any) : undefined,
      ratingCount: data.ratingCount,
      duration: data.duration,
      genres: this.parseArray(data.genres),
      directors: this.parseArray(data.directors),
      actors: this.parseArray(data.actors),
      writers: this.parseArray(data.writers),
      type,
      status: data.status,
      nextAiringDate: data.nextAiringDate,
      nbEpisodes: data.nbEpisodes,
      totalSeasons: data.seasonCount || data.totalSeasons,
      seasons: this.parseSeason(data.seasons),
      recommendations: this.parseSearchResults({
        data: data.recommendations || [],
      }),
    };

    return metadata;
  }

  /**
   * Parse seasons from metadata
   */
  private parseSeason(seasons: any): any[] {
    if (!seasons) return [];
    if (!Array.isArray(seasons)) return [];

    return seasons.map((season: any) => ({
      season: season.season || 0,
      episodes: (season.episodes || []).map((ep: any) => ({
        id: ep.id || '',
        episode: ep.episode || 0,
        title: ep.title,
        plotText: ep.plotText,
        image: ep.image,
        airDate: ep.airDate,
        rating: ep.rating,
      })),
    }));
  }

  /**
   * Parse streams from API response
   */
  private parseStreams(response: MovieBoxApiResponse): MovieBoxStream[] {
    const data = response.data as MovieBoxLoadResponse;
    if (!data || !data.sources) return [];

    return (data.sources || [])
      .map((source: any) => ({
        name: source.name || 'Unknown',
        url: source.url || '',
        type: source.type || 'server',
        quality: source.quality,
        headers: source.headers,
        subtitles: (source.subtitles || [])
          .map((sub: any) => ({
            lang: sub.lang || 'unknown',
            url: sub.url || '',
            type: sub.type || 'srt',
            mimeType: sub.mimeType,
          }))
          .filter((sub:any) => sub.url),
      }))
      .filter((stream) => stream.url);
  }

  /**
   * Parse array fields that may be comma-separated strings or arrays
   */
  private parseArray(value: any): string[] {
    if (!value) return [];
    if (Array.isArray(value)) return value.filter((v) => v);
    if (typeof value === 'string') {
      return value.split(',').map((v) => v.trim()).filter((v) => v);
    }
    return [];
  }
}

// Singleton instance
export const movieBoxClient = new MovieBoxClient();
