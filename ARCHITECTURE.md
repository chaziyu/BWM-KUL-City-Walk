# Public heritage walk architecture

The user-facing application uses React and strict TypeScript with declarative React Leaflet rendering.

- React owns navigation, catalogue/search, dialogs, walk progress, Story Walks and preferences. No global app controller or DOM template binding remains.
- Shared panels use native accessible HTML dialogs on mobile and inline sections on desktop without a UI framework dependency.
- React Leaflet owns the map camera, markers, polygons and tooltips. A lazy-loaded MapLibre GL layer renders the OpenFreeMap vector basemap; OSM raster tiles are a compatibility fallback. GPS is an opt-in React hook with cleanup; no global window.L or map controller remains. React Leaflet 5 uses the Hippocratic-2.1 license; review its terms before redistribution.
- Canonical heritage JSON and AJV validation remain authoritative. Original visitor and historical content is retained. All application modules use strict TypeScript; typed domain contracts and the trail engine are shared by UI features.
- Local persistence uses the same visited-ID key and rollback-compatible migration.
- Vite, shared plain CSS, Cloudflare Workers Static Assets and dependency-free Node local hosting remain. Cloudflare is the sole deployment target. The deployment uses static assets without a custom Worker script. Local hosting reads the global security policy from Cloudflare's public/_headers, excluding HSTS on loopback HTTP.
- `src/app/App.tsx` composes shared state and feature UI. `AppShell` owns the responsive frame; header, navigation and explorer panels are separate components. Catalogue loading, explorer navigation, PWA installation and persistent preferences each have a focused hook.
- Hash-based navigation supports direct site links and history without static host rewrites. Native dialogs and a small route parser avoid additional UI/router packages. The production build generates a content-hashed precache from Vite output and bounds on-demand heritage image caching. Remaining follow-up: validate vector rendering on actual mobile devices and review localized UI labels and translate original heritage records after content approval. CI must pass before merge.

The primary basemap uses OpenFreeMap Liberty vector tiles, with provider attribution and a CSP allowlist. The fallback uses OpenStreetMap standard raster tiles under its tile usage policy. The header, map viewport and navigation are separate grid rows; modal panels share one bounded scroll region, typography and restrained radii.

The contemporary heritage layout uses a collapsible desktop sidebar and three-item mobile navigation. Shared panels render inline on desktop and as native modal dialogs on mobile. App owns the active Story Walk preview; the map draws numbered stops and a dashed sequence, not a routed walking path.

Native-like interactions use one CSS motion system (110ms press, 180ms state, 210ms exit, 280ms entrance). Mobile panels slide from the bottom and dismiss with coordinated backdrop motion, drag feedback and an optional drag handle; dismissal completes once and cancels on unmount. Desktop panels animate content rather than map/layout geometry. Reduced-motion preferences disable these effects and programmatic map animations. Help restores the previous in-app route; closing an exploration panel replaces the current route rather than pushing a new empty history entry. Standalone display is preserved and installation guidance is hidden when installed.

Visitor language is stored locally; core navigation and panels support English, Malay and Simplified Chinese. Original English catalogue text remains authoritative. Cloudflare Web Analytics is configured in the HTML entry point using the public site token.

Site details use accessible Overview/History/Discover tabs, a fixed visitor action footer and a single scroll body. Mobile has compact/expanded sheet positions controlled by an explicit button, with existing drag-to-dismiss. Tab state, scroll positions and quiz selections are kept during tab switches.

Desktop site details are a centered native dialog (up to 960px wide and 92dvh) outside the inline panel context. The underlying catalogue or walk/progress panel remains mounted so its local state and scroll are retained. Overview uses a two-column photo/facts and visitor-information layout, History a bounded reading measure, and Discover contains the site quiz. Mobile retains the single-column compact/expanded sheet.

Desktop navigation uses a persistent 76px rail and a 260ms CSS grid-track transition. The hidden content panel stays mounted and inert, preserving its search and scroll state. A frame-coalesced ResizeObserver invalidates Leaflet size while preserving the geographic center and debouncing moveend. Reduced-motion mode disables the transition. Overview spacing and natural image sizing reduce unnecessary scroll; overflow remains accessible on short or enlarged-text displays.

Offline storage uses native Cache API for version-independent photographs and an explicitly downloaded bounded OpenFreeMap vector pack. The offline basemap uses a simplified self-contained vector style and synthetic same-origin tile URLs served only from cache by the service worker. No public raster prefetch, IndexedDB, additional backend storage or animation dependency. See README for policy and limitations.

The app-level useOfflineMap controller shares download progress, cancellation and persisted pack status between the main-map prompt and settings. Browser online/offline and service-worker controller changes update state; reconnect switches the basemap layer without remounting Leaflet. Dismissal is stored as a small localStorage preference.

Basemap transitions are controlled by a tested state machine: cache discovery precedes network initialization, active/pending layers overlap only during a bounded readiness handoff, and cached vector bytes are read directly through a MapLibre protocol. Saved packs remain Cache API data, not IndexedDB.
