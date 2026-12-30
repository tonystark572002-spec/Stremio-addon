# Install in Stremio

This is a server-side addon. Stremio cannot install a ZIP file directly.

1. Deploy this project to a public HTTPS Node.js host (Vercel, Render, Railway, or your own server).
2. Wait for the deployment to finish.
3. Open `https://YOUR-DEPLOYED-DOMAIN/manifest.json` in a browser. It must return JSON.
4. In Stremio, open Add-ons → Add addon / Install via URL and paste that exact HTTPS URL.
5. Search for a title in the MovieBox Movies or MovieBox Series catalog.

Local development manifest URL: `http://localhost:3000/manifest.json` (only usable by devices that can reach your computer).

## Important limitations

- The catalog is search-driven. The supplied provider client does not include a verified popular/trending endpoint, so non-search catalog requests return an empty list.
- Protocol routes and series episode metadata have been corrected. Provider API compatibility and actual playback have not been verified against a live upstream service; the provider may change, require authorization, or be unreachable from a hosting provider.
- Only use content and streams you are authorized to access.
