# Public heritage walk architecture

Stage 2A migrates the user-facing application to React and strict TypeScript while retaining the verified Leaflet renderer behind a typed adapter.

- React owns navigation, catalogue/search, dialogs, walk progress, Story Walks and preferences. No global app controller or DOM template binding remains.
- Native accessible HTML dialogs provide modal focus and keyboard handling without a UI framework dependency.
- Leaflet has one React-owned lifecycle. Legacy tested map/geolocation rendering is isolated behind map-adapter.js; geolocation is opt-in.
- Canonical heritage JSON and AJV validation remain unchanged. Typed domain contracts and a TypeScript trail engine are shared by UI features.
- Local persistence uses the same visited-ID key and rollback-compatible migration.
- Vite, Tailwind, static Vercel and dependency-free Node local hosting remain.
- No server API, authentication or paid AI.
- Remaining follow-up: migrate the Leaflet adapter itself to typed React Leaflet, replace the custom service worker with generated precache, add shareable routing and real localization after translations are reviewed. CI must pass before merge.
