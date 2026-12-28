# Public heritage walk architecture

Stage 2A migrates the user-facing application to React and strict TypeScript with declarative React Leaflet rendering.

- React owns navigation, catalogue/search, dialogs, walk progress, Story Walks and preferences. No global app controller or DOM template binding remains.
- Shared panels use native accessible HTML dialogs on mobile and inline sections on desktop without a UI framework dependency.
- React Leaflet owns map, markers, polygons, tooltips and tiles. GPS is an opt-in React hook with cleanup; no global window.L or map controller remains. React Leaflet 5 uses the Hippocratic-2.1 license; review its terms before redistribution.
- Canonical heritage JSON and AJV validation remain authoritative. Obsolete AI-only prompts have been removed; original visitor and historical content is retained. All application modules use strict TypeScript; typed domain contracts and the trail engine are shared by UI features.
- Local persistence uses the same visited-ID key and rollback-compatible migration.
- Vite, shared plain CSS, static Vercel and dependency-free Node local hosting remain.
- No server API, authentication or paid AI.
- Hash-based navigation supports direct site links and history without static host rewrites. Native dialogs and a small route parser avoid additional UI/router packages. Remaining follow-up: replace the custom service worker with generated precache and add real localization after translations are reviewed. CI must pass before merge.

The map uses OpenStreetMap standard raster tiles under its tile usage policy. The header, map viewport and navigation are separate grid rows; modal panels share one bounded scroll region, typography and restrained radii.

The contemporary heritage layout uses a collapsible desktop sidebar and three-item mobile navigation. Shared panels render inline on desktop and as native modal dialogs on mobile. App owns the active Story Walk preview; the map draws numbered stops and a dashed sequence, not a routed walking path. No additional dependencies.
