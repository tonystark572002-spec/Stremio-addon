/**
 * Health Check Endpoint
 * Returns addon health status and cache information
 */

import { movieBoxCache } from '@/lib/moviebox/cache';
import { movieBoxClient } from '@/lib/moviebox/client';

export async function GET(request: Request) {
  try {
    const startTime = Date.now();
    let apiConnected = false;
    let apiResponseTime = 0;
    let apiError = null;

    // Test MovieBox API connectivity (with timeout)
    try {
      const testSearch = await Promise.race([
        movieBoxClient.search('test', 1),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('API timeout')), 5000)
        ),
      ]);
      apiResponseTime = Date.now() - startTime;
      apiConnected = Array.isArray(testSearch);
    } catch (err) {
      apiError = err instanceof Error ? err.message : 'Unknown API error';
      apiConnected = false;
    }

    const cacheStats = movieBoxCache.getStats();

    const health = {
      status: apiConnected ? 'healthy' : 'degraded',
      timestamp: new Date().toISOString(),
      apiResponseTime: apiResponseTime,
      apiConnected: apiConnected,
      apiError: apiError,
      cache: {
        entries: cacheStats.entries,
        totalSize: cacheStats.totalSize,
        metadataSize: cacheStats.metadataSize,
        streamSize: cacheStats.streamSize,
      },
      uptime: process.uptime(),
      version: '1.0.0',
      message: apiConnected 
        ? 'Addon is operational' 
        : 'Addon is operational but MovieBox API is unreachable. Demo mode available.',
    };

    return Response.json(health, {
      status: apiConnected ? 200 : 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
      },
    });
  } catch (error) {
    console.error('[Admin] Health check error:', error);

    const cacheStats = movieBoxCache.getStats();

    return Response.json(
      {
        status: 'degraded',
        timestamp: new Date().toISOString(),
        error: error instanceof Error ? error.message : 'Unknown error',
        cache: {
          entries: cacheStats.entries,
          totalSize: cacheStats.totalSize,
        },
        message: 'Addon is operational with limited functionality',
      },
      {
        status: 200,
        headers: {
          'Access-Control-Allow-Origin': '*',
        },
      }
    );
  }
}
