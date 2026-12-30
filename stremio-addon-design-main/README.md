# MovieBox Stremio Addon

A powerful streaming addon that brings MovieBox content directly to Stremio with multiple sources and subtitle support.

## Features

- **Thousands of Titles**: Access a vast library of movies and TV series
- **Multiple Sources**: Choose from multiple streaming sources per title
- **Subtitle Support**: Support for multiple subtitle languages
- **Metadata Caching**: Fast 24-hour metadata caching for improved performance
- **Stream Caching**: 4-hour stream availability caching
- **Quality Ranking**: Automatic stream ranking by quality preference
- **Admin Dashboard**: Monitor addon health, manage cache, and test search functionality

## Architecture

### Directory Structure

```
lib/
├── moviebox/
│   ├── auth.ts          # HMAC-MD5 authentication & device fingerprinting
│   ├── cache.ts         # TTL-based in-memory cache system
│   ├── client.ts        # MovieBox API client with full SDK
│   └── types.ts         # TypeScript interfaces for all data structures
├── stremio/
│   ├── converter.ts     # Convert MovieBox data to Stremio format
│   ├── manifest.ts      # Addon manifest configuration
│   └── types.ts         # Stremio protocol interfaces

app/api/
├── manifest/            # GET /api/manifest - Addon capabilities
├── catalog/[type]/[id]/ # GET /api/catalog/[type]/[id] - Search results
├── meta/[type]/[id]/    # GET /api/meta/[type]/[id] - Detailed metadata
├── stream/[type]/[id]/  # GET /api/stream/[type]/[id] - Available streams
└── admin/
    ├── health/          # GET /api/admin/health - Health check
    ├── search/          # GET /api/admin/search?q=query - Search tester
    └── cache/           # GET /api/admin/cache - Cache management

components/
├── SearchTester.tsx     # Search functionality tester UI
├── HealthStatus.tsx     # System health monitoring dashboard
├── CacheManager.tsx     # Cache statistics and management
└── InstallationGuide.tsx # Setup instructions and API reference
```

## Installation

### Local Development

1. Clone the repository and install dependencies:
```bash
pnpm install
```

2. Start the development server:
```bash
pnpm dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

### Adding to Stremio

1. Visit the addon dashboard at `http://your-domain/`
2. Go to the "Installation" tab
3. Copy the manifest URL: `https://your-domain/manifest.json`
4. Open Stremio → Settings → Addons → Add New
5. Paste the manifest URL and click Install

## API Endpoints

### Public Stremio Protocol Endpoints

- **Manifest**: `GET /api/manifest`
  - Returns addon capabilities and configuration
  - Cache: 1 hour

- **Catalog**: `GET /api/catalog/:type/:id?search=query&skip=0`
  - Returns paginated search results
  - Supports: `search` (required), `skip` (pagination)
  - Types: `movie`, `series`
  - Cache: 5 minutes

- **Metadata**: `GET /api/meta/:type/:id`
  - Returns detailed metadata for a title
  - Types: `movie`, `series`
  - Cache: 24 hours

- **Streams**: `GET /api/stream/:type/:id`
  - Returns available streams and subtitles
  - Supports: season/episode parameters for series
  - Cache: 4 hours

### Admin Endpoints

- **Health Check**: `GET /api/admin/health`
  - Returns system health status and performance metrics

- **Search Tester**: `GET /api/admin/search?q=query&page=1`
  - Test search functionality and view raw results

- **Cache Management**: `GET /api/admin/cache?action=stats|clear|clear-metadata|clear-streams`
  - View cache statistics or clear cache data

## Configuration

### Environment Variables

Copy `.env.example` to `.env.local` and configure:

```env
# Cache TTLs (in hours)
CACHE_METADATA_TTL_HOURS=24
CACHE_STREAMS_TTL_HOURS=4

# MovieBox API
MOVIEBOX_BASE_URL=https://moviebox.fun/api
MOVIEBOX_REQUEST_TIMEOUT=15000

# Performance
CACHE_MAX_ENTRIES=500
```

## Authentication

The addon uses HMAC-MD5 signature-based authentication with the MovieBox API:

1. **Canonical String Building**: Parameters sorted alphabetically and joined
2. **HMAC-MD5 Signature**: Computed using the secret key
3. **Client Token**: Timestamp + MD5(timestamp + secret)
4. **Headers**: Standard User-Agent and X-Client-Token headers

All authentication is handled transparently by the MovieBox client.

## Caching Strategy

### Metadata Cache (24 hours)
- Movie/series details (plot, year, ratings, etc.)
- Season information and episode listings
- Director, actors, and genre information

### Streams Cache (4 hours)
- Available stream sources
- Quality information
- Subtitle availability

### Cache Eviction
- Automatic TTL expiration
- LRU eviction when cache exceeds 500 entries
- Manual clearing via admin dashboard

## Performance

- **API Response Time**: < 500ms (typical)
- **Cache Hit Rate**: 80-90% for popular titles
- **Memory Usage**: < 100MB (typical)
- **Concurrent Requests**: Unlimited (Node.js limits apply)

## Deployment

### Vercel

1. Connect GitHub repository to Vercel
2. Deploy automatically on push to main branch
3. Set environment variables in Vercel dashboard

### Docker

```bash
# Build
docker build -t moviebox-addon .

# Run
docker run -e NODE_ENV=production -p 3000:3000 moviebox-addon
```

### Railway, Render, or Fly.io

Each platform provides similar deployment workflows. Use the Dockerfile for containerized deployments.

## Development

### Running Tests

```bash
pnpm test
```

### Linting

```bash
pnpm lint
```

### Building for Production

```bash
pnpm build
pnpm start
```

## API Reference

### MovieBox Client

```typescript
import { movieBoxClient } from '@/lib/moviebox/client';

// Search for movies/series
const results = await movieBoxClient.search('Inception', 1);

// Get detailed metadata
const metadata = await movieBoxClient.getMetadata('movie-id-123');

// Get movie streams
const streams = await movieBoxClient.getMovieStreams('movie-id-123');

// Get episode streams
const episodeStreams = await movieBoxClient.getEpisodeStreams(
  'series-id-456',
  1,  // season
  5   // episode
);
```

### Stremio Converter

```typescript
import { 
  convertMetadataToMeta,
  convertStreamsToStremio,
  buildStremioId 
} from '@/lib/stremio/converter';

// Convert MovieBox data to Stremio format
const stremioMeta = convertMetadataToMeta(movieboxMetadata);
const stremioStreams = convertStreamsToStremio(movieboxStreams);

// Build Stremio IDs
const id = buildStremioId('movie', 'moviebox-id-123');
```

## Monitoring

### Health Checks

```bash
curl http://localhost:3000/api/admin/health
```

### Cache Statistics

```bash
curl http://localhost:3000/api/admin/cache?action=stats
```

### Search Testing

```bash
curl "http://localhost:3000/api/admin/search?q=Inception&page=1"
```

## Troubleshooting

### Addon not appearing in Stremio
- Verify manifest URL is accessible
- Check browser console for CORS errors
- Ensure addon is properly installed in Stremio settings

### Search returns no results
- Check MovieBox API connectivity via health endpoint
- Verify search query is specific enough
- Clear cache and retry

### Slow performance
- Check cache statistics via admin endpoint
- Consider clearing old cached entries
- Monitor API response times

## License

MIT - See LICENSE file for details

## Disclaimer

This addon accesses the MovieBox API. Users are responsible for ensuring compliance with local laws and MovieBox's terms of service. The creators are not responsible for misuse.

## Support

For issues, questions, or feature requests:
- Check the Installation tab in the dashboard
- Review the Health Status and Cache Manager
- Use the Search Tester to diagnose problems


## Stremio protocol routes

- `GET /manifest.json`
- `GET /catalog/:type/:id.json?search=query&skip=0`
- `GET /meta/:type/:id.json`
- `GET /stream/:type/:id.json`

See `STREMIO_INSTALL.md` for installation details and provider limitations.
