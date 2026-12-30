import { useState } from 'react';
import { Dialog } from '../components/ui/Dialog';
import { useDesktopLayout } from '../components/ui/panel-context';
import { SiteDetails } from '../features/sites/SiteDetails';
import { getProgress } from '../features/progress/progress';
import { useProgress } from '../features/progress/useProgress';
import { useOfflineMap } from '../services/useOfflineMap';
import { dismissHelp, navigatePanel } from './navigation';
import { AppShell } from './AppShell';
import { AppHeader } from './components/AppHeader';
import { AppNavigation } from './components/AppNavigation';
import { ExplorerPanel } from './components/ExplorerPanel';
import { useCatalogue } from './hooks/useCatalogue';
import { useExplorer } from './hooks/useExplorer';
import { useInstallPrompt } from './hooks/useInstallPrompt';
import { SettingsPanel } from '../features/settings/SettingsPanel';
import { usePreferences } from '../features/settings/usePreferences';
import { HeritageMap } from '../features/map/HeritageMap';

export function App() {
  const desktop = useDesktopLayout();
  const preferences = usePreferences();
  const catalogue = useCatalogue();
  const explorer = useExplorer(desktop);
  const install = useInstallPrompt();
  const progress = useProgress();
  const offline = useOfflineMap();
  const [notice, setNotice] = useState('');

  const panel = explorer.panel;
  const selectedSite = panel?.kind === 'site'
    ? catalogue.sites.find(site => site.id === panel.siteId)
    : undefined;
  const { count, total } = getProgress(catalogue.sites, progress.visited);

  const header = <AppHeader
    t={preferences.t}
    filter={explorer.filter}
    activeWalk={Boolean(explorer.activeWalk)}
    count={count}
    total={total}
    onChooseFilter={explorer.chooseFilter}
    onOpenProgress={() => explorer.openSection('progress')}
    onOpenSettings={() => navigatePanel({ kind: 'help' })}
  />;

  const navigation = <AppNavigation
    t={preferences.t}
    desktop={desktop}
    sidebarOpen={explorer.sidebarOpen}
    renderedKind={explorer.renderedKind}
    onOpenSection={explorer.openSection}
    onExpand={explorer.expandSidebar}
    onClose={explorer.close}
  />;

  const explorerPanel = <ExplorerPanel
    kind={explorer.renderedKind}
    desktop={desktop}
    sites={catalogue.sites}
    filter={explorer.filter}
    visited={progress.visited}
    loading={catalogue.loading}
    failed={catalogue.failed}
    onRetry={catalogue.retry}
    onSelect={explorer.selectSite}
    onClose={explorer.close}
    onReset={progress.reset}
    onShowWalk={explorer.showWalk}
  />;

  const map = <>
    <HeritageMap
      offline={offline}
      filter={explorer.filter}
      sites={catalogue.sites}
      visited={progress.visited}
      activeWalk={explorer.activeWalk}
      selectedSiteId={selectedSite?.id}
      onClearWalk={explorer.clearWalk}
      onSelect={explorer.selectSite}
      onStatus={setNotice}
    />
    {catalogue.failed && <div className="public-map-error" role="alert"><p>Heritage data is unavailable.</p><button type="button" className="ui-button ui-button--primary" onClick={catalogue.retry}>Retry</button></div>}
  </>;

  const overlays = <>
    {explorer.panel?.kind === 'site' && selectedSite && <SiteDetails
      key={selectedSite.id}
      site={selectedSite}
      visited={progress.visited.includes(selectedSite.id)}
      onToggle={() => progress.toggle(selectedSite.id)}
      onBack={desktop ? undefined : explorer.backToCatalogue}
      onClose={explorer.closeSite}
    />}
    {explorer.panel?.kind === 'site' && !selectedSite && <Dialog id="siteUnavailable" titleId="siteUnavailableTitle" title={catalogue.loading ? 'Loading site…' : 'Site unavailable'} panelClass="passport-panel" closeId="closeUnavailable" closeLabel="Close" onClose={explorer.closeSite}>{!catalogue.loading && <button type="button" className="ui-button ui-button--secondary" onClick={() => explorer.openSection('search')}>Browse sites</button>}</Dialog>}
    {(notice || progress.storageError) && <div className="public-status" role="status">{progress.storageError ? 'Progress could not be saved on this device.' : notice}<button type="button" aria-label="Dismiss notice" onClick={() => setNotice('')}>×</button></div>}
    {panel?.kind === 'help' && <SettingsPanel
      t={preferences.t}
      language={preferences.language}
      setLanguage={preferences.setLanguage}
      scale={preferences.scale}
      setScale={preferences.setScale}
      standalone={install.standalone}
      canInstall={install.canInstall}
      onInstall={install.installApp}
      onInstallError={() => setNotice('Use the browser menu to install the app.')}
      offline={offline}
      onClose={dismissHelp}
    />}
  </>;

  return <AppShell
    desktop={desktop}
    sidebarOpen={explorer.sidebarOpen}
    header={header}
    navigation={navigation}
    explorer={explorerPanel}
    map={map}
  >{overlays}</AppShell>;
}
