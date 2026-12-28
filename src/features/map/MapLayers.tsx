import { Fragment, useState } from 'react';
import { divIcon, type PathOptions } from 'leaflet';
import { Circle, Marker, Polygon, Tooltip, useMap, useMapEvents } from 'react-leaflet';
import { POLYGON_OPACITY, ZOOM_THRESHOLD } from '../../config/app-config';
import type { Coordinates, HeritageSite, SiteCategory } from '../../types/domain';
import { groupNearbySites, markerDiameter, renderAsPolygon, siteColors, visibleSites } from './map-domain';

const icons = new Map<string, ReturnType<typeof divIcon>>();
function markerIcon(category: SiteCategory, visited: boolean, zoom: number) {
  const size = markerDiameter(zoom);
  const key = `${category}-${visited}-${size}`;
  const existing = icons.get(key);
  if (existing) return existing;
  const icon = divIcon({ className: `heritage-marker-wrapper ${category === 'must_visit' ? 'main-marker-pin' : 'bonus-marker-pin'}${visited ? ' marker-visited' : ''}${size < 16 ? ' marker-compact' : ''}`,
    html: '<span class="heritage-marker"></span>', iconSize: [size, size], iconAnchor: [size / 2, size / 2], tooltipAnchor: [0, -size / 2] });
  icons.set(key, icon);
  return icon;
}
function clusterIcon(count: number) {
  return divIcon({ className: 'heritage-cluster', html: `<span>${count}</span>`, iconSize: [28,28], iconAnchor: [14,14], tooltipAnchor: [0,-14] });
}
const locationIcon = divIcon({ className: 'user-pin-wrapper', html: '<div class="user-location-pin"></div>', iconSize: [18, 18], iconAnchor: [9, 9] });

export function MapLayers({ sites, filter, visited, onSelect, position }: { sites: HeritageSite[]; filter: SiteCategory; visited: string[]; onSelect: (site: HeritageSite) => void; position: { center: Coordinates; accuracy: number } | null }) {
  const map = useMap();
  const [zoom, setZoom] = useState(() => map.getZoom());
  useMapEvents({ zoomend: () => setZoom(map.getZoom()) });
  const visible = visibleSites(sites, filter);
  const groups = zoom <= 15 ? groupNearbySites(visible, site => map.project(site.coordinates.marker, zoom), 25) : visible.map(site => [site]);
  return <>
    {groups.map(group => {
      const site = group[0];
      if (group.length > 1) {
        const center: Coordinates = [group.reduce((sum, item) => sum + item.coordinates.marker[0], 0) / group.length, group.reduce((sum, item) => sum + item.coordinates.marker[1], 0) / group.length];
        const label = `${group.length} heritage sites — zoom in`;
        return <Marker key={`cluster-${group.map(item => item.id).join('-')}`} position={center} icon={clusterIcon(group.length)} title={label} alt={label} eventHandlers={{ click: () => map.setView(center, Math.min(16, zoom + 1)) }}><Tooltip>{label}</Tooltip></Marker>;
      }
      const isVisited = visited.includes(site.id);
      const colors = siteColors(site.category, isVisited);
      const style: PathOptions = { color: colors.markerColor, fillColor: colors.fillColor, fillOpacity: isVisited ? Math.min(.3, POLYGON_OPACITY + .08) : POLYGON_OPACITY, weight: 2, className: 'heritage-polygon' };
      return <Fragment key={site.id}>
        {renderAsPolygon(site, zoom, Math.max(18, ZOOM_THRESHOLD)) && site.coordinates.polygon && <Polygon positions={site.coordinates.polygon} pathOptions={style} eventHandlers={{ click: () => onSelect(site) }} />}
        <Marker position={site.coordinates.marker} icon={markerIcon(site.category, isVisited, zoom)} title={site.name} alt={site.name} eventHandlers={{ click: () => onSelect(site) }}><Tooltip>{site.name}</Tooltip></Marker>
      </Fragment>;
    })}
    {position && <><Circle center={position.center} radius={position.accuracy} pathOptions={{ color: '#246B81', opacity: .38, fillOpacity: .06, weight: 1 }} /><Marker position={position.center} icon={locationIcon} title="Your location" /></>}
  </>;
}
