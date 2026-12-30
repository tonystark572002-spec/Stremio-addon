'use client';

import { useEffect, useState } from 'react';
import { Activity, AlertCircle, CheckCircle } from 'lucide-react';
import useSWR from 'swr';

interface HealthData {
  status: 'healthy' | 'degraded' | 'unhealthy';
  timestamp: string;
  apiResponseTime: number;
  apiConnected: boolean;
  apiError?: string;
  message?: string;
  cache: {
    entries: number;
    totalSize: number;
    metadataSize: number;
    streamSize: number;
  };
  uptime: number;
  version: string;
}

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export function HealthStatus() {
  const { data: health, isLoading, error } = useSWR<HealthData>(
    '/api/admin/health',
    fetcher,
    { refreshInterval: 30000 } // Refresh every 30 seconds
  );

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  const formatUptime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center gap-2 mb-4">
        <Activity className="w-6 h-6" />
        <h2 className="text-2xl font-bold">Addon Status</h2>
      </div>

      {isLoading && (
        <div className="text-gray-500">Loading health status...</div>
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
          Failed to load health status
        </div>
      )}

      {health && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-4">
            {health.status === 'healthy' ? (
              <>
                <CheckCircle className="w-5 h-5 text-green-600" />
                <span className="text-green-600 font-semibold">Addon is Healthy</span>
              </>
            ) : health.status === 'degraded' ? (
              <>
                <AlertCircle className="w-5 h-5 text-yellow-600" />
                <span className="text-yellow-600 font-semibold">Addon is Degraded (Demo Mode)</span>
              </>
            ) : (
              <>
                <AlertCircle className="w-5 h-5 text-red-600" />
                <span className="text-red-600 font-semibold">Addon is Unhealthy</span>
              </>
            )}
          </div>

          {health.message && (
            <div className={`p-3 rounded text-sm ${
              health.status === 'healthy'
                ? 'bg-green-50 text-green-700'
                : health.status === 'degraded'
                ? 'bg-yellow-50 text-yellow-700'
                : 'bg-red-50 text-red-700'
            }`}>
              {health.message}
            </div>
          )}

          {health.apiError && (
            <div className="p-3 bg-yellow-50 border border-yellow-200 rounded text-sm text-yellow-700">
              API Error: {health.apiError}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 bg-gray-50 rounded">
              <p className="text-xs text-gray-600">API Response Time</p>
              <p className="text-lg font-semibold">{health.apiResponseTime}ms</p>
            </div>
            <div className="p-3 bg-gray-50 rounded">
              <p className="text-xs text-gray-600">API Connected</p>
              <p className="text-lg font-semibold">
                {health.apiConnected ? '✓ Yes' : '✗ No'}
              </p>
            </div>
            <div className="p-3 bg-gray-50 rounded">
              <p className="text-xs text-gray-600">Cache Entries</p>
              <p className="text-lg font-semibold">{health.cache.entries}</p>
            </div>
            <div className="p-3 bg-gray-50 rounded">
              <p className="text-xs text-gray-600">Cache Size</p>
              <p className="text-lg font-semibold">{formatBytes(health.cache.totalSize)}</p>
            </div>
            <div className="p-3 bg-gray-50 rounded">
              <p className="text-xs text-gray-600">Uptime</p>
              <p className="text-lg font-semibold">{formatUptime(health.uptime)}</p>
            </div>
            <div className="p-3 bg-gray-50 rounded">
              <p className="text-xs text-gray-600">Version</p>
              <p className="text-lg font-semibold">{health.version}</p>
            </div>
          </div>

          <div className="mt-4 p-3 bg-blue-50 rounded text-sm text-gray-600">
            <p>Last updated: {new Date(health.timestamp).toLocaleTimeString()}</p>
          </div>
        </div>
      )}
    </div>
  );
}
