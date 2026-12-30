/**
 * Stremio catalog endpoint. Catalogs are intentionally search-driven because
 * the bundled provider client does not expose a verified popular/trending API.
 */
import { movieBoxClient } from '@/lib/moviebox/client';
import { convertSearchResultToMeta } from '@/lib/stremio/converter';

const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export async function GET(
  request: Request,
  { params }: { params: Promise<{ type: string; id: string }> }
) {
  try {
    const { type, id } = await params;
    if (!['movie', 'series'].includes(type) ||
        !['moviebox_movies', 'moviebox_series'].includes(id)) {
      return Response.json({ metas: [] }, { headers });
    }

    const url = new URL(request.url);
    const query = (url.searchParams.get('search') || '').trim();
    const skip = Math.max(0, Number.parseInt(url.searchParams.get('skip') || '0', 10) || 0);

    if (!query) {
      return Response.json({ metas: [] }, {
        headers: { ...headers, 'Cache-Control': 'public, max-age=60' },
      });
    }

    const page = Math.floor(skip / 20) + 1;
    const results = await movieBoxClient.search(query, page);
    const metas = results
      .filter((result) => result.type === type)
      .map(convertSearchResultToMeta);

    return Response.json({ metas }, {
      headers: { ...headers, 'Cache-Control': 'public, max-age=300' },
    });
  } catch (error) {
    console.error('[API] Catalog error:', error);
    return Response.json({ metas: [] }, { status: 200, headers });
  }
}

export async function OPTIONS() {
  return new Response(null, { status: 204, headers });
}
