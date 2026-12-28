import { useState } from 'react';
import { divIcon, type PathOptions } from 'leaflet';
import { Circle, Marker, Polygon, Popup, Tooltip, useMapEvents } from 'react-leaflet';
import { POLYGON_OPACITY, ZOOM_THRESHOLD, ZOOM } from '../../config/app-config';
import type { Coordinates, HeritageSite, SiteCategory } from '../../types/domain';
import { renderAsPolygon, siteColors, visibleSites } from './map-domain';

function SitePopup({ site, onSelect }: { site: HeritageSite; onSelect: (site: HeritageSite) => void }) {
  return <Popup><div className="heritage-popup"><strong className="heritage-popup__title">{site.name}</strong><p className="heritage-popup__copy">{site.info}</p><button type="button" className="heritage-popup__button" onClick={() => onSelect(site)}>Read full history</button></div></Popup>;
}
const markerIcon = (category: SiteCategory, visited: boolean) => divIcon({
  className: `heritage-marker-wrapper ${category === 'must_visit' ? 'main-marker-pin' : 'bonus-marker-pin'}${visited ? ' marker-visited' : ''}`,
  html: '<span class="heritage-marker"><span class="heritage-marker__core"></span></span>',
  iconSize: [28, 34], iconAnchor: [14, 29], popupAnchor: [0, -27], tooltipAnchor: [0, -25],
});
const icons = {
  must_visit: [markerIcon('must_visit', false), markerIcon('must_visit', true)],
  recommended: [markerIcon('recommended', false), markerIcon('recommended', true)],
};
const locationIcon = divIcon({ className: 'user-pin-wrapper', html: '<div class="user-location-pin"></div>', iconSize: [20, 20], iconAnchor: [10, 10] });

export function MapLayers({ sites, filter, visited, onSelect, position }: { sites: HeritageSite[]; filter: SiteCategory; visited: string[]; onSelect: (site: HeritageSite) => void; position: { center: Coordinates; accuracy: number } | null }) {
  const [zoom, setZoom] = useState(ZOOM);
  const map = useMapEvents({ zoomend: () => setZoom(map.getZoom()) });
  return <>
    {visibleSites(sites, filter).map(site => {
      const isVisited = visited.includes(site.id);
      const colors = siteColors(site.category, isVisited);
      const style: PathOptions = { color: colors.markerColor, fillColor: colors.fillColor, fillOpacity: isVisited ? Math.min(.3, POLYGON_OPACITY + .08) : POLYGON_OPACITY, weight: 2, className: 'heritage-polygon' };
      if (renderAsPolygon(site, zoom, ZOOM_THRESHOLD) && site.coordinates.polygon) return <Polygon key={site.id} positions={site.coordinates.polygon} pathOptions={style}><Tooltip>{site.name}</Tooltip><SitePopup site={site} onSelect={onSelect} /></Polygon>;
      return <Marker key={site.id} position={site.coordinates.marker} icon={icons[site.category][isVisited ? 1 : 0]} title={site.name}><Tooltip>{site.name}</Tooltip><SitePopup site={site} onSelect={onSelect} /></Marker>;
    })}
    {position && <><Circle center={position.center} radius={position.accuracy} pathOptions={{ color: '#246B81', opacity: .38, fillOpacity: .06, weight: 1 }} /><Marker position={position.center} icon={locationIcon} title="Your location" /></>}
  </>;
}
