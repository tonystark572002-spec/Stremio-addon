/**
 * Admin Cache Management Endpoint
 * Manage cache data and view statistics
 */

import { movieBoxCache } from '@/lib/moviebox/cache';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');

    if (action === 'stats') {
      const stats = movieBoxCache.getStats();
      return Response.json({
        timestamp: new Date().toISOString(),
        stats,
      });
    }

    if (action === 'clear') {
      movieBoxCache.clearAll();
      return Response.json({
        message: 'All caches cleared',
        timestamp: new Date().toISOString(),
      });
    }

    if (action === 'clear-metadata') {
      movieBoxCache.clearMetadata();
      return Response.json({
        message: 'Metadata cache cleared',
        timestamp: new Date().toISOString(),
      });
    }

    if (action === 'clear-streams') {
      movieBoxCache.clearStreams();
      return Response.json({
        message: 'Streams cache cleared',
        timestamp: new Date().toISOString(),
      });
    }

    // Default: return current stats
    const stats = movieBoxCache.getStats();
    return Response.json({
      timestamp: new Date().toISOString(),
      stats,
      availableActions: [
        'stats - get cache statistics',
        'clear - clear all caches',
        'clear-metadata - clear metadata cache only',
        'clear-streams - clear streams cache only',
      ],
    });
  } catch (error) {
    console.error('[Admin] Cache error:', error);

    return Response.json(
      {
        error: error instanceof Error ? error.message : 'Cache operation failed',
      },
      { status: 500 }
    );
  }
}
