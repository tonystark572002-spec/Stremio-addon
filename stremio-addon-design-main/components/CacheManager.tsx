'use client';

import { useState } from 'react';
import { Trash2, RefreshCw, Loader2 } from 'lucide-react';
import useSWR from 'swr';
import toast from 'react-hot-toast';

interface CacheStats {
  timestamp: string;
  stats: {
    metadataSize: number;
    streamSize: number;
    totalSize: number;
    entries: number;
  };
}

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export function CacheManager() {
  const [clearing, setClearing] = useState<string | null>(null);
  const { data: cacheData, mutate } = useSWR<CacheStats>(
    '/api/admin/cache?action=stats',
    fetcher,
    { refreshInterval: 10000 }
  );

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  const handleClear = async (action: string) => {
    setClearing(action);
    try {
      const response = await fetch(`/api/admin/cache?action=${action}`);
      const data = await response.json();

      if (response.ok) {
        toast.success(data.message);
        mutate();
      } else {
        toast.error('Failed to clear cache');
      }
    } catch (error) {
      toast.error('Error clearing cache');
    } finally {
      setClearing(null);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center gap-2 mb-4">
        <Trash2 className="w-6 h-6" />
        <h2 className="text-2xl font-bold">Cache Management</h2>
      </div>

      {!cacheData ? (
        <div className="text-gray-500">Loading cache statistics...</div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 bg-gray-50 rounded">
              <p className="text-xs text-gray-600">Cache Entries</p>
              <p className="text-lg font-semibold">{cacheData.stats.entries}</p>
            </div>
            <div className="p-3 bg-gray-50 rounded">
              <p className="text-xs text-gray-600">Total Size</p>
              <p className="text-lg font-semibold">
                {formatBytes(cacheData.stats.totalSize)}
              </p>
            </div>
            <div className="p-3 bg-gray-50 rounded">
              <p className="text-xs text-gray-600">Metadata Cache</p>
              <p className="text-lg font-semibold">
                {formatBytes(cacheData.stats.metadataSize)}
              </p>
            </div>
            <div className="p-3 bg-gray-50 rounded">
              <p className="text-xs text-gray-600">Streams Cache</p>
              <p className="text-lg font-semibold">
                {formatBytes(cacheData.stats.streamSize)}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <button
              onClick={() => handleClear('clear')}
              disabled={clearing !== null}
              className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {clearing === 'clear' ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Clearing...
                </>
              ) : (
                <>
                  <Trash2 className="w-4 h-4" />
                  Clear All Caches
                </>
              )}
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => handleClear('clear-metadata')}
                disabled={clearing !== null}
                className="px-3 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-50 text-sm flex items-center justify-center gap-2"
              >
                {clearing === 'clear-metadata' ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <Trash2 className="w-3 h-3" />
                )}
                Clear Metadata
              </button>

              <button
                onClick={() => handleClear('clear-streams')}
                disabled={clearing !== null}
                className="px-3 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-50 text-sm flex items-center justify-center gap-2"
              >
                {clearing === 'clear-streams' ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <Trash2 className="w-3 h-3" />
                )}
                Clear Streams
              </button>
            </div>
          </div>

          <button
            onClick={() => mutate()}
            className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh Stats
          </button>

          <p className="text-xs text-gray-500 mt-4">
            Last updated: {new Date(cacheData.timestamp).toLocaleTimeString()}
          </p>
        </div>
      )}
    </div>
  );
}
