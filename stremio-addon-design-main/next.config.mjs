/** @type {import('next').NextConfig} */
const nextConfig = {
  images: { unoptimized: true },
  async rewrites() {
    return [
      { source: '/catalog/:type/:id.json', destination: '/api/catalog/:type/:id' },
      { source: '/meta/:type/:id.json', destination: '/api/meta/:type/:id' },
      { source: '/stream/:type/:id.json', destination: '/api/stream/:type/:id' },
    ];
  },
};
export default nextConfig;
