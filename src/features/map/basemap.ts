// Public, low-traffic map. See https://operations.osmfoundation.org/policies/tiles/.
// Never prefetch or service-worker-cache these third-party tiles.
export const BASEMAP_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
export const BASEMAP_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

// Default vector basemap; the OSM raster endpoint above is only a compatibility fallback.
export const VECTOR_STYLE_URL = 'https://tiles.openfreemap.org/styles/liberty';
export const VECTOR_ATTRIBUTION = '<a href="https://openfreemap.org/">OpenFreeMap</a> · <a href="https://www.openmaptiles.org/">OpenMapTiles</a> · ' + BASEMAP_ATTRIBUTION;
