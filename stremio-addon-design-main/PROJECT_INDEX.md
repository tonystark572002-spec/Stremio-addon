# MovieBox Stremio Addon - Project Index

Complete index of all files and their purposes in the MovieBox Stremio Addon project.

## Quick Links

- **Start Here**: [BUILD_COMPLETE.md](BUILD_COMPLETE.md)
- **Quick Setup**: [QUICKSTART.md](QUICKSTART.md)
- **Full Docs**: [README.md](README.md)
- **API Reference**: [API.md](API.md)
- **Deployment**: [DEPLOYMENT.md](DEPLOYMENT.md)

## Documentation Files

### Primary Documentation

| File | Purpose | Lines |
|------|---------|-------|
| [BUILD_COMPLETE.md](BUILD_COMPLETE.md) | Project completion summary and next steps | 375 |
| [README.md](README.md) | Main project documentation | 296 |
| [QUICKSTART.md](QUICKSTART.md) | 5-minute setup guide | 294 |
| [API.md](API.md) | Complete API reference with examples | 547 |
| [DEPLOYMENT.md](DEPLOYMENT.md) | 7 deployment method guides | 529 |

### Analysis & Planning

| File | Purpose | Lines |
|------|---------|-------|
| [IMPLEMENTATION_SUMMARY.md](IMPLEMENTATION_SUMMARY.md) | Technical implementation details | 343 |
| [MOVIEBOX_STREMIO_ANALYSIS.md](MOVIEBOX_STREMIO_ANALYSIS.md) | Architecture & API analysis | 2000+ |

### Configuration Files

| File | Purpose |
|------|---------|
| [.env.example](.env.example) | Environment variables template |
| [Dockerfile](Dockerfile) | Docker container configuration |
| [docker-compose.yml](docker-compose.yml) | Docker Compose multi-container setup |
| [package.json](package.json) | NPM dependencies and scripts |
| [tsconfig.json](tsconfig.json) | TypeScript configuration |
| [components.json](components.json) | shadcn/ui configuration |

---

## Source Code Files

### Application Structure

```
app/
├── layout.tsx                    # Root layout (47 lines)
├── page.tsx                      # Main dashboard (204 lines)
├── globals.css                   # Tailwind styles
└── api/
    ├── manifest/
    │   └── route.ts              # Addon manifest endpoint (39 lines)
    ├── catalog/
    │   └── [type]/[id]/route.ts  # Search/catalog endpoint (69 lines)
    ├── meta/
    │   └── [type]/[id]/route.ts  # Metadata endpoint (72 lines)
    ├── stream/
    │   └── [type]/[id]/route.ts  # Streams endpoint (112 lines)
    └── admin/
        ├── health/
        │   └── route.ts          # Health check (63 lines)
        ├── search/
        │   └── route.ts          # Search testing (42 lines)
        └── cache/
            └── route.ts          # Cache management (68 lines)
```

### Library Code

```
lib/
├── moviebox/
│   ├── auth.ts                   # Authentication (99 lines)
│   ├── client.ts                 # API client (302 lines)
│   ├── cache.ts                  # Caching system (157 lines)
│   └── types.ts                  # Type definitions (139 lines)
├── stremio/
│   ├── types.ts                  # Stremio types (133 lines)
│   ├── converter.ts              # Data conversion (219 lines)
│   └── manifest.ts               # Addon manifest (84 lines)
└── utils.ts                       # Utilities (65 lines added)
```

### Components

```
components/
├── SearchTester.tsx              # Search UI component (130 lines)
├── HealthStatus.tsx              # Health monitoring (115 lines)
├── CacheManager.tsx              # Cache management (155 lines)
├── InstallationGuide.tsx         # Installation instructions (114 lines)
└── ui/
    └── button.tsx                # shadcn button component (pre-installed)
```

---

## File Purposes & Responsibilities

### API Endpoints

#### `app/api/manifest/route.ts`
- Returns addon capabilities
- Used by Stremio to discover addon
- Cache: 1 hour
- All public, no auth required

#### `app/api/catalog/[type]/[id]/route.ts`
- Search for movies/series
- Returns paginated results
- Supports: `search` query, `skip` pagination
- Cache: 5 minutes

#### `app/api/meta/[type]/[id]/route.ts`
- Returns detailed metadata
- Info: plot, year, rating, genres, cast, runtime
- For movies and series
- Cache: 24 hours

#### `app/api/stream/[type]/[id]/route.ts`
- Returns available streams
- Includes subtitles
- Auto-ranks by quality
- For movies and series episodes
- Cache: 4 hours

#### `app/api/admin/health/route.ts`
- System health monitoring
- API response times
- Cache statistics
- Uptime tracking
- Real-time (no cache)

#### `app/api/admin/search/route.ts`
- Search testing tool
- Shows raw MovieBox results
- For debugging
- Real-time (no cache)

#### `app/api/admin/cache/route.ts`
- Cache statistics
- Manual cache clearing
- Cache size monitoring
- Real-time (no cache)

### Library Modules

#### `lib/moviebox/auth.ts`
- HMAC-MD5 signature generation
- Device fingerprinting
- Client token generation
- HTTP header configuration
- 99 lines

#### `lib/moviebox/client.ts`
- Main API client
- Search, metadata, streams methods
- Automatic caching
- Error handling
- Response parsing
- 302 lines

#### `lib/moviebox/cache.ts`
- In-memory caching
- TTL expiration
- LRU eviction
- Cache statistics
- Singleton pattern
- 157 lines

#### `lib/moviebox/types.ts`
- All TypeScript interfaces
- MovieBox data structures
- Search results, metadata, streams
- 139 lines

#### `lib/stremio/types.ts`
- Stremio protocol types
- Manifest, meta, streams
- Catalog and extra types
- 133 lines

#### `lib/stremio/converter.ts`
- MovieBox → Stremio conversion
- Search result conversion
- Metadata conversion
- Stream conversion
- Subtitle formatting
- Language normalization
- 219 lines

#### `lib/stremio/manifest.ts`
- Addon manifest generation
- Configuration options
- Catalog definitions
- 84 lines

### UI Components

#### `components/SearchTester.tsx`
- Real-time search interface
- Displays results as grid
- Movie/series filtering
- Pagination support
- Image display
- 130 lines

#### `components/HealthStatus.tsx`
- System health display
- Real-time monitoring
- API response times
- Cache statistics
- 115 lines

#### `components/CacheManager.tsx`
- Cache statistics
- Cache clearing buttons
- Size formatting
- Real-time updates
- 155 lines

#### `components/InstallationGuide.tsx`
- Installation instructions
- Copy-paste manifest URL
- Step-by-step setup
- API endpoint reference
- 114 lines

### Pages & Layouts

#### `app/layout.tsx`
- Root layout
- Fonts and global setup
- Toaster provider
- Metadata configuration
- 47 lines

#### `app/page.tsx`
- Main dashboard
- Tab-based navigation
- Home, search, health, cache, installation tabs
- 204 lines

---

## Code Statistics

### By Type

| Type | Count | Lines |
|------|-------|-------|
| TypeScript Components | 4 | 514 |
| API Routes | 7 | 465 |
| Library Modules | 8 | 1,097 |
| Documentation | 7 | 4,000+ |
| Config Files | 5 | - |
| **Total** | **31** | **6,000+** |

### By Purpose

| Purpose | Files | Lines |
|---------|-------|-------|
| API Integration | 12 | 960 |
| UI Components | 5 | 514 |
| Data Types | 3 | 272 |
| Documentation | 7 | 4,000+ |
| Configuration | 5 | - |

---

## Key Files by Function

### Authentication & API
- `lib/moviebox/auth.ts` - HMAC-MD5 signatures
- `lib/moviebox/client.ts` - Main API client

### Caching
- `lib/moviebox/cache.ts` - TTL-based cache

### Stremio Protocol
- `lib/stremio/types.ts` - Protocol types
- `lib/stremio/manifest.ts` - Addon manifest
- `lib/stremio/converter.ts` - Data conversion

### API Endpoints
- `app/api/manifest/route.ts` - Addon discovery
- `app/api/catalog/[type]/[id]/route.ts` - Search
- `app/api/meta/[type]/[id]/route.ts` - Metadata
- `app/api/stream/[type]/[id]/route.ts` - Streams
- `app/api/admin/*.ts` - Admin tools

### Dashboard UI
- `app/page.tsx` - Main dashboard
- `components/SearchTester.tsx` - Search UI
- `components/HealthStatus.tsx` - Health monitor
- `components/CacheManager.tsx` - Cache UI
- `components/InstallationGuide.tsx` - Setup guide

### Configuration
- `.env.example` - Environment template
- `Dockerfile` - Container config
- `docker-compose.yml` - Docker setup
- `package.json` - Dependencies
- `tsconfig.json` - TS config

---

## Reading Order (For Understanding the Project)

### Quick Understanding (30 minutes)
1. [BUILD_COMPLETE.md](BUILD_COMPLETE.md) - Overview
2. [QUICKSTART.md](QUICKSTART.md) - Setup
3. `app/page.tsx` - Dashboard code

### Full Understanding (2 hours)
1. [README.md](README.md) - Complete overview
2. [API.md](API.md) - API reference
3. `lib/moviebox/client.ts` - API client
4. `lib/stremio/converter.ts` - Stremio conversion
5. `app/api/stream/[type]/[id]/route.ts` - Stream endpoint

### Deep Dive (4+ hours)
1. [IMPLEMENTATION_SUMMARY.md](IMPLEMENTATION_SUMMARY.md)
2. [MOVIEBOX_STREMIO_ANALYSIS.md](MOVIEBOX_STREMIO_ANALYSIS.md)
3. All source code files in order
4. [DEPLOYMENT.md](DEPLOYMENT.md) - Deployment options

---

## Development Workflow

### To Add a Feature

1. **Understand Current Code**
   - Read relevant source files
   - Check `lib/moviebox/types.ts` for data structures
   - Review `app/api/` for endpoint patterns

2. **Implement Feature**
   - Add types if needed
   - Implement in appropriate file
   - Follow existing patterns

3. **Add Endpoint** (if needed)
   - Create `app/api/feature/route.ts`
   - Use existing endpoints as template
   - Add CORS headers

4. **Add UI** (if needed)
   - Create component in `components/`
   - Import in `app/page.tsx`
   - Add tab if needed

5. **Test**
   - Use `pnpm dev`
   - Test endpoint via curl
   - Test in dashboard

### To Deploy

1. Commit changes: `git add . && git commit -m "message"`
2. Push: `git push origin main`
3. Vercel auto-deploys OR
4. Docker: `docker-compose up`
5. VPS: Follow [DEPLOYMENT.md](DEPLOYMENT.md)

---

## Important Notes

### File Purposes
- **Documentation**: Start here to understand
- **Source Code**: Implementation details
- **Config Files**: Setup and deployment

### Key Concepts
- **API Endpoints**: RESTful, Stremio protocol
- **Caching**: TTL-based, auto-expiring
- **Conversion**: MovieBox ↔ Stremio formats
- **Authentication**: HMAC-MD5 signatures

### Dependencies
See `package.json` for complete list:
- Next.js 16 - Framework
- TypeScript - Language
- Tailwind CSS - Styling
- SWR - Data fetching
- Axios - HTTP client
- crypto-js - Authentication

---

## Getting Started

1. **New to Project?** → Read [BUILD_COMPLETE.md](BUILD_COMPLETE.md)
2. **Want to Deploy?** → Read [QUICKSTART.md](QUICKSTART.md)
3. **Need API Details?** → Read [API.md](API.md)
4. **Deploying to Server?** → Read [DEPLOYMENT.md](DEPLOYMENT.md)
5. **Understanding Code?** → Start with `lib/moviebox/client.ts`

---

## File Tree (Quick Reference)

```
.
├── Documentation/
│   ├── BUILD_COMPLETE.md           ← Start here
│   ├── QUICKSTART.md
│   ├── README.md
│   ├── API.md
│   ├── DEPLOYMENT.md
│   ├── IMPLEMENTATION_SUMMARY.md
│   └── MOVIEBOX_STREMIO_ANALYSIS.md
│
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── globals.css
│   └── api/
│       ├── manifest/
│       ├── catalog/[type]/[id]/
│       ├── meta/[type]/[id]/
│       ├── stream/[type]/[id]/
│       └── admin/ (health, search, cache)
│
├── lib/
│   ├── moviebox/
│   │   ├── auth.ts
│   │   ├── client.ts
│   │   ├── cache.ts
│   │   └── types.ts
│   ├── stremio/
│   │   ├── types.ts
│   │   ├── converter.ts
│   │   └── manifest.ts
│   └── utils.ts
│
├── components/
│   ├── SearchTester.tsx
│   ├── HealthStatus.tsx
│   ├── CacheManager.tsx
│   ├── InstallationGuide.tsx
│   └── ui/
│
├── Configuration/
│   ├── .env.example
│   ├── Dockerfile
│   ├── docker-compose.yml
│   ├── package.json
│   ├── tsconfig.json
│   └── components.json
```

---

## Summary

**Total Files**: 31+
**Total Lines**: 6,000+
**Documentation**: 4,000+ lines
**Source Code**: 2,000+ lines
**API Endpoints**: 9 (3 public, 6 admin)
**UI Components**: 5 (4 main, 1 page)
**Configuration Files**: 5

**Status**: Complete and production-ready.

Start with [BUILD_COMPLETE.md](BUILD_COMPLETE.md) and follow the deployment instructions.
