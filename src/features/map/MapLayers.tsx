import { Fragment, useState } from 'react';
import { divIcon, type PathOptions } from 'leaflet';
import { Circle, Marker, Polygon, Popup, Tooltip, useMapEvents } from 'react-leaflet';
import { POLYGON_OPACITY, ZOOM_THRESHOLD, ZOOM } from '../../config/app-config';
import type { Coordinates, HeritageSite, SiteCategory } from '../../types/domain';
import { renderAsPolygon, siteColors, visibleSites } from './map-domain';

function SitePopup({ site, onSelect }: { site: HeritageSite; onSelect: (site: HeritageSite) => void }) {
  return <Popup maxWidth={240} minWidth={160} maxHeight={180}><div className="heritage-popup"><strong className="heritage-popup__title">{site.name}</strong><button type="button" className="heritage-popup__button" onClick={() => onSelect(site)}>View site details</button></div></Popup>;
}
function markerIcon(category: SiteCategory, visited: boolean, compact: boolean) {
  const size = compact ? 14 : 22;
  return divIcon({ className: `heritage-marker-wrapper ${category === 'must_visit' ? 'main-marker-pin' : 'bonus-marker-pin'}${visited ? ' marker-visited' : ''}${compact ? ' marker-compact' : ''}`,
    html: '<span class="heritage-marker"></span>', iconSize: [size, size], iconAnchor: [size / 2, size / 2], popupAnchor: [0, -size / 2], tooltipAnchor: [0, -size / 2] });
}
const icons = Object.fromEntries((['must_visit', 'recommended'] as const).map(category => [category, [false,true].map(visited => [markerIcon(category,visited,false), markerIcon(category,visited,true)])]));
const locationIcon = divIcon({ className: 'user-pin-wrapper', html: '<div class="user-location-pin"></div>', iconSize: [18, 18], iconAnchor: [9, 9] });

export function MapLayers({ sites, filter, visited, onSelect, position }: { sites: HeritageSite[]; filter: SiteCategory; visited: string[]; onSelect: (site: HeritageSite) => void; position: { center: Coordinates; accuracy: number } | null }) {
  const [zoom, setZoom] = useState(ZOOM);
  const map = useMapEvents({ zoomend: () => setZoom(map.getZoom()) });
  return <>
    {visibleSites(sites, filter).map(site => {
      const isVisited = visited.includes(site.id);
      const colors = siteColors(site.category, isVisited);
      const style: PathOptions = { color: colors.markerColor, fillColor: colors.fillColor, fillOpacity: isVisited ? Math.min(.3, POLYGON_OPACITY + .08) : POLYGON_OPACITY, weight: 2, className: 'heritage-polygon' };
      return <Fragment key={site.id}>
        {renderAsPolygon(site, zoom, ZOOM_THRESHOLD) && site.coordinates.polygon && <Polygon positions={site.coordinates.polygon} pathOptions={style} eventHandlers={{ click: () => onSelect(site) }} />}
        <Marker position={site.coordinates.marker} icon={icons[site.category][isVisited ? 1 : 0][zoom < 16 ? 1 : 0]} title={site.name} alt={site.name}><Tooltip>{site.name}</Tooltip><SitePopup site={site} onSelect={onSelect} /></Marker>
      </Fragment>;
    })}
    {position && <><Circle center={position.center} radius={position.accuracy} pathOptions={{ color: '#246B81', opacity: .38, fillOpacity: .06, weight: 1 }} /><Marker position={position.center} icon={locationIcon} title="Your location" /></>}
  </>;
}
