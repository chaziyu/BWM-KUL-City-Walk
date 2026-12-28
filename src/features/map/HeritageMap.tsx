import { useRef, useState } from 'react';
import { MapContainer, TileLayer } from 'react-leaflet';
import type { Map as LeafletMap } from 'leaflet';
import { DEFAULT_CENTER, ZOOM } from '../../config/app-config';
import { CARTO_POSITRON_URL, CARTO_POSITRON_ATTRIBUTION } from './basemap';
import { MapLayers } from './MapLayers';
import { useLocation } from './useLocation';
import { MapErrorBoundary } from './MapErrorBoundary';
import type { HeritageSite, SiteCategory } from '../../types/domain';
import { getProgress } from '../progress/progress';


export function HeritageMap({ sites, visited, onSelect, onStatus, scale, onScale }: { sites: HeritageSite[]; visited: string[]; onSelect: (site: HeritageSite) => void; onStatus: (message: string) => void; scale: number; onScale: (next: number) => void }) {
  const mapRef = useRef<LeafletMap>(null);
  const [filter, setFilter] = useState<SiteCategory>('must_visit');
  const [attempt, setAttempt] = useState(0);
  const location = useLocation(onStatus);
  const { count, total } = getProgress(sites, visited);
  return <>
    <MapErrorBoundary key={attempt} onRetry={() => setAttempt(value => value + 1)}>
      <MapContainer ref={mapRef} id="map" center={DEFAULT_CENTER} zoom={ZOOM} zoomControl={false} minZoom={14} maxZoom={20} maxBounds={[[3.13,101.67],[3.17,101.72]]} maxBoundsViscosity={1}>
        <TileLayer url={CARTO_POSITRON_URL} attribution={CARTO_POSITRON_ATTRIBUTION} maxZoom={20} opacity={.96} subdomains="abcd" />
        <MapLayers sites={sites} filter={filter} visited={visited} onSelect={onSelect} position={location.position} />
      </MapContainer>
    </MapErrorBoundary>
    <div id="progress-container" className="map-progress-region"><div className="map-progress-card"><div className="map-progress-copy"><span>Trail progress</span><strong id="progressText">{count}/{total} Sites</strong></div><div className="map-progress-track" role="progressbar" aria-label="Must-visit heritage sites visited" aria-valuemin={0} aria-valuemax={total || 1} aria-valuenow={count}><div id="progressBar" className="map-progress-value" style={{ width: `${total ? count / total * 100 : 0}%` }} /></div></div></div>
    <div id="mapUtilityRail" className="map-utility-rail" role="group" aria-label="Display and map controls">
      <button id="btnUIScaleUp" className="ui-icon-button map-utility-button" type="button" aria-label="Increase interface size" disabled={scale >= 120} onClick={() => onScale(scale + 10)}>+</button>
      <button id="btnUIScaleDown" className="ui-icon-button map-utility-button" type="button" aria-label="Decrease interface size" disabled={scale <= 90} onClick={() => onScale(scale - 10)}>−</button>
      <button id="btnRecenter" className="ui-icon-button map-utility-button" type="button" aria-label="Recenter map" onClick={() => mapRef.current?.setView(DEFAULT_CENTER, ZOOM)}>⌂</button>
      <button id="btnLocate" className="ui-icon-button map-utility-button" type="button" aria-label={location.enabled ? "Stop location tracking" : "Show my location"} aria-pressed={location.enabled} onClick={location.toggle}>◎</button>
    </div>
    <div id="filterTabs" className="map-filter-tabs" role="group" aria-label="Filter heritage sites"><button id="tabMustVisit" className="map-filter-tab" type="button" aria-pressed={filter === 'must_visit'} onClick={() => setFilter('must_visit')}>Must visit</button><button id="tabRecommended" className="map-filter-tab" type="button" aria-pressed={filter === 'recommended'} onClick={() => setFilter('recommended')}>Recommended</button></div>

  </>;
}
