/**
 * Stremio metadata endpoint.
 */
import { movieBoxClient } from '@/lib/moviebox/client';
import { convertMetadataToMeta, parseStremioId } from '@/lib/stremio/converter';

const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ type: string; id: string }> }
) {
  try {
    const { type, id } = await params;
    if (type !== 'movie' && type !== 'series') {
      return Response.json({ meta: null }, { status: 404, headers });
    }

    const parsed = parseStremioId(id);
    if (!parsed.id || parsed.type !== type) {
      return Response.json({ meta: null }, { status: 404, headers });
    }

    const metadata = await movieBoxClient.getMetadata(parsed.id);
    if (!metadata) {
      return Response.json({ meta: null }, { status: 404, headers });
    }

    return Response.json({ meta: convertMetadataToMeta(metadata) }, {
      headers: { ...headers, 'Cache-Control': 'public, max-age=86400' },
    });
  } catch (error) {
    console.error('[API] Meta error:', error);
    return Response.json({ meta: null }, { status: 404, headers });
  }
}

export async function OPTIONS() {
  return new Response(null, { status: 204, headers });
}
