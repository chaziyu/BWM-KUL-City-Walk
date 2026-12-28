import L from 'leaflet';
import { createCartoPositronLayer } from './basemap.js';
import { createMapController } from './map-controller.js';
import { DEFAULT_CENTER, ZOOM } from '../../config/app-config.js';

export function createMapAdapter({ container, sites, isVisited, onSelect, onStatus }) {
  const controller = createMapController({
    L, container, loadSites: async () => sites, createBasemapLayer: () => createCartoPositronLayer(L),
    getIsCompleted: isVisited, onSiteSelected: onSelect, onLocationStatus: status => onStatus(status.message),
    autoLocate: false,
  });
  return {
    initialize: () => controller.initMap(),
    destroy: () => controller.destroyMap(),
    refresh: () => sites.forEach(site => controller.refreshVisitedState(site.id)),
    filter: mode => controller.setFilterMode(mode),
    recenter: () => controller.recenter(DEFAULT_CENTER, ZOOM),
    locate: () => controller.startLocation(),
  };
}
