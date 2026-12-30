# MovieBox Stremio Addon - Quick Start Guide

Get the MovieBox Stremio Addon up and running in 5 minutes.

## Prerequisites

- Node.js 20+ and pnpm
- Stremio app installed on your device
- A public URL (for production deployment)

## Local Development (2 minutes)

1. **Clone and Install**:
```bash
git clone https://github.com/YOUR_USERNAME/moviebox-addon.git
cd moviebox-addon
pnpm install
```

2. **Start Development Server**:
```bash
pnpm dev
```

3. **Access Dashboard**:
   - Open http://localhost:3000 in your browser
   - You'll see the MovieBox addon dashboard

4. **Test API Endpoints**:
```bash
# Test manifest
curl http://localhost:3000/manifest.json | jq

# Test health check
curl http://localhost:3000/api/admin/health | jq

# Test search
curl "http://localhost:3000/api/admin/search?q=Inception" | jq
```

## Deploy to Vercel (3 minutes)

1. **Push to GitHub**:
```bash
git add .
git commit -m "Deploy MovieBox addon"
git push origin main
```

2. **Import to Vercel**:
   - Visit https://vercel.com/new
   - Import your GitHub repository
   - Click "Deploy"

3. **Get Your URL**:
   - Vercel provides: `https://your-project.vercel.app`
   - Manifest URL: `https://your-project.vercel.app/manifest.json`

## Add to Stremio (1 minute)

1. **Copy Manifest URL**:
   - Development: `http://localhost:3000/manifest.json`
   - Production: `https://your-project.vercel.app/manifest.json`

2. **Open Stremio**:
   - Click Settings (gear icon)
   - Go to Addons
   - Click the "+" button

3. **Paste URL**:
   - Paste the manifest URL
   - Click Install
   - The addon appears in your library

4. **Start Watching**:
   - Search for a movie or series
   - Click "Get streams"
   - Select a source and quality
   - Enjoy!

## Verify Installation

### Check Manifest
```bash
curl https://your-project.vercel.app/manifest.json | jq
```

### Check Health
```bash
curl https://your-project.vercel.app/api/admin/health | jq
```

### Test Search
```bash
curl "https://your-project.vercel.app/api/admin/search?q=test" | jq
```

## Environment Variables

No required environment variables for basic functionality. Optional:

```bash
# Cache configuration
CACHE_METADATA_TTL_HOURS=24
CACHE_STREAMS_TTL_HOURS=4

# MovieBox API
MOVIEBOX_BASE_URL=https://moviebox.fun/api
```

See `.env.example` for all available options.

## File Structure Overview

```
app/
├── layout.tsx              # Root layout with providers
├── page.tsx               # Dashboard home page
└── api/
    ├── manifest/          # Stremio manifest endpoint
    ├── catalog/           # Search endpoint
    ├── meta/              # Metadata endpoint
    ├── stream/            # Streams endpoint
    └── admin/             # Admin tools (health, search, cache)

lib/
├── moviebox/
│   ├── client.ts          # MovieBox API client
│   ├── auth.ts            # Authentication
│   ├── cache.ts           # Caching system
│   └── types.ts           # Type definitions
└── stremio/
    ├── converter.ts       # MovieBox → Stremio conversion
    ├── manifest.ts        # Addon manifest
    └── types.ts           # Stremio types

components/
├── SearchTester.tsx       # Search tool UI
├── HealthStatus.tsx       # Health monitoring
├── CacheManager.tsx       # Cache management
└── InstallationGuide.tsx  # Setup instructions
```

## Common Tasks

### Search for Content

**Endpoint**: `GET /api/admin/search?q=query&page=1`

```bash
curl "http://localhost:3000/api/admin/search?q=Inception" | jq
```

### Get Metadata

**Endpoint**: `GET /api/meta/:type/:id`

```bash
# Movie metadata
curl "http://localhost:3000/api/meta/movie/moviebox:movie:123" | jq

# Series metadata
curl "http://localhost:3000/api/meta/series/moviebox:series:456" | jq
```

### Get Streams

**Endpoint**: `GET /api/stream/:type/:id`

```bash
# Movie streams
curl "http://localhost:3000/api/stream/movie/moviebox:movie:123" | jq

# Series episode streams
curl "http://localhost:3000/api/stream/series/moviebox:series:456:1:5" | jq
```

### Monitor Cache

**Endpoint**: `GET /api/admin/cache?action=stats`

```bash
# View cache stats
curl "http://localhost:3000/api/admin/cache?action=stats" | jq

# Clear all cache
curl "http://localhost:3000/api/admin/cache?action=clear" | jq
```

## Troubleshooting

### Addon not showing up in Stremio

**Problem**: Added manifest URL but addon doesn't appear

**Solution**:
1. Check manifest URL is accessible: `curl http://your-url/manifest.json`
2. Ensure addon is installed in Settings → Addons
3. Restart Stremio
4. Try incognito/private mode browser

### Search returns no results

**Problem**: Search tester returns empty results

**Solution**:
1. Check MovieBox API is accessible
2. Test: `curl http://localhost:3000/api/admin/health`
3. Use simple search terms (e.g., "Inception" not "inCePtIoN")
4. Check cache: `curl http://localhost:3000/api/admin/cache?action=stats`

### Slow response times

**Problem**: Addon feels sluggish

**Solution**:
1. Check cache size: `/api/admin/cache?action=stats`
2. If cache is large, clear it: `/api/admin/cache?action=clear`
3. Check API response time: `/api/admin/health`
4. Consider increasing `CACHE_MAX_ENTRIES`

### Build fails on Vercel

**Problem**: Deployment stops with build error

**Solution**:
1. Check build logs in Vercel dashboard
2. Ensure `pnpm-lock.yaml` is committed
3. Run `pnpm build` locally to test
4. Check all imports are correct

## Performance Tips

1. **Cache Configuration**:
   - Metadata: 24 hours (rarely changes)
   - Streams: 4 hours (frequently updates)
   - Adjust in `.env` if needed

2. **Database Optimization**:
   - Addon uses in-memory cache (no database)
   - Cache auto-clears expired entries
   - Manual cache clearing available

3. **API Optimization**:
   - Results are filtered by type (movie/series)
   - Streams are ranked by quality
   - Pagination supported (20 results per page)

## Next Steps

1. **Customize**:
   - Edit dashboard styling in `app/page.tsx`
   - Modify cache TTL in `lib/moviebox/cache.ts`
   - Add features to `/api` routes

2. **Deploy**:
   - Connect your GitHub repo to Vercel
   - Add custom domain (optional)
   - Monitor health checks

3. **Share**:
   - Get manifest URL from your deployment
   - Share with friends (they add via Stremio)
   - Enjoy together!

## API Documentation

- **Full API Docs**: See `API.md`
- **Deployment Options**: See `DEPLOYMENT.md`
- **Architecture**: See `README.md`

## Support & Resources

- **Dashboard**: `http://localhost:3000` or your deployment URL
- **Admin Tools**: `/api/admin/health`, `/api/admin/search`, `/api/admin/cache`
- **Stremio Docs**: https://docs.stremio.com/
- **GitHub Issues**: Report problems in your repository

## Production Checklist

Before going live:

- [ ] Test all search queries work
- [ ] Verify streams are available and playable
- [ ] Check cache statistics are reasonable
- [ ] Enable HTTPS (automatic on Vercel)
- [ ] Monitor health endpoint regularly
- [ ] Set up error logging (optional)
- [ ] Share manifest URL with others

---

**Ready to stream?** Start with local development and deploy to Vercel!
