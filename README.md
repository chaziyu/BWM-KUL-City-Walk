# BWM KUL City Walk

A free, public, mobile-first React and TypeScript heritage walking PWA for Kuala Lumpur. Independent student-originated prototype prepared for Badan Warisan Malaysia; not an official BWM-operated service. No license is declared: confirm permission before redistributing heritage content, branding or imagery.

## Features
- Interactive Leaflet map with a MapLibre/OpenFreeMap vector basemap and OpenStreetMap raster fallback, site details and optional location.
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
Deploy the Vite build to Cloudflare Workers Static Assets; no external AI API key is required. GitHub Actions validates the build; Cloudflare alone handles preview and production deployment. Remove obsolete production environment secrets and disable the retired Apps Script integration separately if no other system uses it.

## Cloudflare deployment

For the existing GitHub-connected Cloudflare Workers project, use production branch `main`, build command `npm run build`, and deploy command `npx wrangler deploy`. Set the dashboard build Node version to 26 (matching `.node-version`). The Worker name must match `wrangler.jsonc` (`bwm-kul-city-walk`); adjust the config if your imported project's name differs. The build outputs `dist/` and uses an asset-first Worker with the native AI binding. Public inference is disabled by default. Security and cache headers are copied from `public/_headers`. A Cloudflare Pages project can still host the static build but will not expose the Worker AI endpoints.

Check `/api/ai/status` after deployment: `bound: true` confirms the AI binding is available without consuming inference quota. For an optional private smoke test, set a random secret of at least 32 characters named `AI_TEST_TOKEN` under Worker Variables and Secrets, then send `POST /api/ai/smoke-test` with the secret in the Authorization Bearer header. It runs one fixed, capped Gemma 4 inference; never expose the secret in frontend code or logs. The private smoke test is disabled once public inference is enabled.

The build generates a content-versioned service worker precache from the final Vite assets. Updates activate when old tabs close; catalogue data is available offline after successful precaching, and visited-site images are cached on demand (up to 64). Third-party map tiles are never precached. Existing progress stays origin-scoped; changing domains does not migrate it.

## Lightweight local hosting (Windows)
Double-click `Start Local.bat`. It installs build dependencies if missing, builds the latest source, then starts a dependency-free Node.js HTTP server and opens http://127.0.0.1:4174/ once listening. Keep the console open; Ctrl+C stops it.

For a previously built `dist/`, run `"Start Local.bat" --reuse` to skip npm and Vite entirely. From any platform, run `node scripts/serve-local.js` after building. Optional: set `BWM_LOCAL_PORT` before launch (default 4174). Keep the same port to preserve the browser's origin-scoped progress. The server binds only to loopback and serves only build output; it is not a LAN or production server. No hosting CLI, database or API keys required.

The default [OpenFreeMap](https://openfreemap.org/) vector basemap requires no API key. Leaflet retains an OSM raster fallback for failed vector initialization or WebGL loss; the fallback is subject to the [OSM tile policy](https://operations.osmfoundation.org/policies/tiles/). Do not bulk download or precache third-party tiles.

## Architecture
See [ARCHITECTURE.md](ARCHITECTURE.md). Heritage records and curated walks live under data/; run npm run validate:data after content edits. Map attribution: OpenStreetMap contributors. Heritage materials: Badan Warisan Malaysia context and original project brief.

## AI guide, languages and analytics

The guide uses Workers AI Gemma 4 26B-A4B with thinking disabled and bounded completion tokens. It offers three fixed questions per site (history, architecture, heritage significance) in English, Bahasa Melayu and Simplified Chinese. Answers are grounded in the existing catalogue, not independently verified, and original records remain in English. The SQLite-backed `AI_GUARD` Durable Object is provisioned by Wrangler (including isolated previews). It atomically reserves at most 80 inference calls and 3,000 total guide requests per UTC day, with 12 requests per visitor/day and 3/minute. Cache hits do not consume inference reservations. Failed inference still consumes a reservation. The fixed cache keys are site/topic/language, invalidated by model/prompt/catalogue digest and expire after 30 days. There is no arbitrary prompt input and no raw IP storage. The 80-call cap is an application-level guard, not a precise neuron meter or account-wide spending guarantee; use Workers Free and monitor account-wide AI usage.

To enable on production only, create a managed Turnstile widget for the actual production hostname. Under Worker Settings > Variables and Secrets, set `TURNSTILE_SITE_KEY` (public key), `TURNSTILE_SECRET_KEY` (secret), and `AI_PUBLIC_ENABLED` to `true`. Store these as secrets so deployments do not overwrite them; do not commit credentials or put the secret in a VITE variable. Leave preview secrets unset unless testing with a separate widget. Check `/api/ai/status` for `publicInference: true`; the widget is loaded only when a visitor opens the AI guide. To disable inference, remove or change `AI_PUBLIC_ENABLED`. No KV, D1, R2 or additional AI provider is necessary.

Cloudflare Web Analytics is configured directly in `index.html` using the public production site token. No build environment variable is required. Do not also enable automatic beacon injection. The CSP permits only the Cloudflare analytics and Turnstile origins in addition to the existing map origins. No visitor questions, GPS or walk progress are sent by the app to analytics.

The PWA build generates 192/512px icons, a maskable Android icon and a 180px Apple touch icon from the existing BWM emblem. Absolute manifest URLs work even when Vite hashes the manifest into `/assets/`. The logo is also used in the responsive app header. Existing installed icons may be refreshed on the next browser manifest update or after reinstall. Original branding rights remain with BWM.

## Offline storage

Help & settings → Offline & storage lets visitors download a central Kuala Lumpur map, see estimated origin storage usage, cancel or remove the pack, and clear saved photographs or AI answers without affecting visit progress. The user-initiated map download uses OpenFreeMap's public vector TileJSON, a fixed heritage-area bounding box, zooms 12–16 (capped at the source maximum), one concurrent request, at most 1,500 tiles and 40 MiB of decoded tile bytes. It stops on errors and publishes the manifest only after completion. The simplified local style has buildings, roads and water but no street-name glyphs or sprites; site markers are local. Automatic fallback uses the pack when connectivity fails and WebGL/service worker support is available. Browser storage is best effort and may be evicted; directions and fresh AI require connectivity. No public OSM raster tiles are prefetched or persisted by the app. The OpenFreeMap offline policy is at https://openfreemap.org/tos/.

AI answers are locally saved for seven days (32 entries max, keyed by site/language/topic and catalogue build URL). Local hits do not consume inference or require Turnstile; every new request still does. Update the local guide revision when the backend model or prompt changes. Photographs use a separate stable Cache API namespace, bounded at 64, with network refresh and offline fallback. No IndexedDB, R2 or new package is required. A self-hosted PMTiles archive is a future alternative if the public vector service changes or greater offline coverage is required.

On the main map, a dismissible first-visit prompt offers the same explicit offline download as Settings. No map pack is prefetched without consent. The download controller belongs to the app, so switching panels does not cancel it. Saved maps are detected automatically, used when offline or when the online vector renderer fails, and the online layer is retried when the browser reconnects without resetting the map camera.

Basemap startup waits for the local pack check. A completed saved pack is rendered first using a local MapLibre protocol that reads Cache API directly, including before a service worker controls the page. During a layer change the old basemap remains visible until the candidate completes its visible tile rendering. A healthy online renderer can replace a cached startup map, while an unsuccessful candidate leaves the active map intact. No second renderer remains after a successful handoff.
