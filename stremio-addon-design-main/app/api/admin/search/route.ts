/**
 * Admin Search Endpoint
 * Allows testing search functionality and viewing raw MovieBox results
 */

import { movieBoxClient } from '@/lib/moviebox/client';

// Demo search results for testing when MovieBox API is unavailable
const DEMO_RESULTS = [
  {
    id: 'moviebox_1',
    title: 'Inception',
    description: 'A mind-bending sci-fi thriller about dreams within dreams',
    image: 'https://images.unsplash.com/photo-1572177812156-58036aae439c?w=300&h=450&fit=crop',
    type: 'movie',
    year: 2010,
  },
  {
    id: 'moviebox_2',
    title: 'The Matrix',
    description: 'A classic cyberpunk action film',
    image: 'https://images.unsplash.com/photo-1574375927938-d5a98e8ffe85?w=300&h=450&fit=crop',
    type: 'movie',
    year: 1999,
  },
  {
    id: 'moviebox_3',
    title: 'Breaking Bad',
    description: 'An intense drama series about chemistry and crime',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=450&fit=crop',
    type: 'series',
    year: 2008,
  },
];

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');
    const pageStr = searchParams.get('page');
    const demoMode = searchParams.get('demo') === 'true';

    if (!query) {
      return Response.json(
        { error: 'Query parameter "q" is required' },
        { status: 400 }
      );
    }

    const page = pageStr ? parseInt(pageStr) : 1;

    let results;

    if (demoMode) {
      // Return demo data for testing
      results = DEMO_RESULTS.filter(
        (r) =>
          r.title.toLowerCase().includes(query.toLowerCase()) ||
          r.description.toLowerCase().includes(query.toLowerCase())
      );
    } else {
      // Try to fetch from MovieBox API
      try {
        results = await movieBoxClient.search(query, page);
      } catch (apiError) {
        console.warn('[Admin] MovieBox API unavailable, using demo data:', apiError);
        // Fallback to demo data if MovieBox API fails
        results = DEMO_RESULTS.filter(
          (r) =>
            r.title.toLowerCase().includes(query.toLowerCase()) ||
            r.description.toLowerCase().includes(query.toLowerCase())
        );
      }
    }

    return Response.json({
      query,
      page,
      count: results.length,
      results: results.map((r: any) => ({
        id: r.id,
        name: r.title || r.name,
        posterUrl: r.image || r.posterUrl,
        type: r.type || 'movie',
        year: r.year,
        description: r.description,
      })),
    });
  } catch (error) {
    console.error('[Admin] Search error:', error);

    return Response.json(
      {
        error: error instanceof Error ? error.message : 'Search failed',
        suggestion: 'Try adding ?demo=true to use demo data',
      },
      { status: 500 }
    );
  }
}
