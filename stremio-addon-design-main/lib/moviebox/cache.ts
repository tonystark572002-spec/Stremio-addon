/**
 * In-Memory Cache for MovieBox API Responses
 * Implements TTL-based expiration and size management
 */

import { CachedMetadata, CachedStreams, CacheStats } from './types';

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

class MovieBoxCache {
  private metadataCache: Map<string, CacheEntry<any>> = new Map();
  private streamCache: Map<string, CacheEntry<any>> = new Map();
  private maxCacheSize = 500; // max entries per cache type

  /**
   * Set metadata in cache with TTL (default 24 hours)
   */
  setMetadata(key: string, data: any, ttlHours: number = 24): void {
    const expiresAt = Date.now() + ttlHours * 60 * 60 * 1000;
    this.metadataCache.set(key, { data, expiresAt });

    // Prune oldest entries if cache is too large
    if (this.metadataCache.size > this.maxCacheSize) {
      this.pruneOldest(this.metadataCache);
    }
  }

  /**
   * Get metadata from cache (returns null if expired or not found)
   */
  getMetadata(key: string): any | null {
    const entry = this.metadataCache.get(key);
    if (!entry) return null;

    if (Date.now() > entry.expiresAt) {
      this.metadataCache.delete(key);
      return null;
    }

    return entry.data;
  }

  /**
   * Set streams in cache with TTL (default 4 hours)
   */
  setStreams(key: string, data: any, ttlHours: number = 4): void {
    const expiresAt = Date.now() + ttlHours * 60 * 60 * 1000;
    this.streamCache.set(key, { data, expiresAt });

    if (this.streamCache.size > this.maxCacheSize) {
      this.pruneOldest(this.streamCache);
    }
  }

  /**
   * Get streams from cache (returns null if expired or not found)
   */
  getStreams(key: string): any | null {
    const entry = this.streamCache.get(key);
    if (!entry) return null;

    if (Date.now() > entry.expiresAt) {
      this.streamCache.delete(key);
      return null;
    }

    return entry.data;
  }

  /**
   * Clear expired entries from both caches
   */
  clearExpired(): void {
    const now = Date.now();

    for (const [key, entry] of this.metadataCache.entries()) {
      if (now > entry.expiresAt) {
        this.metadataCache.delete(key);
      }
    }

    for (const [key, entry] of this.streamCache.entries()) {
      if (now > entry.expiresAt) {
        this.streamCache.delete(key);
      }
    }
  }

  /**
   * Get cache statistics
   */
  getStats(): CacheStats {
    this.clearExpired();

    let metadataSize = 0;
    let streamSize = 0;

    for (const entry of this.metadataCache.values()) {
      metadataSize += JSON.stringify(entry.data).length;
    }

    for (const entry of this.streamCache.values()) {
      streamSize += JSON.stringify(entry.data).length;
    }

    return {
      metadataSize,
      streamSize,
      totalSize: metadataSize + streamSize,
      entries: this.metadataCache.size + this.streamCache.size,
    };
  }

  /**
   * Clear all caches
   */
  clearAll(): void {
    this.metadataCache.clear();
    this.streamCache.clear();
  }

  /**
   * Clear metadata cache only
   */
  clearMetadata(): void {
    this.metadataCache.clear();
  }

  /**
   * Clear streams cache only
   */
  clearStreams(): void {
    this.streamCache.clear();
  }

  /**
   * Remove oldest entries when cache exceeds max size
   */
  private pruneOldest(cache: Map<string, CacheEntry<any>>): void {
    const entries = Array.from(cache.entries()).sort(
      (a, b) => a[1].expiresAt - b[1].expiresAt
    );

    // Remove oldest 10% of entries
    const toRemove = Math.ceil(entries.length * 0.1);
    for (let i = 0; i < toRemove; i++) {
      cache.delete(entries[i][0]);
    }
  }
}

// Singleton instance
export const movieBoxCache = new MovieBoxCache();
