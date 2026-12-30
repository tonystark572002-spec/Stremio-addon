'use client';

import { useState } from 'react';
import { Film, Settings, BookOpen, Activity } from 'lucide-react';
import { HealthStatus } from '@/components/HealthStatus';
import { CacheManager } from '@/components/CacheManager';
import { SearchTester } from '@/components/SearchTester';
import { InstallationGuide } from '@/components/InstallationGuide';

type Tab = 'home' | 'search' | 'health' | 'cache' | 'installation';

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>('home');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="bg-black/50 backdrop-blur border-b border-slate-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg">
              <Film className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">MovieBox</h1>
              <p className="text-sm text-slate-400">Stremio Addon</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm text-slate-400">v1.0.0</p>
            <p className="text-xs text-slate-500">Status: <span className="text-green-400">Operational</span></p>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="bg-slate-800/50 border-b border-slate-700 sticky top-16 z-40">
        <div className="max-w-7xl mx-auto px-4 overflow-x-auto">
          <div className="flex gap-4 py-3">
            <button
              onClick={() => setActiveTab('home')}
              className={`px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-all ${
                activeTab === 'home'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2">
                <Film className="w-4 h-4" />
                Home
              </span>
            </button>
            <button
              onClick={() => setActiveTab('search')}
              className={`px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-all ${
                activeTab === 'search'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2">
                <Settings className="w-4 h-4" />
                Search Tester
              </span>
            </button>
            <button
              onClick={() => setActiveTab('health')}
              className={`px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-all ${
                activeTab === 'health'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2">
                <Activity className="w-4 h-4" />
                Health Status
              </span>
            </button>
            <button
              onClick={() => setActiveTab('cache')}
              className={`px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-all ${
                activeTab === 'cache'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2">
                <Settings className="w-4 h-4" />
                Cache Manager
              </span>
            </button>
            <button
              onClick={() => setActiveTab('installation')}
              className={`px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-all ${
                activeTab === 'installation'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2">
                <BookOpen className="w-4 h-4" />
                Installation
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {activeTab === 'home' && (
          <div className="space-y-6">
            <div className="bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg shadow-lg p-8 text-white">
              <h2 className="text-3xl font-bold mb-3">Welcome to MovieBox Stremio Addon</h2>
              <p className="text-lg text-blue-100 mb-4">
                A powerful streaming addon that brings MovieBox content directly to Stremio with multiple sources and subtitle support.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white/10 rounded-lg p-4 backdrop-blur">
                  <h3 className="font-semibold mb-2">🎬 Thousands of Titles</h3>
                  <p className="text-sm text-blue-100">Access a vast library of movies and TV series</p>
                </div>
                <div className="bg-white/10 rounded-lg p-4 backdrop-blur">
                  <h3 className="font-semibold mb-2">🌐 Multiple Sources</h3>
                  <p className="text-sm text-blue-100">Choose from multiple streaming sources per title</p>
                </div>
                <div className="bg-white/10 rounded-lg p-4 backdrop-blur">
                  <h3 className="font-semibold mb-2">📝 Subtitles</h3>
                  <p className="text-sm text-blue-100">Support for multiple subtitle languages</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 text-slate-100">
                <h3 className="text-xl font-bold mb-4">Quick Start</h3>
                <ol className="space-y-3 text-sm">
                  <li className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center font-bold">1</span>
                    <span>Go to Installation tab</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center font-bold">2</span>
                    <span>Copy the addon URL</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center font-bold">3</span>
                    <span>Add to Stremio</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center font-bold">4</span>
                    <span>Start watching!</span>
                  </li>
                </ol>
              </div>

              <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 text-slate-100">
                <h3 className="text-xl font-bold mb-4">Features</h3>
                <ul className="space-y-2 text-sm">
                  <li className="flex gap-2">
                    <span className="text-green-400">✓</span>
                    <span>Fast metadata caching (24 hours)</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-green-400">✓</span>
                    <span>Stream availability caching (4 hours)</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-green-400">✓</span>
                    <span>Quality-based stream ranking</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-green-400">✓</span>
                    <span>Multi-language subtitle support</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-green-400">✓</span>
                    <span>Admin dashboard & monitoring</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'search' && <SearchTester />}

        {activeTab === 'health' && <HealthStatus />}

        {activeTab === 'cache' && <CacheManager />}

        {activeTab === 'installation' && <InstallationGuide />}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-700 bg-black/30 mt-8">
        <div className="max-w-7xl mx-auto px-4 py-6 text-center text-slate-400 text-sm">
          <p>MovieBox Stremio Addon • Built with Next.js • © 2024</p>
          <p className="text-xs mt-2 text-slate-500">
            This addon requires MovieBox API access. Please ensure compliance with local laws.
          </p>
        </div>
      </footer>
    </div>
  );
}
