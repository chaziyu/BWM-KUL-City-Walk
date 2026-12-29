import { useCallback, useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import type { Map as LeafletMap } from 'leaflet';
import { DEFAULT_CENTER, ZOOM } from '../../config/app-config';
import { BASEMAP_URL, BASEMAP_ATTRIBUTION } from './basemap';
import { VectorBasemap } from './VectorBasemap';
import { MapLayers } from './MapLayers';
import { useLocation } from './useLocation';
import { MapErrorBoundary } from './MapErrorBoundary';
import type { HeritageSite, SiteCategory, TrailPlan } from '../../types/domain';
import { Icon } from '../../components/ui/Icon';
import { readMapPack, type MapPack } from '../../services/offline-map';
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
export function HeritageMap({ sites, visited, filter, activeWalk, selectedSiteId, onClearWalk, onSelect, onStatus }: { filter: SiteCategory; activeWalk: TrailPlan | null; selectedSiteId?: string; onClearWalk: () => void; sites: HeritageSite[]; visited: string[]; onSelect: (site: HeritageSite) => void; onStatus: (message: string) => void }) {
  const mapRef = useRef<LeafletMap>(null);
  const [attempt, setAttempt] = useState(0);
  const [tileFailed, setTileFailed] = useState(false);
  const { t } = useLanguage();
  const [basemap, setBasemap] = useState<'vector' | 'offline' | 'raster'>('vector');
  const [pack, setPack] = useState<MapPack>();
  const useRasterFallback = useCallback(() => {
    void readMapPack().then(saved => {
      if (saved && navigator.serviceWorker?.controller) setPack(saved);
      setBasemap(current => current === 'vector' ? (saved && navigator.serviceWorker?.controller ? 'offline' : 'raster') : current);
    });
  }, []);
  const offlineFallback = useCallback(() => setBasemap(current => current === 'offline' ? 'raster' : current), []);
  useEffect(() => {
    let active = true;
    const check = () => { void readMapPack().then(saved => {
      if (!active) return;
      if (saved && navigator.serviceWorker?.controller && !navigator.onLine) {
        setPack(saved); setBasemap('offline');
      } else if (!saved) { setBasemap(current => current === 'offline' ? 'vector' : current); }
    }); };
    check();
    window.addEventListener('offline', check);
    window.addEventListener('bwm-offline-map-change', check);
    return () => { active = false; window.removeEventListener('offline', check); window.removeEventListener('bwm-offline-map-change', check); };
  }, []);
  const tileCounts = useRef({ ok: 0, error: 0 });
  const location = useLocation(onStatus);
  useEffect(() => {
    if (basemap !== 'raster') return;
    // A browser may never finish a failed tile request or emit Leaflet's load event.
    // Preserve catalogue access and show retry when no raster tile has loaded.
    const timer = setTimeout(() => { if (tileCounts.current.ok === 0) setTileFailed(true); }, 5000);
    return () => clearTimeout(timer);
  }, [basemap, attempt]);
  function retry() { tileCounts.current = { ok: 0, error: 0 }; setTileFailed(false); setBasemap('vector'); setAttempt(value => value + 1); }
  return <section className="map-view" aria-label="Heritage map" data-basemap={basemap}>
    <MapErrorBoundary key={attempt} onRetry={retry}>
      <MapContainer ref={mapRef} id="map" center={DEFAULT_CENTER} zoom={ZOOM} zoomControl={false} zoomAnimation={motionAllowed()} fadeAnimation={motionAllowed()} markerZoomAnimation={motionAllowed()} minZoom={14} maxZoom={20} maxBounds={[[3.13,101.67],[3.17,101.72]]} maxBoundsViscosity={1}>
        {basemap !== 'raster' ? <VectorBasemap key={basemap} pack={basemap === 'offline' ? pack : undefined} onFallback={basemap === 'offline' ? offlineFallback : useRasterFallback} /> : <TileLayer className="heritage-basemap" url={BASEMAP_URL} attribution={BASEMAP_ATTRIBUTION} maxNativeZoom={19} maxZoom={20} eventHandlers={{
          loading: () => { tileCounts.current = { ok: 0, error: 0 }; },
          tileload: () => { tileCounts.current.ok++; setTileFailed(false); },
          tileerror: () => { tileCounts.current.error++; },
          load: () => setTileFailed(tileCounts.current.error > 0 && tileCounts.current.ok === 0),
        }} />}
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
    {activeWalk ? <div className="walk-map-summary"><div><strong>{activeWalk.title}</strong><p>{activeWalk.stops.length} stops · ~{activeWalk.estimatedMinutes} min</p><small>Suggested stop sequence, not a walking path.</small>{activeWalk.stops.find(stop => !visited.includes(stop.site.id)) && <p>Next: {activeWalk.stops.find(stop => !visited.includes(stop.site.id))?.site.name}</p>}</div><button type="button" className="ui-icon-button" aria-label="Clear walk from map" onClick={onClearWalk}><Icon name="close" /></button></div> : <div className="map-legend" aria-label="Map legend"><span><i className="legend-dot must-dot" />Must visit</span><span><i className="legend-dot recommended-dot" />Recommended</span><span><i className="legend-dot visited-dot">✓</i>Visited</span></div>}
    {basemap === 'offline' && <div className="offline-map-notice" role="status">{t('Offline map · heritage area')} <button type="button" onClick={retry}>{t('Try online map')}</button></div>}
    {basemap === 'raster' && tileFailed && <div className="public-map-error" role="status"><p>Map tiles are unavailable. You can still explore sites.</p><button type="button" className="ui-button ui-button--secondary" onClick={retry}>Retry map</button></div>}
  </section>;
}
