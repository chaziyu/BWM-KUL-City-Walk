import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import type { Map as LeafletMap } from 'leaflet';
import { DEFAULT_CENTER, ZOOM } from '../../config/app-config';
import { BASEMAP_URL, BASEMAP_ATTRIBUTION } from './basemap';
import { VectorBasemap } from './VectorBasemap';
import { basemapState, initialMapState } from './basemap-state';
import { MapLayers } from './MapLayers';
import { useLocation } from './useLocation';
import { MapErrorBoundary } from './MapErrorBoundary';
import type { HeritageSite, SiteCategory, TrailPlan } from '../../types/domain';
import { Icon } from '../../components/ui/Icon';
import { type OfflineMapState } from '../../services/useOfflineMap';
import { OfflineMapPrompt } from './OfflineMapPrompt';
import { useLanguage } from '../../services/language';

function motionAllowed() { return !window.matchMedia('(prefers-reduced-motion: reduce)').matches; }

function MapResize() {
  const map = useMap();
  useEffect(() => {
    let frame: number | undefined;
    const observer = new ResizeObserver(() => {
      if (frame !== undefined) return;
      frame = requestAnimationFrame(() => {
        frame = undefined;
        // Keep the geographic center and zoom as the grid track animates.
        // Debounce moveend so expensive overlay work waits until resizing settles.
        map.invalidateSize({ pan: true, animate: false, debounceMoveend: true });
      });
    });
    observer.observe(map.getContainer());
    return () => {
      observer.disconnect();
      if (frame !== undefined) cancelAnimationFrame(frame);
    };
  }, [map]);
  return null;
}

function FitWalk({ walk }: { walk: TrailPlan | null }) {
  const map = useMap();
  useEffect(() => {
    if (walk?.stops.length) map.fitBounds(walk.stops.map(stop => stop.site.coordinates.marker), { padding: [55,55], maxZoom: 17, animate: false });
  }, [walk, map]);
  return null;
}
export function HeritageMap({ offline, sites, visited, filter, activeWalk, selectedSiteId, onClearWalk, onSelect, onStatus }: { offline: OfflineMapState; filter: SiteCategory; activeWalk: TrailPlan | null; selectedSiteId?: string; onClearWalk: () => void; sites: HeritageSite[]; visited: string[]; onSelect: (site: HeritageSite) => void; onStatus: (message: string) => void }) {
  const mapRef = useRef<LeafletMap>(null);
  const [attempt, setAttempt] = useState(0);
  const [tileFailed, setTileFailed] = useState(false);
  const { t } = useLanguage();
  const [layers, dispatch] = useReducer(basemapState, initialMapState);
  const { pack, checked, online } = offline;
  // Retain the already-rendered local layer while a replacement loads, even
  // if the user removes its persistent pack in Settings.
  const retainedPack = useRef(pack);
  if (pack) retainedPack.current = pack;
  const displayedPack = pack ?? (layers.active === 'offline' ? retainedPack.current : null);
  const packId = pack?.createdAt ?? null;
  useEffect(() => { dispatch({ type: 'environment', checked, packId, online }); }, [checked, packId, online]);
  const vectorReady = useCallback(() => dispatch({ type: 'ready', layer: 'vector' }), []);
  const offlineReady = useCallback(() => dispatch({ type: 'ready', layer: 'offline' }), []);
  const vectorFailed = useCallback(() => dispatch({ type: 'failed', layer: 'vector' }), []);
  const offlineFailed = useCallback(() => dispatch({ type: 'failed', layer: 'offline' }), []);
  const basemap = layers.active ?? layers.pending ?? 'vector';
  const raster = layers.active === 'raster' || layers.pending === 'raster';
  const vector = layers.active === 'vector' || layers.pending === 'vector';
  const local = layers.active === 'offline' || layers.pending === 'offline';
  useEffect(() => {
    const container = mapRef.current?.getContainer();
    if (!container) return;
    if (layers.active === 'vector' || layers.active === 'offline') container.dataset.vectorReady = 'true';
    else delete container.dataset.vectorReady;
  }, [layers.active, attempt]);
  const tileCounts = useRef({ ok: 0, error: 0 });
  const location = useLocation(onStatus);
  useEffect(() => {
    tileCounts.current = { ok: 0, error: 0 };
    setTileFailed(false);
    if (!raster) return;
    // A browser may never finish a failed tile request or emit Leaflet's load event.
    // Preserve catalogue access and show retry when no raster tile has loaded.
    const timer = setTimeout(() => { if (tileCounts.current.ok === 0) setTileFailed(true); }, 5000);
    return () => clearTimeout(timer);
  }, [raster, attempt]);
  function retry() { tileCounts.current = { ok: 0, error: 0 }; setTileFailed(false); dispatch({ type: 'retry' }); }
  function retryMapError() { setAttempt(value => value + 1); retry(); }
  return <section className="map-view" aria-label="Heritage map" data-basemap={basemap} data-basemap-ready={layers.active ?? undefined} data-basemap-pending={layers.pending ?? undefined}>
    <MapErrorBoundary key={attempt} onRetry={retryMapError}>
      <MapContainer ref={mapRef} id="map" center={DEFAULT_CENTER} zoom={ZOOM} zoomControl={false} zoomAnimation={motionAllowed()} fadeAnimation={motionAllowed()} markerZoomAnimation={motionAllowed()} minZoom={14} maxZoom={20} maxBounds={[[3.13,101.67],[3.17,101.72]]} maxBoundsViscosity={1}>
        {raster && <TileLayer key="raster" className="heritage-basemap" opacity={layers.active && layers.active !== 'raster' ? 0 : 1} url={BASEMAP_URL} attribution={BASEMAP_ATTRIBUTION} maxNativeZoom={19} maxZoom={20} eventHandlers={{
          loading: () => { tileCounts.current = { ok: 0, error: 0 }; },
          tileload: () => { tileCounts.current.ok++; setTileFailed(false); dispatch({ type: 'ready', layer: 'raster' }); },
          tileerror: () => { tileCounts.current.error++; },
          load: () => setTileFailed(tileCounts.current.error > 0 && tileCounts.current.ok === 0),
        }} />}
        {vector && <VectorBasemap key="vector" visible={!layers.active || layers.active === 'vector'} onReady={vectorReady} onFallback={vectorFailed} />}
        {local && displayedPack && <VectorBasemap key="offline" visible={!layers.active || layers.active === 'offline'} pack={displayedPack} onReady={offlineReady} onFallback={offlineFailed} />}
        <MapResize />
        <FitWalk walk={activeWalk} />
        <MapLayers activeWalk={activeWalk} selectedSiteId={selectedSiteId} sites={sites} filter={filter} visited={visited} onSelect={onSelect} position={location.position} />
      </MapContainer>
    </MapErrorBoundary>
    <div id="mapUtilityRail" className="map-utility-rail" role="group" aria-label="Map controls">
      <button id="btnMapZoomIn" className="ui-icon-button map-utility-button" type="button" aria-label="Zoom in" onClick={() => mapRef.current?.zoomIn(1, { animate: motionAllowed() })}><Icon name="plus" /></button>
      <button id="btnMapZoomOut" className="ui-icon-button map-utility-button" type="button" aria-label="Zoom out" onClick={() => mapRef.current?.zoomOut(1, { animate: motionAllowed() })}><Icon name="minus" /></button>
      <button id="btnRecenter" className="ui-icon-button map-utility-button" type="button" aria-label="Recenter map" onClick={() => mapRef.current?.setView(DEFAULT_CENTER, ZOOM, { animate: motionAllowed() })}><Icon name="recenter" /></button>
      <button id="btnLocate" className="ui-icon-button map-utility-button" type="button" aria-label={location.enabled ? 'Stop location tracking' : 'Show my location'} aria-pressed={location.enabled} onClick={location.toggle}><Icon name="locate" /></button>
    </div>
    <OfflineMapPrompt offline={offline} activeWalk={Boolean(activeWalk)} />
    {activeWalk ? <div className="walk-map-summary"><div><strong>{activeWalk.title}</strong><p>{activeWalk.stops.length} stops · ~{activeWalk.estimatedMinutes} min</p><small>Suggested stop sequence, not a walking path.</small>{activeWalk.stops.find(stop => !visited.includes(stop.site.id)) && <p>Next: {activeWalk.stops.find(stop => !visited.includes(stop.site.id))?.site.name}</p>}</div><button type="button" className="ui-icon-button" aria-label="Clear walk from map" onClick={onClearWalk}><Icon name="close" /></button></div> : <div className="map-legend" aria-label="Map legend"><span><i className="legend-dot must-dot" />Must visit</span><span><i className="legend-dot recommended-dot" />Recommended</span><span><i className="legend-dot visited-dot">✓</i>Visited</span></div>}
    {layers.active === 'offline' && <div className="offline-map-notice" role="status">{t('Saved map · heritage area')}{online && layers.pending !== 'vector' && <> <button type="button" onClick={retry}>{t('Try online map')}</button></>}{layers.pending === 'vector' && <> · {t('Loading online map…')}</>}</div>}
    {basemap === 'raster' && tileFailed && <div className="public-map-error" role="status"><p>Map tiles are unavailable. You can still explore sites.</p><button type="button" className="ui-button ui-button--secondary" onClick={retry}>Retry map</button></div>}
  </section>;
}
