import { useEffect, useState } from 'react';
import type { HeritageSite, SiteCategory } from '../types/domain';
import { Icon } from '../components/ui/Icon';
import { getProgress } from '../features/progress/progress';
import { Dialog } from '../components/ui/Dialog';
import { HeritageMap } from '../features/map/HeritageMap';
import { SiteSearch } from '../features/sites/SiteSearch';
import { SiteDetails } from '../features/sites/SiteDetails';
import { MyWalk } from '../features/progress/MyWalk';
import { useProgress } from '../features/progress/useProgress';
import { StoryWalks } from '../features/trails/StoryWalks';
import { loadSiteData } from '../features/sites/site-data.js';

import { navigatePanel, usePanelRoute } from './navigation';
interface InstallPrompt extends Event { prompt(): Promise<unknown> }
const SCALE_KEY = 'jejak_ui_scale';
function readScale() {
  try { const value = Number(localStorage.getItem(SCALE_KEY) || 100); return Number.isFinite(value) ? Math.max(90, Math.min(120, value)) : 100; } catch { return 100; }
}
export function App() {
  const [sites, setSites] = useState<HeritageSite[]>([]);
  const panel = usePanelRoute();
  const [filter, setFilter] = useState<SiteCategory>('must_visit');
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);
  const [scale, setScale] = useState(readScale);
  const [notice, setNotice] = useState('');
  const [install, setInstall] = useState<InstallPrompt | null>(null);
  const progress = useProgress();
  useEffect(() => {
    let active = true;
    setLoading(true); setFailed(false);
    void loadSiteData().then(data => { if (active) { setSites(data); setLoading(false); } }, () => { if (active) { setFailed(true); setLoading(false); } });
    return () => { active = false; };
  }, [attempt]);
  useEffect(() => {
    document.documentElement.style.fontSize = `${scale}%`;
    try { localStorage.setItem(SCALE_KEY, String(scale)); } catch {}
  }, [scale]);
  useEffect(() => {
    const handlePrompt = (event: Event) => { event.preventDefault(); setInstall(event as InstallPrompt); };
    window.addEventListener('beforeinstallprompt', handlePrompt);
    return () => window.removeEventListener('beforeinstallprompt', handlePrompt);
  }, []);
  const selectSite = (site: HeritageSite) => navigatePanel({ kind: 'site', siteId: site.id });
  const close = () => navigatePanel(null);
  const retry = () => setAttempt(value => value + 1);
  const selectedSite = panel?.kind === 'site' ? sites.find(site => site.id === panel.siteId) : undefined;
  const { count, total } = getProgress(sites, progress.visited);
  return <div className="app-frame">
    <header className="app-header">
      <div className="header-brand"><h1>KL Heritage Walk</h1><p>Explore the city's history</p></div>
      <div id="filterTabs" className="map-filter-tabs" role="group" aria-label="Filter heritage sites">
        <button id="tabMustVisit" className="map-filter-tab" type="button" aria-pressed={filter === 'must_visit'} onClick={() => setFilter('must_visit')}>Must visit</button>
        <button id="tabRecommended" className="map-filter-tab" type="button" aria-pressed={filter === 'recommended'} onClick={() => setFilter('recommended')}>Recommended</button>
      </div>
      <button type="button" className="header-progress" onClick={() => navigatePanel({ kind: 'progress' })}><strong>{count}/{total}</strong><span> visited</span></button>
    </header>
    <main aria-label="Heritage exploration"><HeritageMap filter={filter} sites={sites} visited={progress.visited} onSelect={selectSite} onStatus={setNotice} /></main>
    <nav className="map-action-dock" aria-label="Heritage walk">
      <button id="btnSearch" className="map-action-button" type="button" onClick={() => navigatePanel({ kind: 'search' })}><Icon name="sites" /><span>Sites</span></button>
      <button id="btnTrails" className="map-action-button" type="button" onClick={() => navigatePanel({ kind: 'trails' })}><Icon name="walks" /><span>Story Walks</span></button>
      <button id="btnPassport" className="map-action-button" type="button" onClick={() => navigatePanel({ kind: 'progress' })}><Icon name="progress" /><span>My Walk</span></button>
      <button id="btnHelp" className="map-action-button" type="button" onClick={() => navigatePanel({ kind: 'help' })}><Icon name="help" /><span>Help</span></button>
    </nav>
    {failed && <div className="public-map-error" role="alert"><p>Heritage data is unavailable.</p><button type="button" className="ui-button ui-button--primary" onClick={retry}>Retry</button></div>}
    {(notice || progress.storageError) && <div className="public-status" role="status">{progress.storageError ? 'Progress could not be saved on this device.' : notice}<button type="button" aria-label="Dismiss notice" onClick={() => setNotice('')}>×</button></div>}
    {panel?.kind === 'search' && <SiteSearch sites={sites} onSelect={selectSite} onClose={close} loading={loading} failed={failed} onRetry={retry} />}
    {selectedSite && <SiteDetails key={selectedSite.id} site={selectedSite} visited={progress.visited.includes(selectedSite.id)} onToggle={() => progress.toggle(selectedSite.id)} onClose={close} />}
    {panel?.kind === 'site' && !selectedSite && <Dialog id="siteUnavailable" titleId="siteUnavailableTitle" title={loading ? "Loading site…" : "Site unavailable"} panelClass="passport-panel" closeId="closeUnavailable" closeLabel="Close" onClose={close}>{!loading && <button type="button" className="ui-button ui-button--secondary" onClick={() => navigatePanel({ kind: 'search' })}>Browse sites</button>}</Dialog>}
    {panel?.kind === 'trails' && <StoryWalks sites={sites} onSelect={selectSite} onClose={close} />}
    {panel?.kind === 'progress' && <MyWalk sites={sites} visited={progress.visited} onSelect={selectSite} onReset={progress.reset} onClose={close} />}
    {panel?.kind === 'help' && <Dialog id="helpModal" titleId="helpTitle" title="About this walk" panelClass="passport-panel" closeId="closeHelpModal" closeLabel="Close help" onClose={close}>
      <p className="ui-copy">Choose a site on the map or in Sites, follow a curated Story Walk, and mark places you visit. Progress stays on this device.</p>
      <p className="ui-copy">Location is optional. Map tiles and external directions need internet access; previously cached content may be available offline.</p>
      <section className="reading-section"><h3>Reading size</h3><div className="reading-size"><button id="btnUIScaleDown" className="ui-icon-button" type="button" aria-label="Decrease text size" disabled={scale <= 90} onClick={() => setScale(Math.max(90, scale - 10))}><Icon name="minus" /></button><span>{scale}%</span><button id="btnUIScaleUp" className="ui-icon-button" type="button" aria-label="Increase text size" disabled={scale >= 120} onClick={() => setScale(Math.min(120, scale + 10))}><Icon name="plus" /></button></div></section>
      {install && <button id="installAppBtn" className="ui-button ui-button--secondary" type="button" onClick={() => { void install.prompt().catch(() => setNotice('Use the browser menu to install the app.')); setInstall(null); }}>Install app</button>}
      <p className="ui-copy">Independent student-originated prototype prepared for Badan Warisan Malaysia; not an official BWM service. Heritage materials and branding remain subject to their owners' permissions.</p>
    </Dialog>}
  </div>;
}
