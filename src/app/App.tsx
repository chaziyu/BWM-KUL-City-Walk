import { useEffect, useState } from 'react';
import { LANGUAGES, useLanguage, type Language } from '../services/language';
import type { HeritageSite, SiteCategory, TrailPlan } from '../types/domain';
import { Icon } from '../components/ui/Icon';
import { getProgress } from '../features/progress/progress';
import { Dialog } from '../components/ui/Dialog';
import { OfflineStorage } from '../features/settings/OfflineStorage';
import { useOfflineMap } from '../services/useOfflineMap';
import { InlinePanelContext, useDesktopLayout } from '../components/ui/panel-context';
import { HeritageMap } from '../features/map/HeritageMap';
import { SiteSearch } from '../features/sites/SiteSearch';
import { SiteDetails } from '../features/sites/SiteDetails';
import { MyWalk } from '../features/progress/MyWalk';
import { useProgress } from '../features/progress/useProgress';
import { StoryWalks } from '../features/trails/StoryWalks';
import { loadSiteData } from '../features/sites/site-data';

import { dismissHelp, navigatePanel, replacePanel, usePanelRoute } from './navigation';
interface InstallPrompt extends Event { prompt(): Promise<unknown> }
const SCALE_KEY = 'jejak_ui_scale';
function readScale() {
  try { const value = Number(localStorage.getItem(SCALE_KEY) || 100); return Number.isFinite(value) ? Math.max(90, Math.min(120, value)) : 100; } catch { return 100; }
}
export function App() {
  const { language, setLanguage, t } = useLanguage();
  const [sites, setSites] = useState<HeritageSite[]>([]);
  const panel = usePanelRoute();
  const desktop = useDesktopLayout();
  const [collapsed, setCollapsed] = useState(false);
  const [lastDesktopSection, setLastDesktopSection] = useState<'search' | 'trails' | 'progress'>('search');
  const [siteBackground, setSiteBackground] = useState<'search' | 'trails' | 'progress' | null>('search');
  const [activeWalk, setActiveWalk] = useState<TrailPlan | null>(null);
  const [filter, setFilter] = useState<SiteCategory>('must_visit');
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);
  const [scale, setScale] = useState(readScale);
  const [notice, setNotice] = useState('');
  const [install, setInstall] = useState<InstallPrompt | null>(null);
  const [standalone, setStandalone] = useState(() => window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true);
  const progress = useProgress();
  const offline = useOfflineMap();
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
    const media = window.matchMedia('(display-mode: standalone)');
    const handleInstalled = () => { setStandalone(true); setInstall(null); };
    const handleDisplay = () => setStandalone(media.matches || (navigator as Navigator & { standalone?: boolean }).standalone === true);
    window.addEventListener('beforeinstallprompt', handlePrompt);
    window.addEventListener('appinstalled', handleInstalled);
    media.addEventListener('change', handleDisplay);
    return () => {
      window.removeEventListener('beforeinstallprompt', handlePrompt);
      window.removeEventListener('appinstalled', handleInstalled);
      media.removeEventListener('change', handleDisplay);
    };
  }, []);
  const selectSite = (site: HeritageSite) => {
    if (panel?.kind !== 'site') {
      setSiteBackground(panel?.kind === 'search' || panel?.kind === 'trails' || panel?.kind === 'progress'
        ? panel.kind : desktop && !collapsed ? lastDesktopSection : null);
    }
    navigatePanel({ kind: 'site', siteId: site.id });
  };
  const close = () => {
    if (desktop) document.querySelector<HTMLButtonElement>('.sidebar-toggle')?.focus();
    setCollapsed(true); replacePanel(null);
  };
  const openSection = (kind: 'search' | 'trails' | 'progress') => { setLastDesktopSection(kind); setCollapsed(false); navigatePanel({ kind }); };
  const chooseFilter = (category: SiteCategory) => { setActiveWalk(null); setFilter(category); };
  const showWalk = (plan: TrailPlan) => { setActiveWalk(plan); if (!desktop) replacePanel(null); };
  const sidebarOpen = desktop && (panel?.kind === 'site' ? siteBackground !== null : !collapsed || (panel !== null && panel.kind !== 'help'));
  const contentKind = desktop && panel?.kind === 'site' ? siteBackground : panel?.kind === 'help' || !panel ? (sidebarOpen ? lastDesktopSection : null) : panel.kind;
  // Preserve the mounted desktop panel while its rail collapses. Mobile still
  // mounts only the current sheet so there is never a hidden modal in the stack.
  const renderedKind = desktop && !contentKind ? lastDesktopSection : contentKind;
  useEffect(() => {
    if (desktop && (contentKind === 'search' || contentKind === 'trails' || contentKind === 'progress')) setLastDesktopSection(contentKind);
  }, [desktop, contentKind]);
  const closeSite = () => {
    if (!desktop) { close(); return; }
    setCollapsed(siteBackground === null);
    replacePanel(siteBackground ? { kind: siteBackground } : null);
  };
  const retry = () => setAttempt(value => value + 1);
  const selectedSite = panel?.kind === 'site' ? sites.find(site => site.id === panel.siteId) : undefined;
  const { count, total } = getProgress(sites, progress.visited);
  return <div className={`app-frame${sidebarOpen ? " sidebar-open" : ""}`}>
    <header className="app-header">
      <div className="header-brand"><span className="brand-mark"><img src="/images/pwa/bwm-logo.png" width="32" height="32" alt="" /></span><div><h1>{t("KL Heritage Walk")}</h1><p>{t("Every street has a story")}</p></div></div>
      <div id="filterTabs" className="map-filter-tabs" role="group" aria-label="Filter heritage sites">
        <button id="tabMustVisit" className="map-filter-tab" type="button" aria-pressed={!activeWalk && filter === 'must_visit'} onClick={() => chooseFilter('must_visit')}>{t("Must visit")}</button>
        <button id="tabRecommended" className="map-filter-tab" type="button" aria-pressed={!activeWalk && filter === 'recommended'} onClick={() => chooseFilter('recommended')}>{t("Recommended")}</button>
      </div>
      <div className="header-actions"><button type="button" className="header-progress" aria-label={`My Walk, ${count} of ${total} visited`} onClick={() => openSection('progress')}><strong>{count}/{total}</strong><span> {t('visited')}</span></button><button id="btnHelp" type="button" className="ui-icon-button header-help" aria-label={t("Help and preferences")} onClick={() => navigatePanel({ kind: 'help' })}><Icon name="help" /></button></div>
    </header>
    <main className="exploration-workspace" aria-label="Heritage exploration">
      <aside className="exploration-sidebar" aria-label="Explore heritage">
        <nav className="map-action-dock" aria-label="Heritage walk">
          <button id="btnSearch" className="map-action-button" type="button" aria-current={renderedKind === 'search' || renderedKind === 'site' || !renderedKind ? 'page' : undefined} onClick={() => openSection('search')}><Icon name="sites" /><span>{t("Explore")}</span></button>
          <button id="btnTrails" className="map-action-button" type="button" aria-current={renderedKind === 'trails' ? 'page' : undefined} onClick={() => openSection('trails')}><Icon name="walks" /><span>{t("Walks")}</span></button>
          <button id="btnPassport" className="map-action-button" type="button" aria-current={renderedKind === 'progress' ? 'page' : undefined} onClick={() => openSection('progress')}><Icon name="progress" /><span>{t("My Walk")}</span></button>
          {desktop && <button className="map-action-button sidebar-toggle" type="button" aria-label={sidebarOpen ? 'Collapse exploration sidebar' : 'Expand exploration sidebar'} aria-expanded={sidebarOpen} aria-controls="explorationPanel" onClick={() => { if (sidebarOpen) close(); else openSection(lastDesktopSection); }}><Icon name="panel" /></button>}
        </nav>
        <div id="explorationPanel" className="exploration-panel" inert={desktop && !sidebarOpen}>
          <InlinePanelContext.Provider value={desktop}>
            {renderedKind === 'search' && <SiteSearch sites={sites} filter={filter} visited={progress.visited} onSelect={selectSite} onClose={close} loading={loading} failed={failed} onRetry={retry} />}
            {renderedKind === 'trails' && <StoryWalks sites={sites} onSelect={selectSite} onClose={close} onShowWalk={showWalk} />}
            {renderedKind === 'progress' && <MyWalk sites={sites} visited={progress.visited} onSelect={selectSite} onReset={progress.reset} onClose={close} />}
          </InlinePanelContext.Provider>
        </div>
      </aside>
      <div className="map-region">
        <HeritageMap offline={offline} filter={filter} sites={sites} visited={progress.visited} activeWalk={activeWalk} selectedSiteId={selectedSite?.id} onClearWalk={() => setActiveWalk(null)} onSelect={selectSite} onStatus={setNotice} />
        {failed && <div className="public-map-error" role="alert"><p>Heritage data is unavailable.</p><button type="button" className="ui-button ui-button--primary" onClick={retry}>Retry</button></div>}
      </div>
    </main>
    {panel?.kind === 'site' && selectedSite && <SiteDetails key={selectedSite.id} site={selectedSite} visited={progress.visited.includes(selectedSite.id)} onToggle={() => progress.toggle(selectedSite.id)} onBack={desktop ? undefined : () => { setCollapsed(false); replacePanel({ kind: 'search' }); }} onClose={closeSite} />}
    {panel?.kind === 'site' && !selectedSite && <Dialog id="siteUnavailable" titleId="siteUnavailableTitle" title={loading ? "Loading site…" : "Site unavailable"} panelClass="passport-panel" closeId="closeUnavailable" closeLabel="Close" onClose={closeSite}>{!loading && <button type="button" className="ui-button ui-button--secondary" onClick={() => openSection('search')}>Browse sites</button>}</Dialog>}
    {(notice || progress.storageError) && <div className="public-status" role="status">{progress.storageError ? 'Progress could not be saved on this device.' : notice}<button type="button" aria-label="Dismiss notice" onClick={() => setNotice('')}>×</button></div>}
    {panel?.kind === 'help' && <Dialog id="helpModal" titleId="helpTitle" title={t("Help & settings")} panelClass="help-panel" closeId="closeHelpModal" closeLabel={t("Close help")} onClose={dismissHelp}>
      <section className="help-intro"><p>{t("Explore heritage sites, follow a walk and mark your visits.")}</p><p className="ui-copy">{t("Progress stays on this device. GPS is optional. Directions need internet access.")}</p></section>
      <section className="reading-section"><label htmlFor="appLanguage" className="ui-field-label">{t('Language')}</label><select id="appLanguage" className="ui-field" value={language} onChange={event => setLanguage(event.target.value as Language)}>{LANGUAGES.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}</select></section>
      <section className="reading-section"><h3>{t("Text size")}</h3><div className="reading-size"><button id="btnUIScaleDown" className="ui-icon-button" type="button" aria-label="Decrease text size" disabled={scale <= 90} onClick={() => setScale(Math.max(90, scale - 10))}><Icon name="minus" /></button><span>{scale}%</span><button id="btnUIScaleUp" className="ui-icon-button" type="button" aria-label="Increase text size" disabled={scale >= 120} onClick={() => setScale(Math.min(120, scale + 10))}><Icon name="plus" /></button></div></section>
      {!standalone && install && <button id="installAppBtn" className="ui-button ui-button--secondary" type="button" onClick={() => { void install.prompt().catch(() => setNotice('Use the browser menu to install the app.')); setInstall(null); }}>{t("Install app")}</button>}
      {!standalone && !install && <p className="install-hint">Install from your browser menu. On iPhone, use Share → Add to Home Screen.</p>}
      <OfflineStorage offline={offline} />
      <footer className="help-credit">Student project for Badan Warisan Malaysia. Not an official BWM service. Content rights belong to their respective owners.</footer>
    </Dialog>}
  </div>;
}
