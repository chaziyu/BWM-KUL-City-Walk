# BWM KUL City Walk

A free, public, mobile-first React and TypeScript heritage walking PWA for Kuala Lumpur. Independent student-originated prototype prepared for Badan Warisan Malaysia; not an official BWM-operated service. No license is declared: confirm permission before redistributing heritage content, branding or imagery.

## Features
- Interactive Leaflet map with OpenStreetMap standard tiles, site details and optional location.
- Short visitor guides for all 24 sites, with original historical text available on demand.
- Zoom-aware markers and low-zoom groups for nearby sites.
- Responsive exploration sidebar on desktop and three-section mobile navigation.
- Searchable heritage catalogue and curated 30, 60 and 90-minute Story Walks, with numbered map previews of suggested stop sequences (not pedestrian routing).
- Local, reversible visited-site tracking (not verified attendance).
- One optional three-choice discovery question per site, with immediate explanations and no saved quiz results.
- External walking directions and optional installation.
- Cached same-origin content after first use; external map tiles and directions need internet.

No login, accounts, event passkeys, device registration, admin dashboard, or paid AI requests. Existing quiz and check-in progress is migrated into a single local record. The previous grounded Gemini implementation and retired AI-only catalogue prompts are available in Git history; public AI may return after safe budget and abuse controls are implemented.

## Development
Use Node.js 26 LTS matching `.node-version` and npm. CI builds once and runs desktop Chromium, mobile Chromium and mobile WebKit against the same dependency-free static server as the Windows launcher. Dependabot groups weekly npm and GitHub Actions updates; review major upgrades before merging.
```sh
npm ci
npm run dev
npm run check
npm run test:browser
```
Deploy the Vite build to Cloudflare Workers Static Assets; no API keys or backend are required. Vercel remains a rollback option. Remove obsolete production environment secrets and disable the retired Apps Script integration separately if no other system uses it.

## Cloudflare deployment

For the existing GitHub-connected Cloudflare Workers project, use production branch `main`, build command `npm run build`, and deploy command `npx wrangler deploy`. Set the dashboard build Node version to 26 (matching `.node-version`). The Worker name must match `wrangler.jsonc` (`bwm-kul-city-walk`); adjust the config if your imported project's name differs. The build outputs `dist/` and uses no Worker script or paid bindings. Security and cache headers are copied from `public/_headers`. For a Cloudflare Pages project instead, select Vite and output directory `dist`; no deploy command is needed.

The build generates a content-versioned service worker precache from the final Vite assets. Updates activate when old tabs close; catalogue data is available offline after successful precaching, and visited-site images are cached on demand (up to 64). Third-party map tiles are never precached. Existing progress stays origin-scoped; changing domains does not migrate it.

## Lightweight local hosting (Windows)
Double-click `Start Local.bat`. It installs build dependencies if missing, builds the latest source, then starts a dependency-free Node.js HTTP server and opens http://127.0.0.1:4174/ once listening. Keep the console open; Ctrl+C stops it.

For a previously built `dist/`, run `"Start Local.bat" --reuse` to skip npm and Vite entirely. From any platform, run `node scripts/serve-local.js` after building. Optional: set `BWM_LOCAL_PORT` before launch (default 4174). Keep the same port to preserve the browser's origin-scoped progress. The server binds only to loopback and serves only build output; it is not a LAN or production server. No Vercel CLI, database or API keys required.

The default basemap requires no API key for low-traffic interactive use, subject to the [OSM tile policy](https://operations.osmfoundation.org/policies/tiles/). Do not bulk download or precache tiles; use an alternative provider if traffic grows.

## Architecture
See [ARCHITECTURE.md](ARCHITECTURE.md). Heritage records and curated walks live under data/; run npm run validate:data after content edits. Map attribution: OpenStreetMap contributors. Heritage materials: Badan Warisan Malaysia context and original project brief.
