# Public heritage walk architecture

Stage 2A migrates the user-facing application to React and strict TypeScript with declarative React Leaflet rendering.

- React owns navigation, catalogue/search, dialogs, walk progress, Story Walks and preferences. No global app controller or DOM template binding remains.
- Shared panels use native accessible HTML dialogs on mobile and inline sections on desktop without a UI framework dependency.
- React Leaflet owns the map camera, markers, polygons and tooltips. A lazy-loaded MapLibre GL layer renders the OpenFreeMap vector basemap; OSM raster tiles are a compatibility fallback. GPS is an opt-in React hook with cleanup; no global window.L or map controller remains. React Leaflet 5 uses the Hippocratic-2.1 license; review its terms before redistribution.
- Canonical heritage JSON and AJV validation remain authoritative. Obsolete AI-only prompts have been removed; original visitor and historical content is retained. All application modules use strict TypeScript; typed domain contracts and the trail engine are shared by UI features.
- Local persistence uses the same visited-ID key and rollback-compatible migration.
- Vite, shared plain CSS, Cloudflare Workers Static Assets and dependency-free Node local hosting remain. Cloudflare is the sole deployment target. Local hosting reads the global security policy from Cloudflare's public/_headers (excluding HSTS on loopback HTTP).
- The asset-first Cloudflare Worker exposes a non-inference AI binding status endpoint and an optional secret-protected fixed smoke test. Public inference is opt-in and fails closed without Turnstile credentials and the SQLite-backed Durable Object. Preset site/topic/language questions use only bounded catalogue context; the Durable Object provides atomic request reservations, daily inference caps, visitor limits and versioned answer caching. No KV or D1 is needed.
- Hash-based navigation supports direct site links and history without static host rewrites. Native dialogs and a small route parser avoid additional UI/router packages. The production build generates a content-hashed precache from Vite output and bounds on-demand heritage image caching. Remaining follow-up: validate vector rendering on actual mobile devices and review localized UI labels and translate original heritage records after content approval. CI must pass before merge.

The primary basemap uses OpenFreeMap Liberty vector tiles, with provider attribution and a CSP allowlist. The fallback uses OpenStreetMap standard raster tiles under its tile usage policy. The header, map viewport and navigation are separate grid rows; modal panels share one bounded scroll region, typography and restrained radii.

The contemporary heritage layout uses a collapsible desktop sidebar and three-item mobile navigation. Shared panels render inline on desktop and as native modal dialogs on mobile. App owns the active Story Walk preview; the map draws numbered stops and a dashed sequence, not a routed walking path.

Native-like interactions use one CSS motion system (110ms press, 180ms state, 210ms exit, 280ms entrance). Mobile panels slide from the bottom and dismiss with coordinated backdrop motion, drag feedback and an optional drag handle; dismissal completes once and cancels on unmount. Desktop panels animate content rather than map/layout geometry. Reduced-motion preferences disable these effects and programmatic map animations. Help restores the previous in-app route; closing an exploration panel replaces the current route rather than pushing a new empty history entry. Standalone display is preserved and installation guidance is hidden when installed.

Visitor language is stored locally; core navigation, panels and guide support English, Malay and Simplified Chinese. Original English catalogue text remains authoritative. Cloudflare Web Analytics is configured in the HTML entry point using the public site token.
