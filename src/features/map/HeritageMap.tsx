import { useEffect, useRef, useState } from 'react';
import type { HeritageSite, SiteCategory } from '../../types/domain';
import { getProgress } from '../progress/progress';
import { createMapAdapter, type MapAdapter } from './map-adapter.js';

export function HeritageMap({ sites, visited, onSelect, onStatus, scale, onScale }: { sites: HeritageSite[]; visited: string[]; onSelect: (site: HeritageSite) => void; onStatus: (message: string) => void; scale: number; onScale: (next: number) => void }) {
  const container = useRef<HTMLDivElement>(null);
  const adapter = useRef<MapAdapter | null>(null);
  const latest = useRef({ visited, onSelect, onStatus });
  latest.current = { visited, onSelect, onStatus };
  const [filter, setFilter] = useState<SiteCategory>('must_visit');
  const filterRef = useRef(filter);
  filterRef.current = filter;
  const [attempt, setAttempt] = useState(0);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!container.current || !sites.length) return;
    let active = true;
    setReady(false);
    setFailed(false);
    const map = createMapAdapter({ container: container.current, sites,
      isVisited: id => latest.current.visited.includes(String(id)),
      onSelect: site => latest.current.onSelect(site),
      onStatus: message => latest.current.onStatus(message),
    });
    adapter.current = map;
    void map.initialize().then(() => {
      if (!active) return;
      map.filter(filterRef.current);
      map.refresh();
      setReady(true);
    }).catch(() => { if (active) { map.destroy(); setFailed(true); } });
    return () => { active = false; adapter.current = null; map.destroy(); };
  }, [sites, attempt]);
  useEffect(() => { if (ready) adapter.current?.refresh(); }, [visited, ready]);
  useEffect(() => { if (ready) adapter.current?.filter(filter); }, [filter, ready]);
  const { count, total } = getProgress(sites, visited);
  return <>
    <div id="map" ref={container} aria-label="Kuala Lumpur heritage map" />
    <div id="progress-container" className="map-progress-region"><div className="map-progress-card"><div className="map-progress-copy"><span>Trail progress</span><strong id="progressText">{count}/{total} Sites</strong></div><div className="map-progress-track" role="progressbar" aria-label="Must-visit heritage sites visited" aria-valuemin={0} aria-valuemax={total || 1} aria-valuenow={count}><div id="progressBar" className="map-progress-value" style={{ width: `${total ? count / total * 100 : 0}%` }} /></div></div></div>
    <div id="mapUtilityRail" className="map-utility-rail" role="group" aria-label="Display and map controls">
      <button id="btnUIScaleUp" className="ui-icon-button map-utility-button" type="button" aria-label="Increase interface size" disabled={scale >= 120} onClick={() => onScale(scale + 10)}>+</button>
      <button id="btnUIScaleDown" className="ui-icon-button map-utility-button" type="button" aria-label="Decrease interface size" disabled={scale <= 90} onClick={() => onScale(scale - 10)}>−</button>
      <button id="btnRecenter" className="ui-icon-button map-utility-button" type="button" aria-label="Recenter map" disabled={!ready} onClick={() => adapter.current?.recenter()}>⌂</button>
      <button id="btnLocate" className="ui-icon-button map-utility-button" type="button" aria-label="Show my location" disabled={!ready} onClick={() => adapter.current?.locate()}>◎</button>
    </div>
    <div id="filterTabs" className="map-filter-tabs" role="group" aria-label="Filter heritage sites"><button id="tabMustVisit" className="map-filter-tab" type="button" aria-pressed={filter === 'must_visit'} onClick={() => setFilter('must_visit')}>Must visit</button><button id="tabRecommended" className="map-filter-tab" type="button" aria-pressed={filter === 'recommended'} onClick={() => setFilter('recommended')}>Recommended</button></div>
    {failed && <div id="mapError" role="alert" className="public-map-error"><p>Unable to load the map. You can still browse heritage sites.</p><button id="retryMapBtn" type="button" className="ui-button ui-button--primary" onClick={() => setAttempt(value => value + 1)}>Retry map</button></div>}
  </>;
}
