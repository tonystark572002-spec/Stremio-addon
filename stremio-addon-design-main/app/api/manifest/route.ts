/**
 * Stremio Addon Manifest Endpoint
 * Returns addon capabilities and configuration
 */

import { getManifest } from '@/lib/stremio/manifest';

export async function GET(request: Request) {
  try {
    const { origin } = new URL(request.url);
    const manifest = getManifest(origin);

    return Response.json(manifest, {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Cache-Control': 'public, max-age=3600',
      },
    });
  } catch (error) {
    console.error('[API] Manifest error:', error);
    return Response.json(
      { error: 'Failed to generate manifest' },
      { status: 500 }
    );
  }
}

export async function OPTIONS() {
  return Response.json(null, {
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}
