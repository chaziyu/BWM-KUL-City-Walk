# Public heritage walk architecture

Stage 1 removes the event-access system before the React/TypeScript migration.

- Browser-only Vite application: map, site catalogue, Story Walks, local progress, responsive UI.
- One local visited-ID array. Historical demo/visitor/admin progress is imported once without deleting rollback data. No authenticated or verified attendance.
- Leaflet and CARTO raster tiles; external Google Maps walking directions. GPS remains optional.
- Installation is opt-in via Help; offline app/content caching remains best-effort and does not include external tiles.
- No deployed API, Google Apps Script, Gemini calls, Redis, role quotas, or account/session infrastructure.
- Heritage content, optional questions and AI aliases remain in canonical JSON. The prior Gemini pipeline is recoverable from history; reintroduce only behind explicit server-side abuse and budget controls.
- React, full TypeScript, shared responsive UI, localization and generated service-worker precache are Stage 2, not part of this change.
