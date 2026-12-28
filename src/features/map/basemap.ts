// Public, low-traffic map. See https://operations.osmfoundation.org/policies/tiles/.
// Never prefetch or service-worker-cache these third-party tiles.
export const BASEMAP_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
export const BASEMAP_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
