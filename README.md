# BWM KUL City Walk

A free, public, mobile-first heritage walking PWA for Kuala Lumpur. Independent student-originated prototype prepared for Badan Warisan Malaysia; not an official BWM-operated service. No license is declared: confirm permission before redistributing heritage content, branding or imagery.

## Features
- Interactive Leaflet map with CARTO Positron, site details and optional location.
- Searchable heritage catalogue and curated 30, 60 and 90-minute Story Walks.
- Local, reversible visited-site tracking (not verified attendance).
- Optional educational questions, external walking directions and installation.
- Cached same-origin content after first use; external map tiles and directions need internet.

No login, accounts, event passkeys, device registration, admin dashboard, or paid AI requests. Existing quiz and check-in progress is migrated into a single local record. The previous grounded Gemini implementation is available in Git history; public AI may return after safe budget and abuse controls are implemented.

## Development
Use Node matching .node-version and npm.
```sh
npm ci
npm run dev
npm run check
npm run test:browser
```
Deploy the Vite build to Vercel; no API keys or backend are required. Remove obsolete production environment secrets and disable the retired Apps Script integration separately if no other system uses it.

## Architecture
See [ARCHITECTURE.md](ARCHITECTURE.md). Heritage records and curated walks live under data/; run npm run validate:data after content edits. Map attribution: OpenStreetMap contributors and CARTO. Heritage materials: Badan Warisan Malaysia context and original project brief.
