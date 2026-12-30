'use client';

import { useState } from 'react';
import { Search, Loader2 } from 'lucide-react';
import useSWR from 'swr';

interface SearchResult {
  id: string;
  name: string;
  posterUrl: string;
  type: 'movie' | 'series';
  year?: number;
  rating?: number;
}

const fetcher = async (url: string) => {
  const res = await fetch(url);
  if (!res.ok) {
    // If API fails, try with demo mode
    if (!url.includes('demo=true')) {
      const demoUrl = url + (url.includes('?') ? '&' : '?') + 'demo=true';
      return fetch(demoUrl).then((r) => r.json());
    }
    throw new Error('Search failed');
  }
  return res.json();
};

export function SearchTester() {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [demoMode, setDemoMode] = useState(false);

  const { data, isLoading, error } = useSWR(
    submitted && query
      ? `/api/admin/search?q=${encodeURIComponent(query)}&page=${page}${demoMode ? '&demo=true' : ''}`
      : null,
    fetcher,
    { revalidateOnFocus: false }
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setSubmitted(true);
  };

  const results: SearchResult[] = data?.results || [];

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold mb-4">Search Tester</h2>

        <form onSubmit={handleSearch} className="space-y-4 mb-4">
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search movies or series..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Searching...
                </>
              ) : (
                'Search'
              )}
            </button>
          </div>
          <label className="flex items-center gap-2 text-sm text-gray-600">
            <input
              type="checkbox"
              checked={demoMode}
              onChange={(e) => setDemoMode(e.target.checked)}
              className="w-4 h-4"
            />
            Use demo data (for testing without MovieBox API access)
          </label>
        </form>

        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            Error: {error.message || 'Failed to search'}
          </div>
        )}

        {submitted && isLoading && (
          <div className="flex justify-center py-8">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        )}

        {submitted && !isLoading && data && (
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              Found {results.length} results for "{query}"
            </p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {results.map((result) => (
                <div key={result.id} className="space-y-2">
                  <div className="relative aspect-video bg-gray-200 rounded-lg overflow-hidden">
                    {result.posterUrl ? (
                      <img
                        src={result.posterUrl}
                        alt={result.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">
                        No image
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="font-semibold text-sm truncate">{result.name}</p>
                    <p className="text-xs text-gray-500">
                      {result.type === 'series' ? 'Series' : 'Movie'}
                      {result.year && ` • ${result.year}`}
                    </p>
                    {result.rating && (
                      <p className="text-xs text-yellow-600">
                        ⭐ {result.rating.toFixed(1)}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {results.length === 0 && !isLoading && (
              <div className="text-center py-8 text-gray-500">
                No results found
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
