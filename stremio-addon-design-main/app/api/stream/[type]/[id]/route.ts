/**
 * Stremio stream endpoint.
 */
import { movieBoxClient } from '@/lib/moviebox/client';
import { convertStreamsToStremio, parseStremioId } from '@/lib/stremio/converter';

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
      return Response.json({ streams: [] }, { headers });
    }

    const parsed = parseStremioId(id);
    if (!parsed.id || parsed.type !== type) {
      return Response.json({ streams: [] }, { headers });
    }

    let streams;
    if (type === 'movie') {
      streams = await movieBoxClient.getMovieStreams(parsed.id);
    } else {
      const season = parsed.season || 1;
      const episode = parsed.episode || 1;
      streams = await movieBoxClient.getEpisodeStreams(parsed.id, season, episode);
    }

    const metadata = await movieBoxClient.getMetadata(parsed.id);
    const converted = convertStreamsToStremio(streams || [], metadata || undefined);
    const qualityOrder = ['4K', '1080p', '720p', '480p', '360p', 'HD', 'SD', 'Unknown'];
    converted.sort((a, b) =>
      qualityOrder.indexOf(a.quality || 'Unknown') - qualityOrder.indexOf(b.quality || 'Unknown')
    );

    return Response.json({ streams: converted }, {
      headers: { ...headers, 'Cache-Control': 'public, max-age=180' },
    });
  } catch (error) {
    console.error('[API] Stream error:', error);
    return Response.json({ streams: [] }, { headers });
  }
}

export async function OPTIONS() {
  return new Response(null, { status: 204, headers });
}
