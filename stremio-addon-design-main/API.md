# MovieBox Stremio Addon - API Documentation

Complete API reference for the MovieBox Stremio Addon.

## Table of Contents

1. [Stremio Protocol Endpoints](#stremio-protocol-endpoints)
2. [Admin Endpoints](#admin-endpoints)
3. [Response Formats](#response-formats)
4. [Error Handling](#error-handling)
5. [Rate Limiting](#rate-limiting)
6. [CORS](#cors)

---

## Stremio Protocol Endpoints

These endpoints implement the Stremio addon protocol. They must be accessible to Stremio clients.

### 1. Addon Manifest

**Endpoint**: `GET /api/manifest`

Returns the addon's capabilities, supported types, and configuration.

**Response (200 OK)**:
```json
{
  "id": "moviebox.stremio",
  "version": "1.0.0",
  "name": "MovieBox",
  "description": "Stream movies and TV series from MovieBox...",
  "logo": "http://your-domain.com/logo.png",
  "contactEmail": "support@example.com",
  "catalogs": [
    {
      "type": "movie",
      "id": "moviebox_movies",
      "name": "MovieBox Movies",
      "genres": ["action", "comedy", "drama", "horror", "romance", "thriller"],
      "extra": [
        {
          "name": "search",
          "isRequired": false
        }
      ]
    },
    {
      "type": "series",
      "id": "moviebox_series",
      "name": "MovieBox Series",
      "genres": ["action", "comedy", "drama", "horror", "romance", "thriller"],
      "extra": [
        {
          "name": "search",
          "isRequired": false
        }
      ]
    }
  ],
  "resources": [
    {
      "name": "catalog",
      "types": ["movie", "series"]
    },
    {
      "name": "meta",
      "types": ["movie", "series"]
    },
    {
      "name": "stream",
      "types": ["movie", "series"]
    },
    {
      "name": "subtitles",
      "types": ["movie", "series"]
    }
  ],
  "types": ["movie", "series"],
  "idPrefixes": ["moviebox"]
}
```

**Cache**: 1 hour (client-side)

**CORS**: Enabled

---

### 2. Catalog (Search)

**Endpoint**: `GET /api/catalog/:type/:id?search=query&skip=0`

Returns paginated search results for movies or series.

**Parameters**:
- `:type` (path) - `movie` or `series`
- `:id` (path) - Catalog ID (e.g., `moviebox_movies`)
- `search` (query, optional) - Search query string
- `skip` (query, optional) - Number of results to skip (default: 0)

**Example Request**:
```
GET /api/catalog/movie/moviebox_movies?search=Inception&skip=0
```

**Response (200 OK)**:
```json
{
  "metas": [
    {
      "id": "moviebox:movie:movie-123",
      "type": "movie",
      "name": "Inception",
      "poster": "https://...",
      "posterShape": "portrait",
      "year": 2010,
      "rating": 8.8,
      "releaseInfo": "2010"
    },
    {
      "id": "moviebox:movie:movie-456",
      "type": "movie",
      "name": "Inception: The Dream Within",
      "poster": "https://...",
      "posterShape": "portrait",
      "year": 2020,
      "rating": 7.2,
      "releaseInfo": "2020"
    }
  ]
}
```

**Cache**: 5 minutes

**CORS**: Enabled

---

### 3. Metadata

**Endpoint**: `GET /api/meta/:type/:id`

Returns detailed metadata for a specific movie or series.

**Parameters**:
- `:type` (path) - `movie` or `series`
- `:id` (path) - Stremio ID (format: `moviebox:movie:moviebox-id`)

**Example Request**:
```
GET /api/meta/movie/moviebox:movie:123
```

**Response (200 OK)**:
```json
{
  "meta": {
    "id": "moviebox:movie:123",
    "type": "movie",
    "name": "Inception",
    "poster": "https://...",
    "posterShape": "portrait",
    "background": "https://...",
    "description": "A skilled thief who steals corporate secrets...",
    "year": 2010,
    "rating": 8.8,
    "genres": ["action", "sci-fi", "thriller"],
    "director": ["Christopher Nolan"],
    "cast": ["Leonardo DiCaprio", "Joseph Gordon-Levitt"],
    "releaseInfo": "2010",
    "runtime": "148m"
  }
}
```

**Error Response (404)**:
```json
{
  "error": "Metadata not found"
}
```

**Cache**: 24 hours

**CORS**: Enabled

---

### 4. Streams

**Endpoint**: `GET /api/stream/:type/:id`

Returns available streams and subtitles for a movie or episode.

**Parameters**:
- `:type` (path) - `movie` or `series`
- `:id` (path) - Stremio ID format (for series: `moviebox:series:id:season:episode`)

**Example Requests**:
```
GET /api/stream/movie/moviebox:movie:123
GET /api/stream/series/moviebox:series:456:1:5
```

**Response (200 OK)**:
```json
{
  "streams": [
    {
      "url": "https://stream1.example.com/movie",
      "title": "Server 1 - 1080p",
      "quality": "1080p",
      "type": "server",
      "subtitles": [
        {
          "url": "https://subs.example.com/en.srt",
          "lang": "eng",
          "mimeType": "application/x-subrip"
        },
        {
          "url": "https://subs.example.com/es.srt",
          "lang": "spa",
          "mimeType": "application/x-subrip"
        }
      ],
      "behaviorHints": {
        "default": true,
        "bingeGroup": "123:group"
      }
    },
    {
      "url": "https://stream2.example.com/movie",
      "title": "Server 2 - 720p",
      "quality": "720p",
      "type": "server",
      "subtitles": [],
      "behaviorHints": {
        "default": false
      }
    }
  ]
}
```

**Empty Response (200 OK)** - When no streams are available:
```json
{
  "streams": []
}
```

**Cache**: 4 hours

**CORS**: Enabled

---

## Admin Endpoints

Administrative endpoints for monitoring and testing. These are not part of the Stremio protocol.

### 1. Health Check

**Endpoint**: `GET /api/admin/health`

Returns the addon's health status and performance metrics.

**Response (200 OK)**:
```json
{
  "status": "healthy",
  "timestamp": "2024-01-15T10:30:00Z",
  "apiResponseTime": 245,
  "apiConnected": true,
  "cache": {
    "entries": 145,
    "totalSize": 2458624,
    "metadataSize": 1802341,
    "streamSize": 656283
  },
  "uptime": 3600,
  "version": "1.0.0"
}
```

**Error Response (503)**:
```json
{
  "status": "unhealthy",
  "timestamp": "2024-01-15T10:30:00Z",
  "error": "API connection failed"
}
```

**Refresh Interval**: 30 seconds (client-side)

---

### 2. Search Tester

**Endpoint**: `GET /api/admin/search?q=query&page=1`

Test search functionality and view raw MovieBox results.

**Parameters**:
- `q` (query, required) - Search query
- `page` (query, optional) - Page number (default: 1)

**Example Request**:
```
GET /api/admin/search?q=Inception&page=1
```

**Response (200 OK)**:
```json
{
  "query": "Inception",
  "page": 1,
  "count": 5,
  "results": [
    {
      "id": "123",
      "name": "Inception",
      "posterUrl": "https://...",
      "type": "movie",
      "year": 2010,
      "rating": 8.8
    }
  ]
}
```

**Error Response (400)**:
```json
{
  "error": "Query parameter 'q' is required"
}
```

---

### 3. Cache Management

**Endpoint**: `GET /api/admin/cache?action=stats|clear|clear-metadata|clear-streams`

Manage cache data and view statistics.

**Parameters**:
- `action` (query, optional) - Action to perform
  - `stats` - Get cache statistics (default)
  - `clear` - Clear all caches
  - `clear-metadata` - Clear metadata cache only
  - `clear-streams` - Clear streams cache only

**Get Stats Request**:
```
GET /api/admin/cache?action=stats
```

**Response (200 OK)**:
```json
{
  "timestamp": "2024-01-15T10:30:00Z",
  "stats": {
    "metadataSize": 1802341,
    "streamSize": 656283,
    "totalSize": 2458624,
    "entries": 145
  }
}
```

**Clear Cache Request**:
```
GET /api/admin/cache?action=clear
```

**Response (200 OK)**:
```json
{
  "message": "All caches cleared",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

---

## Response Formats

### Success Response

All successful responses follow this structure:

```typescript
{
  // Data payload (varies by endpoint)
  meta?: {...},
  metas?: [...],
  streams?: [...],
  
  // Admin endpoints may include metadata
  timestamp?: "ISO-8601 string",
  status?: "healthy" | "unhealthy"
}
```

### Error Response

```typescript
{
  error: string,
  timestamp?: string,
  status?: number
}
```

---

## Error Handling

### HTTP Status Codes

| Code | Meaning | When |
|------|---------|------|
| 200 | OK | Request successful |
| 400 | Bad Request | Missing required parameters |
| 404 | Not Found | Resource not found (metadata) |
| 500 | Internal Server Error | Unexpected server error |
| 503 | Service Unavailable | API connection failed |

### Error Response Format

```json
{
  "error": "Human-readable error message",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

---

## Rate Limiting

The addon does not implement hard rate limiting on public endpoints. However:

- Stremio has internal rate limiting for addon requests
- Cache is used to minimize upstream API calls
- Clients should implement exponential backoff on errors

### Recommendations

- Cache search results client-side (5 minutes)
- Cache metadata client-side (24 hours)
- Respect 429 responses with exponential backoff
- Don't hammer search with identical queries

---

## CORS

All endpoints have CORS enabled:

```http
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET, OPTIONS
Access-Control-Allow-Headers: Content-Type
```

This allows the addon to be used from any domain, including:
- Stremio applications
- Web-based frontends
- Third-party integrations

---

## Example Workflows

### 1. Search for a Movie

```javascript
// Step 1: Search
const searchResponse = await fetch(
  '/api/catalog/movie/moviebox_movies?search=Inception'
);
const { metas } = await searchResponse.json();
const movieId = metas[0].id;

// Step 2: Get Metadata
const metaResponse = await fetch(`/api/meta/movie/${movieId}`);
const { meta } = await metaResponse.json();

// Step 3: Get Streams
const streamResponse = await fetch(`/api/stream/movie/${movieId}`);
const { streams } = await streamResponse.json();

// Step 4: Play
window.open(streams[0].url);
```

### 2. Watch a TV Series

```javascript
// Similar to movie, but use 'series' type
// Series format: moviebox:series:id:season:episode
const episodeId = 'moviebox:series:456:1:5';
const streamResponse = await fetch(`/api/stream/series/${episodeId}`);
const { streams } = await streamResponse.json();
```

### 3. Monitor Addon Health

```javascript
setInterval(async () => {
  const response = await fetch('/api/admin/health');
  const health = await response.json();
  console.log(`Status: ${health.status}`);
  console.log(`Cache entries: ${health.cache.entries}`);
}, 30000);
```

---

## Authentication

The addon uses HMAC-MD5 signatures for MovieBox API authentication. This is handled internally by the MovieBox client and is transparent to addon users.

No authentication is required to use the Stremio protocol endpoints.

---

## Versioning

API Version: `1.0.0`

The addon follows semantic versioning. Breaking changes will increment the major version.

---

## Support

For API questions or issues, refer to:
- The dashboard at `/`
- Admin endpoints for diagnostics
- README.md for configuration
