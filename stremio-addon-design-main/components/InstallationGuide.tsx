'use client';

import { Copy, CheckCircle } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';

export function InstallationGuide() {
  const [copied, setCopied] = useState<string | null>(null);

  const installationUrl = `${typeof window !== 'undefined' ? window.location.origin : ''}/manifest.json`;

  const copyToClipboard = (text: string, id: string) => {
    const copySuccess = () => {
      setCopied(id);
      toast.success('Copied to clipboard!');
      setTimeout(() => setCopied(null), 2000);
    };

    const copyFallback = () => {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        copySuccess();
      } catch {
        toast.error('Copy failed. Please copy manually.');
      } finally {
        document.body.removeChild(textarea);
      }
    };

    // Try modern Clipboard API first
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(copySuccess).catch(() => {
        copyFallback();
      });
    } else {
      // Fallback for iframe or insecure contexts
      copyFallback();
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-2xl font-bold mb-4">Installation Instructions</h2>

      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold mb-3">Step 1: Copy Addon URL</h3>
          <p className="text-gray-600 mb-3">
            Copy the URL below and use it to install the addon in Stremio.
          </p>
          <div className="flex gap-2">
            <input
              type="text"
              value={installationUrl}
              readOnly
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-sm"
            />
            <button
              onClick={() => copyToClipboard(installationUrl, 'url')}
              className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
            >
              {copied === 'url' ? (
                <>
                  <CheckCircle className="w-4 h-4" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Copy
                </>
              )}
            </button>
          </div>
        </div>

        <div>
          <h3 className="text-lg font-semibold mb-3">Step 2: Install in Stremio</h3>
          <ol className="list-decimal list-inside space-y-2 text-gray-600">
            <li>Open Stremio application on your device</li>
            <li>Go to Settings → Addons</li>
            <li>Click the &quot;+&quot; button to add a new addon</li>
            <li>Paste the URL from Step 1</li>
            <li>Click Install</li>
            <li>The MovieBox addon will appear in your addons list</li>
          </ol>
        </div>

        <div>
          <h3 className="text-lg font-semibold mb-3">Step 3: Use the Addon</h3>
          <ol className="list-decimal list-inside space-y-2 text-gray-600">
            <li>Search for a movie or series in Stremio</li>
            <li>Select the content and click &quot;Get streams&quot;</li>
            <li>MovieBox sources will appear with available options</li>
            <li>Choose your preferred source and quality</li>
            <li>Enjoy watching!</li>
          </ol>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="font-semibold text-blue-900 mb-2">API Endpoints</h4>
          <div className="space-y-2 text-sm text-blue-800">
            <p>
              <strong>Manifest:</strong> <code className="bg-blue-100 px-2 py-1 rounded">/manifest.json</code>
            </p>
            <p>
              <strong>Search:</strong> <code className="bg-blue-100 px-2 py-1 rounded">/catalog/[type]/[id].json</code>
            </p>
            <p>
              <strong>Metadata:</strong> <code className="bg-blue-100 px-2 py-1 rounded">/meta/[type]/[id].json</code>
            </p>
            <p>
              <strong>Streams:</strong> <code className="bg-blue-100 px-2 py-1 rounded">/stream/[type]/[id].json</code>
            </p>
          </div>
        </div>

        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <h4 className="font-semibold text-green-900 mb-2">Admin Endpoints</h4>
          <div className="space-y-2 text-sm text-green-800">
            <p>
              <strong>Health:</strong> <code className="bg-green-100 px-2 py-1 rounded">/api/admin/health</code>
            </p>
            <p>
              <strong>Search Test:</strong> <code className="bg-green-100 px-2 py-1 rounded">/api/admin/search?q=query</code>
            </p>
            <p>
              <strong>Cache Stats:</strong> <code className="bg-green-100 px-2 py-1 rounded">/api/admin/cache?action=stats</code>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
