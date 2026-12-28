import { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import type { Map as LeafletMap } from 'leaflet';
import { DEFAULT_CENTER, ZOOM } from '../../config/app-config';
import { BASEMAP_URL, BASEMAP_ATTRIBUTION } from './basemap';
import { MapLayers } from './MapLayers';
import { useLocation } from './useLocation';
import { MapErrorBoundary } from './MapErrorBoundary';
import type { HeritageSite, SiteCategory } from '../../types/domain';
import { Icon } from '../../components/ui/Icon';

function MapResize() {
  const map = useMap();
  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize({ pan: false }));
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);
  return null;
}

export function HeritageMap({ sites, visited, filter, onSelect, onStatus }: { filter: SiteCategory; sites: HeritageSite[]; visited: string[]; onSelect: (site: HeritageSite) => void; onStatus: (message: string) => void }) {
  const mapRef = useRef<LeafletMap>(null);
  const [attempt, setAttempt] = useState(0);
  const [tileFailed, setTileFailed] = useState(false);
  const tileCounts = useRef({ ok: 0, error: 0 });
  const location = useLocation(onStatus);
  function retry() { setTileFailed(false); setAttempt(value => value + 1); }
  return <section className="map-view" aria-label="Heritage map">
    <MapErrorBoundary key={attempt} onRetry={retry}>
      <MapContainer ref={mapRef} id="map" center={DEFAULT_CENTER} zoom={ZOOM} zoomControl={false} minZoom={14} maxZoom={20} maxBounds={[[3.13,101.67],[3.17,101.72]]} maxBoundsViscosity={1}>
        <TileLayer url={BASEMAP_URL} attribution={BASEMAP_ATTRIBUTION} maxNativeZoom={19} maxZoom={20} eventHandlers={{
          loading: () => { tileCounts.current = { ok: 0, error: 0 }; },
          tileload: () => { tileCounts.current.ok++; setTileFailed(false); },
          tileerror: () => { tileCounts.current.error++; },
          load: () => setTileFailed(tileCounts.current.error > 0 && tileCounts.current.ok === 0),
        }} />
        <MapResize />
        <MapLayers sites={sites} filter={filter} visited={visited} onSelect={onSelect} position={location.position} />
      </MapContainer>
    </MapErrorBoundary>
    <div id="mapUtilityRail" className="map-utility-rail" role="group" aria-label="Map controls">
      <button id="btnMapZoomIn" className="ui-icon-button map-utility-button" type="button" aria-label="Zoom in" onClick={() => mapRef.current?.zoomIn()}><Icon name="plus" /></button>
      <button id="btnMapZoomOut" className="ui-icon-button map-utility-button" type="button" aria-label="Zoom out" onClick={() => mapRef.current?.zoomOut()}><Icon name="minus" /></button>
      <button id="btnRecenter" className="ui-icon-button map-utility-button" type="button" aria-label="Recenter map" onClick={() => mapRef.current?.setView(DEFAULT_CENTER, ZOOM)}><Icon name="recenter" /></button>
      <button id="btnLocate" className="ui-icon-button map-utility-button" type="button" aria-label={location.enabled ? 'Stop location tracking' : 'Show my location'} aria-pressed={location.enabled} onClick={location.toggle}><Icon name="locate" /></button>
    </div>
    {tileFailed && <div className="public-map-error" role="status"><p>Map tiles are unavailable. You can still explore sites.</p><button type="button" className="ui-button ui-button--secondary" onClick={retry}>Retry map</button></div>}
  </section>;
}
