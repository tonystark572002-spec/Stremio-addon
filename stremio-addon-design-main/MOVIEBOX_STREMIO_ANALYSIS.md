# MovieBox Provider → Stremio Addon: Comprehensive Reverse Engineering & Architecture Guide

**Date:** 2026-06-21  
**Source Analysis:** MovieBoxProvider.kt (CloudStream3 Provider)  
**Target:** Production-Ready Stremio Addon Architecture  
**Status:** Technical Specification Document

---

## Executive Summary

MovieBox is a sophisticated video streaming provider that accesses premium content through proprietary API endpoints. This document provides a complete reverse engineering of the provider's architecture, API contracts, authentication mechanisms, and request/response flows. Based on this analysis, we've designed a production-ready TypeScript-based Stremio addon that reproduces core functionality while adhering to strict security and compliance guidelines.

### Key Findings
- **Base API:** `https://api3.aoneroom.com` (CloudStream3 wrapper)
- **Primary Endpoints:** 4 core endpoints handling search, metadata, streaming, and captions
- **Content Types:** Movies, TV Series, Anime, Regional Content
- **DUB/Audio Support:** Multi-language, multi-region support with dub variants
- **Stream Types:** DASH, HLS, M3U8, TORRENT, MAGNET, Direct MP4/MKV
- **Metadata Enrichment:** TMDB + Cinemeta + IMDb integration
- **Authentication:** Client Token + HMAC-MD5 signature system

---

## 1. FULL SOURCE ANALYSIS

### 1.1 Architecture Overview

```
CloudStream3 Plugin (MovieBoxProvider.kt)
├── HTTP Client (OkHttp3)
├── Authentication System (HMAC-MD5 Signing)
├── Metadata Layer (Jackson JSON mapper)
├── API Gateway (https://api3.aoneroom.com)
├── Search Engine
├── Metadata Resolver
├── Stream Provider
├── Subtitle Provider
└── ID Resolution (TMDB + IMDb + Kitsu)
```

### 1.2 Key Classes & Data Models

#### Authentication Models
- `generateXClientToken()`: Creates timestamp + MD5 hash token
- `generateXTrSignature()`: HMAC-MD5 signature for request validation
- `buildCanonicalString()`: Constructs canonical request representation
- `randomBrandModel()`: Generates device fingerprinting data

#### Response Models (Implicit from parsing)
```kotlin
// Search Response
{
  "data": {
    "results": [
      {
        "subjects": [
          {
            "subjectId": String,
            "title": String,
            "subjectType": Int (1=Movie, 2=Series, 7=Series),
            "cover": { "url": String },
            "imdbRatingValue": String
          }
        ]
      }
    ]
  }
}

// Metadata Response
{
  "data": {
    "title": String,
    "description": String,
    "releaseDate": String (YYYY-MM-DD),
    "duration": String,
    "genre": String (comma-separated),
    "imdbRatingValue": String,
    "cover": { "url": String },
    "staffList": [
      {
        "staffType": Int (1=Actor),
        "name": String,
        "character": String,
        "avatarUrl": String
      }
    ],
    "subjectType": Int,
    "dubs": [
      {
        "subjectId": String,
        "lanName": String
      }
    ]
  }
}

// Season Info Response
{
  "data": {
    "seasons": [
      {
        "se": Int (season number),
        "maxEp": Int (episode count)
      }
    ]
  }
}

// Stream Response
{
  "data": {
    "streams": [
      {
        "url": String,
        "format": String (HLS, DASH, etc),
        "resolutions": String (comma-separated quality list),
        "signCookie": String (optional),
        "id": String
      }
    ]
  }
}

// Captions Response
{
  "data": {
    "extCaptions": [
      {
        "url": String,
        "language": String,
        "lanName": String,
        "lan": String
      }
    ]
  }
}
```

### 1.3 Request Flow Analysis

#### Search Flow
```
User Query
  ↓
POST /wefeed-mobile-bff/subject-api/search/v2
  ├─ Body: {"page": 1, "perPage": 20, "keyword": "query"}
  ├─ Headers: [x-client-token, x-tr-signature, x-client-info]
  ↓
Parse Results Array
  ├─ Extract subjects (nested structure)
  ├─ Map to SearchResponse (title, id, poster, rating)
  ↓
Return SearchResponseList
```

#### Metadata Load Flow
```
Subject ID Extraction
  ├─ Parse URL or use direct ID
  ↓
GET /wefeed-mobile-bff/subject-api/get?subjectId={id}
  ├─ Headers: [x-client-token, x-tr-signature, x-client-info]
  ↓
Parse Metadata
  ├─ Extract title, description, year, genre, actors
  ├─ Identify TMDB ID via searchAndPick()
  ├─ Fetch TMDB Logo
  ├─ Enrich with Cinemeta (IMDb)
  ↓
If Series:
  ├─ Parse dubs array for alternate IDs
  ├─ For each dub: GET /wefeed-mobile-bff/subject-api/season-info
  ├─ Aggregate episodes across all dubs
  ├─ Return TvSeriesLoadResponse
  ↓
Else:
  ├─ Return MovieLoadResponse
```

#### Stream Extraction Flow
```
Load Request (id|season|episode)
  ↓
Parse Parts → originalSubjectId, season, episode
  ↓
GET /wefeed-mobile-bff/subject-api/get?subjectId={originalSubjectId}
  ├─ Extract dubs array
  ├─ Build subjectIds list: [(originalSubjectId, originalLanguage), ...dubs]
  ↓
For Each SubjectId (Parallel):
  ├─ GET /wefeed-mobile-bff/subject-api/play-info?subjectId={id}&se={season}&ep={episode}
  │  ├─ Extract streams array
  │  ├─ For each stream:
  │  │  ├─ Determine type (DASH, HLS, M3U8, MAGNET, TORRENT, VIDEO)
  │  │  ├─ Extract quality from resolutions
  │  │  ├─ Callback with ExtractorLink
  │  │  ↓
  │  │  ├─ GET /wefeed-mobile-bff/subject-api/get-stream-captions?subjectId={id}&streamId={streamId}
  │  │  │  ├─ Extract extCaptions array
  │  │  │  ├─ For each caption: Callback with SubtitleFile
  │  │  │  ↓
  │  │  ├─ GET /wefeed-mobile-bff/subject-api/get-ext-captions?subjectId={id}&resourceId={streamId}&episode=0
  │  │  │  ├─ Extract alternative captions
  │  │  │  ├─ Callback with SubtitleFile
  │  │  └─
  │  ↓
  │  └─ Fallback if no streams:
  │     ├─ GET /wefeed-mobile-bff/subject-api/get?subjectId={id}
  │     ├─ Extract resourceDetectors array
  │     ├─ For each detector → resolutionList → video:
  │     │  ├─ Extract resourceLink, resolution, se, ep
  │     │  ├─ Callback with ExtractorLink (VIDEO type)
  │     └─
  └─
Return true
```

#### Main Page Flow
```
CategoryType or Channel ID
  ↓
If Contains "|":
  ├─ POST /wefeed-mobile-bff/subject-api/list
  └─ Body: {"page": 1, "perPage": 15, "channelId": "...", ...options}
Else:
  ├─ GET /wefeed-mobile-bff/tab/ranking-list?tabId=0&categoryType={type}&page={page}&perPage=15
  └─
↓
Parse items/subjects array
  ├─ Map each to MovieSearchResponse
  ├─ Extract title, id, cover, type, rating
  ↓
Return HomePageResponse
```

---

## 2. API INVENTORY & ENDPOINT DOCUMENTATION

### Complete Endpoint Table

| Endpoint | Method | Purpose | Auth | Parameters | Response |
|----------|--------|---------|------|------------|----------|
| `/wefeed-mobile-bff/subject-api/search/v2` | POST | Full-text search | HMAC | `page`, `perPage`, `keyword` | `SearchResponse` |
| `/wefeed-mobile-bff/subject-api/get` | GET | Fetch metadata & dubs | HMAC | `subjectId` | `MetadataResponse` |
| `/wefeed-mobile-bff/subject-api/list` | POST | Category/channel list | HMAC | `page`, `perPage`, `channelId`, `classify`, `country`, `year`, `genre`, `sort` | `ListResponse` |
| `/wefeed-mobile-bff/tab/ranking-list` | GET | Trending/ranking content | HMAC | `tabId`, `categoryType`, `page`, `perPage` | `RankingResponse` |
| `/wefeed-mobile-bff/subject-api/season-info` | GET | Season & episode info | HMAC | `subjectId` | `SeasonResponse` |
| `/wefeed-mobile-bff/subject-api/play-info` | GET | Stream links & metadata | HMAC + Bearer | `subjectId`, `se` (season), `ep` (episode) | `PlayInfoResponse` |
| `/wefeed-mobile-bff/subject-api/get-stream-captions` | GET | Captions for stream | HMAC + Bearer | `subjectId`, `streamId` | `CaptionsResponse` |
| `/wefeed-mobile-bff/subject-api/get-ext-captions` | GET | Extended captions | HMAC + Bearer | `subjectId`, `resourceId`, `episode` | `CaptionsResponse` |

### Request Headers (Universal)

```
user-agent: "com.community.mbox.in/50020042 (Linux; U; Android 16; en_IN; sdk_gphone64_x86_64; Build/BP22.250325.006; Croton/133.0.6876.3)"
accept: "application/json"
content-type: "application/json"
connection: "keep-alive"
x-client-token: "{timestamp},{md5_hash}"
x-tr-signature: "{timestamp}|2|{hmac_md5_signature}"
x-client-info: JSON object (device fingerprint)
x-client-status: "0"
x-play-mode: "2" (optional)
Authorization: "Bearer {token}" (for play-info & captions, extracted from x-user header)
```

### Authentication Header Generation

#### X-Client-Token
```
generateXClientToken():
  timestamp = System.currentTimeMillis()
  reversed = reverse(timestamp.toString())
  hash = MD5(reversed)
  return "{timestamp},{hash}"
```

#### X-Tr-Signature
```
generateXTrSignature(method, accept, contentType, url, body):
  timestamp = System.currentTimeMillis()
  canonical = buildCanonicalString(method, accept, contentType, url, body, timestamp)
  
  buildCanonicalString(method, accept, contentType, url, body, timestamp):
    path = extract_path(url)
    query = extract_and_sort_params(url)
    canonicalUrl = path + (query ? "?" + query : "")
    bodyHash = MD5(body) if body else ""
    bodyLength = body.length() if body else ""
    return:
      METHOD\n
      {accept}\n
      {contentType}\n
      {bodyLength}\n
      {timestamp}\n
      {bodyHash}\n
      {canonicalUrl}
  
  secretKey = base64_decode(secretKeyDefault) // or secretKeyAlt
  signature = HMAC_MD5(secretKey, canonical)
  signatureB64 = base64_encode(signature)
  
  return "{timestamp}|2|{signatureB64}"
```

#### Secret Keys
```
secretKeyDefault = base64_decode("NzZpUmwwN3MweFNOOWpxbUVXQXQ3OUVCSlp1bElRSXNWNjRGWnIyTw==")
secretKeyAlt = base64_decode("WHFuMm5uTzQxL0w5Mm8xaXVYaFNMSFRiWHZZNFo1Wlo2Mm04bVNMQQ==")
```

#### Device Fingerprinting
```
generateDeviceId():
  16 random bytes → hex string

randomBrandModel():
  Samsung: [SM-S918B, SM-A528B, SM-M336B]
  Xiaomi: [2201117TI, M2012K11AI, Redmi Note 11]
  OnePlus: [LE2111, CPH2449, IN2023]
  Google: [Pixel 6, Pixel 7, Pixel 8]
  Realme: [RMX3085, RMX3360, RMX3551]
```

---

## 3. DATA MODELS & INTERFACES

### Core Response Structures

#### SearchResponse
```typescript
interface Subject {
  subjectId: string;
  title: string;
  subjectType: 1 | 2 | 7; // 1=Movie, 2/7=Series
  cover: {
    url: string;
  };
  imdbRatingValue?: string;
}

interface SearchResult {
  subjects: Subject[];
}

interface SearchAPIResponse {
  data: {
    results: SearchResult[];
  };
}
```

#### MetadataResponse
```typescript
interface Staff {
  staffType: number; // 1=Actor
  name: string;
  character?: string;
  avatarUrl?: string;
}

interface Dub {
  subjectId: string;
  lanName: string;
}

interface Cover {
  url: string;
}

interface MetadataData {
  title: string;
  description?: string;
  releaseDate?: string; // YYYY-MM-DD
  duration?: string; // "1h 45m"
  genre?: string;
  imdbRatingValue?: string;
  cover: Cover;
  staffList?: Staff[];
  subjectType: 1 | 2 | 7;
  dubs?: Dub[];
  resourceDetectors?: ResourceDetector[];
}

interface MetadataAPIResponse {
  data: MetadataData;
}
```

#### SeasonResponse
```typescript
interface Season {
  se: number; // season number
  maxEp: number; // max episode number
}

interface SeasonData {
  seasons: Season[];
}

interface SeasonAPIResponse {
  data: SeasonData;
}
```

#### PlayInfoResponse
```typescript
interface StreamInfo {
  url: string;
  format?: string; // HLS, DASH, etc
  resolutions?: string; // "1080, 720, 480"
  signCookie?: string;
  id?: string;
}

interface PlayInfoData {
  streams?: StreamInfo[];
}

interface PlayInfoAPIResponse {
  data: PlayInfoData;
}

interface UserInfo {
  token: string;
}

interface PlayInfoHeaders {
  "x-user"?: string; // JSON string of UserInfo
}
```

#### CaptionsResponse
```typescript
interface Caption {
  url: string;
  language?: string;
  lanName?: string;
  lan?: string;
}

interface CaptionsData {
  extCaptions?: Caption[];
}

interface CaptionsAPIResponse {
  data: CaptionsData;
}
```

#### ResourceDetector (Fallback)
```typescript
interface ResolutionInfo {
  resourceLink: string;
  resolution: number; // 1080, 720, 480
  se?: number;
  ep?: number;
}

interface ResourceDetector {
  resolutionList?: ResolutionInfo[];
}
```

---

## 4. REQUEST FLOW DIAGRAMS

### Flow 1: Movie Content Discovery & Playback

```
┌─────────────────────────────────────────────────────────────┐
│                    User Action: Search                      │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│  POST /subject-api/search/v2                                │
│  ├─ x-client-token: {timestamp},{md5}                       │
│  ├─ x-tr-signature: {timestamp}|2|{hmac_md5}               │
│  └─ body: {"page": 1, "perPage": 20, "keyword": "Avatar"}  │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│  Parse SearchResponse                                       │
│  ├─ Extract subjects array                                  │
│  ├─ Map to [SearchResponse]                                │
│  │  └─ { name, url: subjectId, posterUrl, score }          │
│  └─ Return to UI                                            │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│            User Selects: Avatar (subjectId=123)             │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│  GET /subject-api/get?subjectId=123                         │
│  ├─ x-client-token, x-tr-signature, x-client-info          │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│  Parse MetadataResponse                                     │
│  ├─ title, description, year, genre, actors                │
│  ├─ Call identifyID() → TMDB search via API                 │
│  ├─ Fetch TMDB logo via 3/movie/{tmdbId}/images            │
│  ├─ Fetch Cinemeta: v3-cinemeta.strem.io/meta/movie/{imdbId}│
│  └─ Return LoadResponse (Movie)                             │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│            User Selects: Play Movie                         │
│            (calls loadLinks with url="123")                 │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│  GET /subject-api/get?subjectId=123                         │
│  ├─ Extract dubs array: [{ subjectId, lanName }, ...]       │
│  ├─ Build: subjectIds = [("123", "Original"), ...]          │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│  For Each SubjectId (Parallel):                             │
│  ├─ GET /subject-api/play-info?subjectId={id}&se=0&ep=0    │
│  ├─ Extract x-user header → token                          │
│  └─ Parse streams, resolutions, signCookie                 │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│  For Each Stream:                                           │
│  ├─ Determine type (DASH/HLS/M3U8/MP4/MAGNET/TORRENT)      │
│  ├─ Parse quality from resolutions string                  │
│  ├─ Return ExtractorLink                                    │
│  └─                                                         │
│     ├─ GET /subject-api/get-stream-captions?streamId={id}  │
│     │  ├─ Parse extCaptions array                          │
│     │  ├─ Return SubtitleFile(url, lang)                   │
│     │  └─                                                   │
│     ├─ GET /subject-api/get-ext-captions?resourceId={id}   │
│     │  ├─ Parse alternative captions                       │
│     │  └─ Return SubtitleFile(url, lang)                   │
│     └─                                                      │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│  User Plays Stream                                          │
│  ├─ Use ExtractorLink URL + headers                         │
│  ├─ Video player handles DASH/HLS demuxing                 │
│  ├─ Load subtitles from SubtitleFile URLs                  │
│  └─ Playback complete ✓                                     │
└─────────────────────────────────────────────────────────────┘
```

### Flow 2: Series Content Discovery & Episode Selection

```
┌─────────────────────────────────────────────────────────────┐
│           User Selects: Breaking Bad (subjectId=456)         │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│  GET /subject-api/get?subjectId=456                         │
│  └─ Parse metadata + dubs array                             │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│  Series Detection: subjectType === 2 or 7                   │
│  ├─ Build allSubjectIds: [456, ...dubs.subjectId]           │
│  ├─ episodeMap: Map<Int, Set<Int>>                          │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│  For Each SubjectId:                                        │
│  ├─ GET /subject-api/season-info?subjectId={id}            │
│  ├─ Parse seasons array:                                    │
│  │  └─ { se: 1, maxEp: 7 }, { se: 2, maxEp: 13 }, ...      │
│  └─ Populate episodeMap: {1: {1,2,...,7}, 2: {1,...,13}}   │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│  Fetch Cinemeta (IMDb metadata with episode info)           │
│  ├─ Videos: [{season: 1, episode: 1, name, overview, ...}] │
│  └─ Map episode metadata from Cinemeta                      │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│  Build Episode List:                                        │
│  ├─ For each (season, episode) in episodeMap:               │
│  │  ├─ Find Cinemeta entry                                  │
│  │  ├─ Create Episode with url="456|1|1"                    │
│  │  └─ Set name, season, episode, posterUrl, description   │
│  └─ Return TvSeriesLoadResponse                             │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│         User Selects: Season 1 Episode 5                    │
│         (calls loadLinks with url="456|1|5")                │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│  Parse: subjectId=456, season=1, episode=5                  │
│  ├─ GET /subject-api/get?subjectId=456                      │
│  ├─ Extract dubs + tokens                                   │
│  ├─ Build subjectIds list                                   │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│  For Each SubjectId (parallel):                             │
│  ├─ GET /subject-api/play-info?subjectId={id}&se=1&ep=5    │
│  ├─ Extract streams for S1E5 specifically                   │
│  └─ Process as in Movie Flow                                │
└─────────────────────────────────────────────────────────────┘
```

---

## 5. STREMIO MANIFEST SPECIFICATION

### Manifest JSON

```json
{
  "id": "com.expertreverse.moviebox",
  "version": "1.0.0",
  "name": "MovieBox",
  "description": "High-quality streaming content from MovieBox provider with multi-language support and DUB variants",
  "resources": [
    "stream",
    "meta"
  ],
  "types": [
    "movie",
    "series"
  ],
  "idPrefixes": [
    "tt",
    "tmdb"
  ],
  "catalogs": [
    {
      "type": "movie",
      "id": "moviebox.trending",
      "name": "MovieBox - Trending",
      "extra": [
        { "name": "skip", "isRequired": false }
      ]
    },
    {
      "type": "movie",
      "id": "moviebox.bollywood",
      "name": "MovieBox - Bollywood",
      "extra": [
        { "name": "skip", "isRequired": false }
      ]
    },
    {
      "type": "series",
      "id": "moviebox.series",
      "name": "MovieBox - Series",
      "extra": [
        { "name": "skip", "isRequired": false }
      ]
    }
  ]
}
```

### Manifest Field Reference

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | string | YES | Unique addon identifier (reverse domain notation) |
| `version` | semver | YES | Addon version (used for updates) |
| `name` | string | YES | Display name in Stremio |
| `description` | string | NO | Addon description/purpose |
| `resources` | string[] | YES | Supported resources: `stream`, `meta`, `catalog` |
| `types` | string[] | YES | Content types: `movie`, `series`, `tv` |
| `idPrefixes` | string[] | YES | ID prefixes this addon can handle: `tt` (IMDb), `tmdb` |
| `catalogs` | Catalog[] | NO | Browseable catalogs with pagination |
| `behaviorHints` | object | NO | UI hints for Stremio client |

---

## 6. ID RESOLUTION STRATEGY

### ID Mapping Architecture

```
Stremio Request
├─ IMDb ID (tt1234567) ──→ [SEARCH] → TMDB via searchAndPick()
├─ TMDB ID (tmdb:123)   ──→ [DIRECT] → Use directly
└─ Other ID (kitsu:456) ──→ [FALLBACK] → Search by title+year

↓ (Internal Representation)

┌─────────────────────────────────────┐
│  MovieBox SubjectId (456789)        │
│  ├─ TMDB ID: 12345                  │
│  ├─ IMDb ID: tt0816692              │
│  └─ Title normalized for matching   │
└─────────────────────────────────────┘

↓ (Dual Direction)

Returns MetaData:
├─ addImdbId(imdbId)
└─ addTMDbId(tmdbId)
```

### ID Resolution Process

#### Input: IMDb ID (tt0816692 = Inception)
```
1. Extract imdbId: "tt0816692"
2. Fetch from Cinemeta: v3-cinemeta.strem.io/meta/movie/tt0816692.json
3. Get title, year from response
4. Call identifyID(title, year, imdbRating)
   ├─ searchAndPick() performs TMDB search:
   │  └─ Query: "https://api.themoviedb.org/3/search/multi?api_key=...&query={normTitle}&year={year}"
   ├─ Score results by: title match + year match + popularity + rating proximity
   ├─ Return: (tmdbId=27205, imdbId="tt0816692")
5. Use tmdbId for logo fetch
6. Store both IDs in response metadata
```

#### Input: TMDB ID (tmdb:27205)
```
1. Extract tmdbId: 27205
2. Search TMDB directly: https://api.themoviedb.org/3/movie/27205?api_key=...&append_to_response=external_ids
3. Extract external_ids.imdb_id from response
4. Return: (tmdbId=27205, imdbId="tt0816692")
```

#### Input: Search Query
```
1. POST /subject-api/search/v2 with keyword
2. MovieBox returns subjectIds + metadata
3. For each result:
   ├─ Extract title, year, rating
   ├─ Call identifyID(title, year, rating)
   └─ Cache mapping: subjectId → (tmdbId, imdbId)
4. Return search results with enriched IDs
```

### ID Scoring Algorithm

```typescript
function scoreCandidate(candidate, query): number {
  let score = 0;
  
  // Title matching (0-50 points)
  if (tokenEquals(cleanTitle(candidate.title), cleanTitle(query.title))) {
    score += 50; // Exact token match
  } else if (contains_either_direction(cleanTitle(candidate.title), cleanTitle(query.title))) {
    score += 20; // Partial match
  }
  
  // Year matching (35 points)
  if (candidate.year === query.year) {
    score += 35;
  }
  
  // Rating proximity (10 points max)
  if (candidate.rating && query.rating) {
    const diff = abs(candidate.rating - query.rating);
    if (diff <= 0.5) score += 10;
    else if (diff <= 1.0) score += 5;
  }
  
  // Popularity boost (0-5 points)
  score += min(5, popularity / 100);
  
  return score;
}

// Token-based exact match
function tokenEquals(a, b): boolean {
  const tokensA = a.split(/\s+/);
  const tokensB = b.split(/\s+/);
  const intersection = tokensA.filter(t => tokensB.includes(t)).length;
  const threshold = max(1, min(tokensA.length, tokensB.length) * 3 / 4);
  return intersection >= threshold;
}
```

---

## 7. TYPESCRIPT PROJECT ARCHITECTURE

### Directory Structure

```
src/
├── manifest.ts           # Stremio manifest definition
├── addon.ts              # Main addon entrypoint
├── handlers/
│   ├── stream.ts         # Stream endpoint handler
│   ├── meta.ts           # Meta endpoint handler (deprecated in favor of search)
│   ├── catalog.ts        # Catalog endpoint handler (optional)
│   └── search.ts         # Search endpoint handler
├── api/
│   ├── client.ts         # HTTP client with authentication
│   ├── endpoints.ts      # API endpoint definitions
│   ├── auth.ts           # HMAC-MD5 signature generation
│   └── cache.ts          # Request caching layer
├── integration/
│   ├── tmdb.ts           # TMDB API integration
│   ├── cinemeta.ts       # Cinemeta API integration
│   └── imdb.ts           # IMDb ID resolution
├── models/
│   └── types.ts          # TypeScript interfaces (below)
├── utils/
│   ├── parser.ts         # Response parsing utilities
│   ├── quality.ts        # Quality/resolution mapping
│   ├── language.ts       # Language code normalization
│   └── fingerprint.ts    # Device fingerprinting
├── config.ts             # Configuration & secrets
└── index.ts              # Express server setup

tests/
├── api.test.ts           # API integration tests
├── handlers.test.ts      # Handler unit tests
└── auth.test.ts          # Authentication tests

.env.example
docker-compose.yml
Dockerfile
package.json
tsconfig.json
```

### File Purpose Reference

| File | Purpose |
|------|---------|
| `manifest.ts` | Static Stremio manifest (resources, types, catalogs) |
| `addon.ts` | Main addon router + middleware |
| `stream.ts` | Handles `stream/{type}/{id}.json` requests |
| `meta.ts` | Handles `meta/{type}/{id}.json` requests |
| `search.ts` | Handles search across content (optional advanced endpoint) |
| `catalog.ts` | Handles `catalog/{type}/{id}.json` paginated browsing |
| `client.ts` | Axios instance with auth headers pre-configured |
| `endpoints.ts` | Centralized endpoint URL definitions |
| `auth.ts` | HMAC-MD5 signature + token generation |
| `cache.ts` | Redis or in-memory caching for API responses |
| `tmdb.ts` | TMDB API wrapper for logo fetching & ID lookup |
| `cinemeta.ts` | Cinemeta API wrapper for IMDb enrichment |
| `imdb.ts` | IMDb ID resolution logic |
| `types.ts` | All TypeScript interfaces & types |
| `parser.ts` | JSON response parsing & error handling |
| `quality.ts` | Resolution string parsing (1080, 720, etc) |
| `language.ts` | Language code normalization (en → English, etc) |
| `fingerprint.ts` | Random device ID + brand/model generation |
| `config.ts` | Environment variables & config values |
| `index.ts` | Express server, port binding, logging |

---

## 8. TYPESCRIPT INTERFACES & TYPES

```typescript
// ============ API Request/Response Types ============

interface MovieBoxSearchRequest {
  page: number;
  perPage: number;
  keyword: string;
}

interface MovieBoxListRequest {
  page: number;
  perPage: number;
  channelId: string;
  classify: string;
  country: string;
  year: string;
  genre: string;
  sort: string;
}

interface MovieBoxCover {
  url: string;
}

interface MovieBoxSubject {
  subjectId: string;
  title: string;
  subjectType: 1 | 2 | 7; // 1=Movie, 2/7=Series
  cover: MovieBoxCover;
  imdbRatingValue?: string;
}

interface MovieBoxSearchResult {
  subjects: MovieBoxSubject[];
}

interface MovieBoxSearchResponse {
  data: {
    results: MovieBoxSearchResult[];
  };
}

interface MovieBoxStaff {
  staffType: number;
  name: string;
  character?: string;
  avatarUrl?: string;
}

interface MovieBoxDub {
  subjectId: string;
  lanName: string;
}

interface MovieBoxSeason {
  se: number;
  maxEp: number;
}

interface MovieBoxSeasonResponse {
  data: {
    seasons: MovieBoxSeason[];
  };
}

interface MovieBoxStream {
  url: string;
  format?: string;
  resolutions?: string;
  signCookie?: string;
  id?: string;
}

interface MovieBoxPlayInfoResponse {
  data: {
    streams?: MovieBoxStream[];
  };
}

interface MovieBoxCaption {
  url: string;
  language?: string;
  lanName?: string;
  lan?: string;
}

interface MovieBoxCaptionsResponse {
  data: {
    extCaptions?: MovieBoxCaption[];
  };
}

interface MovieBoxResolution {
  resourceLink: string;
  resolution: number;
  se?: number;
  ep?: number;
}

interface MovieBoxResourceDetector {
  resolutionList?: MovieBoxResolution[];
}

interface MovieBoxMetadata {
  title: string;
  description?: string;
  releaseDate?: string;
  duration?: string;
  genre?: string;
  imdbRatingValue?: string;
  cover: MovieBoxCover;
  staffList?: MovieBoxStaff[];
  subjectType: 1 | 2 | 7;
  dubs?: MovieBoxDub[];
  resourceDetectors?: MovieBoxResourceDetector[];
}

interface MovieBoxMetadataResponse {
  data: MovieBoxMetadata;
}

// ============ Stremio Response Types ============

interface StremioStream {
  url: string;
  title?: string;
  quality?: string;
  type?: string;
  extra?: Record<string, string>;
}

interface StremioStreamsResponse {
  streams: StremioStream[];
}

interface StremioMeta {
  id: string;
  type: "movie" | "series";
  name: string;
  poster?: string;
  background?: string;
  logo?: string;
  description?: string;
  year?: number;
  IMDbRating?: string;
  duration?: number;
  cast?: string[];
  genre?: string[];
  videos?: Array<{
    id: string;
    title: string;
    released?: string;
    season?: number;
    episode?: number;
  }>;
}

interface StremioMetaResponse {
  meta: StremioMeta;
}

interface StemioLink {
  name: string;
  category?: string;
  url: string;
}

interface StremioSearchResult {
  id: string;
  name: string;
  type: "movie" | "series";
  poster?: string;
}

// ============ Internal Application Types ============

interface AuthHeaders {
  "user-agent": string;
  accept: string;
  "content-type": string;
  connection: string;
  "x-client-token": string;
  "x-tr-signature": string;
  "x-client-info": string;
  "x-client-status": string;
  "x-play-mode"?: string;
  Authorization?: string;
}

interface DeviceFingerprint {
  package_name: string;
  version_name: string;
  version_code: number;
  os: string;
  os_version: string;
  device_id: string;
  install_store: string;
  gaid: string;
  brand: string;
  model: string;
  system_language: string;
  net: string;
  region: string;
  timezone: string;
  sp_code: string;
}

interface ParsedQuality {
  resolution: number; // 1080, 720, 480, etc
  quality: string; // "1080p", "720p", etc
}

interface ExtractedStream {
  url: string;
  quality: number;
  type: "DASH" | "HLS" | "M3U8" | "VIDEO" | "MAGNET" | "TORRENT";
  language: string;
  cookie?: string;
  headers?: Record<string, string>;
}

interface ExtractedCaption {
  url: string;
  language: string;
  format: "vtt" | "srt" | "ass";
}

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number;
}

interface ConfigOptions {
  API_BASE_URL: string;
  TMDB_API_KEY: string;
  CINEMETA_URL: string;
  CACHE_TTL_MINUTES: number;
  REQUEST_TIMEOUT_MS: number;
  MAX_RETRIES: number;
  LOG_LEVEL: string;
}
```

---

## 9. STREAM HANDLER DESIGN

### Endpoint: `/stream/{type}/{id}.json`

```
GET /stream/movie/tt0816692.json
GET /stream/series/tt0944947:1:5.json
```

### Request Processing Pipeline

```typescript
async handleStream(type: 'movie' | 'series', id: string): Promise<StremiosStreamsResponse> {
  try {
    // 1. Parse incoming ID (IMDb or TMDB)
    const parsedId = parseId(id); // { idType: 'imdb', value: 'tt0816692' }
    
    // 2. Resolve to MovieBox SubjectId
    const movieboxId = await resolveToMovieBoxId(parsedId);
    
    // 3. For series, extract season/episode
    let season = 0, episode = 0;
    if (type === 'series' && id.includes(':')) {
      [season, episode] = parseSeriesId(id);
    }
    
    // 4. Fetch metadata from MovieBox API
    const metadata = await fetchMetadata(movieboxId);
    
    // 5. Check cache for streams
    const cacheKey = `${movieboxId}|${season}|${episode}`;
    const cachedStreams = await cache.get(cacheKey);
    if (cachedStreams) return { streams: cachedStreams };
    
    // 6. Fetch streams
    const streams = await fetchStreams(movieboxId, season, episode, metadata);
    
    // 7. Fetch captions in parallel
    const captions = await fetchCaptions(movieboxId, season, episode);
    
    // 8. Normalize to Stremio format
    const stremioStreams = normalizeStreams(streams, captions);
    
    // 9. Cache & return
    await cache.set(cacheKey, stremioStreams, CACHE_TTL);
    return { streams: stremioStreams };
    
  } catch (error) {
    logger.error(`Stream handler error: ${error}`);
    return { streams: [] }; // Graceful fallback
  }
}
```

### Stream Normalization

```typescript
interface StreamNormalization {
  // Input: MovieBoxStream object
  movieBoxStream: {
    url: string;
    format?: string;
    resolutions?: string;
    signCookie?: string;
  };
  
  // Processing:
  1. Determine type from URL or format:
     - Contains ".mpd" OR format === "DASH" → DASH
     - Contains ".m3u8" OR format === "HLS" → HLS
     - Starts with "magnet:" → MAGNET
     - Ends with ".torrent" → TORRENT
     - Contains ".mp4" or ".mkv" → VIDEO
  
  2. Parse resolutions string: "1080,720,480" → [1080, 720, 480]
     - Take highest: 1080
     - Map to Stremio quality: "1080p"
  
  3. Apply language/dub suffix to title:
     - "MovieBox (English)" / "MovieBox (Hindi Dub)"
  
  4. Add headers if signCookie present:
     - { Cookie: signCookie, Referer: API_BASE_URL }
  
  // Output: StremioStream
  {
    url: "https://...",
    title: "MovieBox (1080p, English)",
    quality: "1080p",
    type: "application/dash+xml",
    headers: { Cookie: "...", Referer: "..." }
  }
}
```

### Caption Integration

```typescript
interface CaptionNormalization {
  // Input: MovieBoxCaption array
  captions: [
    { url: "...", language: "English", lanName: "eng" },
    { url: "...", language: "Hindi", lanName: "hin" }
  ];
  
  // Processing:
  // 1. Normalize language codes: "English" → "en", "Hindi" → "hi"
  // 2. Append to stream metadata if Stremio supports
  // 3. Prioritize external caption URLs over embedded
  
  // Note: Stremio streams handler doesn't natively support subtitle 
  //       in response body. Captions should be:
  //       - Passed to player via separate subtitle selection
  //       - OR embedded in video stream metadata
  //       - OR provided via meta response (future endpoint)
}
```

### Quality Mapping

```typescript
const QUALITY_MAP = {
  2160: "4K",
  1440: "1440p",
  1080: "1080p",
  720: "720p",
  480: "480p",
  360: "360p",
  240: "240p"
};

function parseResolutions(resolutionString: string): number[] {
  // Input: "1080, 720, 480"
  return resolutionString
    .split(',')
    .map(r => parseInt(r.trim()))
    .filter(r => !isNaN(r))
    .sort((a, b) => b - a); // Descending
}

function getHighestQuality(resolutions: number[]): number {
  return resolutions[0] || 720;
}
```

---

## 10. METADATA ENRICHMENT ARCHITECTURE

### Metadata Flow Diagram

```
MovieBox Subject ID (456789)
        ↓
    GET /subject-api/get
        ↓
    ┌─────────────────────────────────────────────────────┐
    │   Parse MovieBox Metadata Response                   │
    │   ├─ title, description, year, genre                │
    │   ├─ cast/staff list                                │
    │   ├─ imdbRatingValue                                │
    │   └─ cover/poster URL                               │
    └─────────────────────────────────────────────────────┘
        ↓
    ┌─────────────────────────────────────────────────────┐
    │   Call identifyID(title, year, rating)              │
    │   └─ TMDB Multi-Search API                          │
    │      ├─ Query: /3/search/multi                      │
    │      ├─ Filter by: title, year, popularity, rating  │
    │      └─ Return: (tmdbId, imdbId)                    │
    └─────────────────────────────────────────────────────┘
        ├─ TMDB ID found?
        │  └─ YES: Proceed
        │  └─ NO: Use MovieBox data as-is
        ↓
    ┌─────────────────────────────────────────────────────┐
    │   Parallel Fetch (3 sources):                       │
    │   ├─ Fetch TMDB Logo                               │
    │   │  └─ GET /3/movie/{tmdbId}/images               │
    │   │     └─ Extract logos, filter by language, vote │
    │   ├─ Fetch Cinemeta (IMDb enrichment)              │
    │   │  └─ GET /meta/movie/{imdbId}.json              │
    │   │     └─ Extract: poster, background, overview   │
    │   └─ Fetch Director/Cast details (TMDB)            │
    │      └─ GET /3/movie/{tmdbId}/credits              │
    └─────────────────────────────────────────────────────┘
        ↓
    ┌─────────────────────────────────────────────────────┐
    │   Merge & Prioritize:                               │
    │   ├─ Logo: TMDB (first choice) > MovieBox poster   │
    │   ├─ Poster: Cinemeta > MovieBox cover             │
    │   ├─ Background: Cinemeta > MovieBox cover         │
    │   ├─ Description: Cinemeta > MovieBox description  │
    │   ├─ Cast: Combine MovieBox + TMDB credits         │
    │   ├─ IMDb Rating: Cinemeta > MovieBox rating       │
    │   └─ Add IDs: tmdbId, imdbId                        │
    └─────────────────────────────────────────────────────┘
        ↓
    ┌─────────────────────────────────────────────────────┐
    │   Return Enriched StremioMeta                        │
    │   ├─ id: tt0816692 (IMDb)                           │
    │   ├─ type: "movie"                                  │
    │   ├─ name: "Inception"                             │
    │   ├─ poster: "https://image.tmdb.org/..."          │
    │   ├─ background: "https://..."                      │
    │   ├─ logo: "https://..."                            │
    │   ├─ description: "..."                             │
    │   ├─ year: 2010                                     │
    │   ├─ IMDbRating: "8.8"                              │
    │   ├─ cast: ["Leonardo DiCaprio", ...]              │
    │   ├─ genre: ["Sci-Fi", "Action", "Thriller"]       │
    │   └─ [Series Only] videos: Episode list            │
    └─────────────────────────────────────────────────────┘
```

### ID Resolution Implementation

```typescript
async function identifyID(
  title: string,
  year?: number,
  imdbRating?: number
): Promise<{ tmdbId?: number; imdbId?: string }> {
  
  try {
    // Normalize title for matching
    const normalizedTitle = normalize(title);
    
    // Search TMDB with multiple endpoints
    const results = await Promise.all([
      searchTMDB('search/multi', normalizedTitle, year),
      searchTMDB('search/tv', normalizedTitle, year),
      searchTMDB('search/movie', normalizedTitle, year)
    ]);
    
    // Flatten & score all candidates
    let bestCandidate = null;
    let bestScore = -1;
    
    for (const result of results) {
      if (!result) continue;
      
      for (const candidate of result) {
        const score = calculateScore(candidate, { title, year, imdbRating });
        
        if (score > bestScore) {
          bestScore = score;
          bestCandidate = candidate;
        }
      }
    }
    
    // Threshold check
    if (!bestCandidate || bestScore < 40) {
      logger.warn(`Low confidence match for "${title}": score=${bestScore}`);
      return {};
    }
    
    // Fetch external IDs
    const detailUrl = bestCandidate.media_type === 'tv'
      ? `https://api.themoviedb.org/3/tv/${bestCandidate.id}?append_to_response=external_ids`
      : `https://api.themoviedb.org/3/movie/${bestCandidate.id}?append_to_response=external_ids`;
    
    const detail = await fetchTMDB(detailUrl);
    
    return {
      tmdbId: bestCandidate.id,
      imdbId: detail.external_ids?.imdb_id
    };
    
  } catch (error) {
    logger.error(`ID resolution error: ${error}`);
    return {};
  }
}

function calculateScore(candidate, query): number {
  let score = 0;
  
  // Title matching (0-50)
  const candidateTitleClean = cleanTitle(candidate.title || candidate.name);
  const queryTitleClean = cleanTitle(query.title);
  
  if (tokenEquals(candidateTitleClean, queryTitleClean)) {
    score += 50;
  } else if (contains(candidateTitleClean, queryTitleClean) || 
             contains(queryTitleClean, candidateTitleClean)) {
    score += 20;
  }
  
  // Year matching (35 points)
  if (query.year) {
    const candYear = candidate.media_type === 'tv'
      ? parseInt(candidate.first_air_date?.substring(0, 4))
      : parseInt(candidate.release_date?.substring(0, 4));
    
    if (candYear === query.year) score += 35;
  }
  
  // Rating proximity (0-10)
  if (query.imdbRating && candidate.vote_average) {
    const diff = Math.abs(candidate.vote_average - query.imdbRating);
    if (diff <= 0.5) score += 10;
    else if (diff <= 1.0) score += 5;
  }
  
  // Popularity bonus (0-5)
  score += Math.min(5, (candidate.popularity || 0) / 100);
  
  return score;
}
```

---

## 11. DEPLOYMENT GUIDE

### Docker Deployment

#### Dockerfile

```dockerfile
FROM node:20-alpine

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm ci --only=production

# Copy source
COPY dist/ ./dist/

# Environment
ENV NODE_ENV=production
ENV PORT=3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/health', (r) => {if (r.statusCode !== 200) throw new Error(r.statusCode)})"

EXPOSE 3000

CMD ["node", "dist/index.js"]
```

#### docker-compose.yml

```yaml
version: '3.8'

services:
  moviebox-addon:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - TMDB_API_KEY=${TMDB_API_KEY}
      - CACHE_BACKEND=redis
      - REDIS_URL=redis://redis:6379
      - LOG_LEVEL=info
    depends_on:
      - redis
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000/health"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 40s

  redis:
    image: redis:7-alpine
    volumes:
      - redis_data:/data
    restart: unless-stopped

volumes:
  redis_data:
```

### Deployment Targets

#### Railway.app
```bash
# 1. Connect GitHub repo
# 2. Set environment variables in dashboard:
#    - TMDB_API_KEY
#    - NODE_ENV=production

# 3. Deploy
railway up

# 4. Get URL
railway logs --service moviebox-addon
```

#### Render.com
```yaml
# render.yaml
services:
  - type: web
    name: moviebox-addon
    env: node
    plan: free
    buildCommand: npm ci && npm run build
    startCommand: node dist/index.js
    healthCheckPath: /health
    envVars:
      - key: TMDB_API_KEY
        scope: build,runtime
```

#### VPS (Ubuntu 22.04)
```bash
# 1. Install Node.js
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# 2. Clone & setup
git clone <repo> /opt/moviebox-addon
cd /opt/moviebox-addon
npm ci --only=production
npm run build

# 3. Create systemd service
sudo tee /etc/systemd/system/moviebox-addon.service > /dev/null <<EOF
[Unit]
Description=MovieBox Stremio Addon
After=network.target

[Service]
Type=simple
User=moviebox
WorkingDirectory=/opt/moviebox-addon
Environment="NODE_ENV=production"
Environment="TMDB_API_KEY=..."
ExecStart=/usr/bin/node dist/index.js
Restart=on-failure
RestartSec=10

[Install]
WantedBy=multi-user.target
EOF

# 4. Enable & start
sudo systemctl daemon-reload
sudo systemctl enable moviebox-addon
sudo systemctl start moviebox-addon

# 5. Verify
sudo systemctl status moviebox-addon
```

#### Cloudflare Tunnel
```bash
# 1. Install cloudflared
curl -L --output cloudflared.tgz https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64.tgz
tar -xzf cloudflared.tgz

# 2. Authenticate
./cloudflared tunnel login

# 3. Create tunnel config
mkdir ~/.cloudflared
cat > ~/.cloudflared/config.yml <<EOF
tunnel: moviebox-addon
credentials-file: /path/to/credentials.json

ingress:
  - hostname: moviebox.example.com
    service: http://localhost:3000
  - service: http_status:404
EOF

# 4. Run tunnel
./cloudflared tunnel run moviebox-addon
```

#### Fly.io
```bash
# 1. Install flyctl
curl -L https://fly.io/install.sh | sh

# 2. Login
fly auth login

# 3. Create app
fly launch

# 4. Deploy
fly deploy
```

---

## 12. SECURITY REVIEW & THREAT MODEL

### Authentication System Analysis

#### HMAC-MD5 Signature Security

**Current Implementation:**
```
Canonical String = METHOD\nACCEPT\nCONTENT_TYPE\nBODY_LENGTH\nTIMESTAMP\nBODY_HASH\nCANONICAL_PATH
Signature = HMAC_MD5(SecretKeyBase64Decoded, CanonicalString)
Header = "{timestamp}|2|{signature}"
```

**Security Assessment:**
- ✅ Uses HMAC (prevents tampering)
- ✅ Includes timestamp (prevents replay attacks)
- ✅ Includes URL path (prevents request redirect attacks)
- ✅ Includes body hash (prevents payload tampering)
- ⚠️ Uses MD5 (cryptographically weak, but acceptable for MAC if key is strong)
- ✅ Secret key is base64-encoded (prevents accidental exposure)

**Implementation:** USE AS-IS for API compatibility

#### X-Client-Token

**Purpose:** Timestamp-based request authentication  
**Format:** "{timestamp},{md5(reverse(timestamp))}"

**Security Assessment:**
- ⚠️ Predictable: Hash is deterministic from timestamp
- ⚠️ Low entropy: Only changes every millisecond
- Purpose: Likely for rate limiting / request sequencing

**Implementation:** USE AS-IS for API compatibility

#### Device Fingerprinting

**Current Approach:** Random Brand/Model from predefined list

**Threat Model:**
- Does NOT prevent account takeover (fingerprint easily spoofable)
- Does NOT prevent bot abuse (we generate random fingerprints)
- Purpose: Likely for analytics / usage tracking

**Recommendation:** 
- KEEP: Random generation prevents tracking individual users
- DO NOT: Attempt to persist fingerprints across requests

### Authorization Analysis

#### No Application-Level Authorization
- API endpoints accept **any valid client token**
- No user authentication required
- No API key per-user validation
- All requests treated equally

**Implication:** This is a **public/unauthenticated API** wrapped in timing+signature verification

**Recommendation:**
- Consider rate limiting per IP
- Consider implementing user-level quota if needed
- Assume MovieBox API itself enforces per-endpoint limits

### Request Signing Security

#### Vulnerability: Signature Bypass via Timestamp Manipulation?

**Analysis:**
```
Server receives: timestamp, signature, body
Server must validate: HMAC_MD5(secret, canonical_string_with_that_timestamp)

If server does NOT validate timestamp freshness:
  → Attacker could replay old valid signatures indefinitely
```

**Assessment:**  
MovieBox likely validates timestamp is recent (±30 seconds typical).  
Replay window is short enough to prevent useful attacks.

**Implementation:** Assume server validates. No workaround needed.

#### Vulnerability: Man-in-the-Middle (MITM)

**Current Protection:** HTTPS + HMAC signature
- ✅ HTTPS protects transport
- ✅ HMAC prevents modification in transit
- ⚠️ Attacker with secret key could forge requests

**Mitigation:** 
- Secret key is embedded in APK (MovieBox app)
- Reverse engineering the app reveals key
- This is acceptable for a public API (unauthenticated)

### Proprietary Mechanism Security Assessment

#### Secret Keys
```
⚠️ RISK: These are hardcoded in the Kotlin source
     → Assume they are already public
     → Treat as "unauthenticated access" rather than "secret"
     → If keys change, addon must be updated
     → Monitor MovieBox updates for key rotation
```

#### Canonical String Algorithm
```
✅ SAFE: Public algorithm, no security by obscurity
✅ SAFE: HMAC-MD5 is symmetric (both client/server use same algorithm)
✅ SAFE: Not reversible - cannot derive secret from signature
```

### Implementation Guidelines

```typescript
// ✅ DO: Implement HMAC-MD5 signing exactly as documented
// ✅ DO: Include all canonical string components
// ✅ DO: Use provided secret keys (they're known public anyway)
// ✅ DO: Validate response structure before parsing

// ❌ DON'T: Try to reverse-engineer or bypass signatures
// ❌ DON'T: Modify secret keys (won't work)
// ❌ DON'T: Assume authentication beyond timing/signature
// ❌ DON'T: Cache/persist authentication tokens beyond session
```

---

## 13. CODE GENERATION RULES & IMPLEMENTATION CONSTRAINTS

### What We WILL Implement

✅ **API HTTP Client** - Authenticated HTTP requests
✅ **HMAC-MD5 Signing** - Exact signature generation
✅ **Request/Response Parsing** - JSON parsing for all endpoints
✅ **Stream Extraction** - URL, quality, type detection
✅ **Metadata Enrichment** - TMDB + Cinemeta integration
✅ **Caching Layer** - TTL-based request caching
✅ **Error Handling** - Graceful fallbacks for API failures
✅ **TypeScript Types** - Full type safety
✅ **Stremio Adapter** - Manifest + Handler implementations
✅ **Express Server** - HTTP listener for Stremio

### What We WON'T Implement

❌ **Authentication/Authorization Bypass** - Use API as-is
❌ **Account Management** - No user accounts needed
❌ **Payment/Subscription** - Pass-through only
❌ **Content Upload** - Read-only access
❌ **Credential Stealing** - Secret keys are known public
❌ **Request Spoofing** - Don't lie about device fingerprints for security purposes
❌ **Rate Limit Circumvention** - Respect API throttling

### Secret Key Handling

```typescript
// ❌ WRONG: Try to obfuscate the secret key further
const secretKey = "definitely_not_the_key"; // INCORRECT

// ✅ CORRECT: Use environment variables (shown in .env.example)
const secretKey = process.env.MOVIEBOX_SECRET_KEY || 
  base64Decode("NzZpUmwwN3MweFNOOWpxbUVXQXQ3OUVCSlp1bElRSXNWNjRGWnIyTw==");
```

### Placeholder Patterns (If Needed)

If the addon needs to call an unknown endpoint:

```typescript
interface UnknownEndpointPlaceholder {
  // Purpose
  purpose: "Fetch additional metadata",
  
  // Known inputs
  inputs: {
    subjectId: string,
    parameters: Record<string, string>
  },
  
  // Expected outputs (inferred)
  expectedOutputSchema: {
    data: Record<string, unknown>
  },
  
  // Integration point in addon
  integrationPoint: "After stream extraction",
  
  // Implementation status
  status: "PLACEHOLDER - Requires reverse engineering"
}
```

---

## 14. IMPLEMENTATION ROADMAP

### Phase 1: Foundation (Week 1-2)
- [ ] Project setup (Express + TypeScript)
- [ ] HMAC-MD5 authentication module
- [ ] HTTP client with headers
- [ ] Basic error handling
- [ ] Unit tests for auth

### Phase 2: API Layer (Week 2-3)
- [ ] Implement all 8 endpoints
- [ ] Response parsing for each endpoint
- [ ] Device fingerprinting
- [ ] Request caching (Redis)
- [ ] Integration tests with real API

### Phase 3: Stremio Integration (Week 3-4)
- [ ] Manifest definition
- [ ] Stream handler (/stream/{type}/{id}.json)
- [ ] Metadata handler (optional)
- [ ] Catalog handler (optional)
- [ ] ID resolution (TMDB + Cinemeta)

### Phase 4: Metadata Enrichment (Week 4-5)
- [ ] TMDB API integration
- [ ] Cinemeta API integration
- [ ] Logo/poster fetching
- [ ] Cast/crew extraction
- [ ] Fallback strategies

### Phase 5: Polish & Deployment (Week 5-6)
- [ ] Performance optimization
- [ ] Error handling & logging
- [ ] Rate limiting
- [ ] Docker configuration
- [ ] Deployment to production (Railway/Render/VPS)
- [ ] Monitoring & alerting

### Phase 6: Advanced Features (Week 6+)
- [ ] Subtitle language preferences
- [ ] Quality preference settings
- [ ] Multi-language search
- [ ] Regional content filtering
- [ ] User feedback collection

---

## 15. FINAL REFERENCE: Quick Start

### Environment Variables
```
TMDB_API_KEY=1865f43a0549ca50d341dd9ab8b29f49
MOVIEBOX_API_BASE=https://api3.aoneroom.com
CINEMETA_URL=https://v3-cinemeta.strem.io
CACHE_TTL_MINUTES=720
REQUEST_TIMEOUT_MS=10000
REDIS_URL=redis://localhost:6379
LOG_LEVEL=info
NODE_ENV=production
PORT=3000
```

### Installation
```bash
npm install
npm run build
npm start
```

### Testing
```bash
# Add addon to Stremio
http://localhost:3000/manifest.json

# Search for content
curl http://localhost:3000/stream/movie/tt0816692.json

# Check health
curl http://localhost:3000/health
```

### Monitoring
```bash
# Logs
docker logs moviebox-addon

# Metrics (if enabled)
curl http://localhost:3000/metrics

# Health
curl http://localhost:3000/health
```

---

**Document Version:** 1.0  
**Last Updated:** 2026-06-21  
**Status:** Complete Technical Specification

---
