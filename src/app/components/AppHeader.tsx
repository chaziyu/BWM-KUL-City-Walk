import { Icon } from '../../components/ui/Icon';
import type { SiteCategory } from '../../types/domain';

type Translate = (key: string) => string;

export function AppHeader({
  t,
  filter,
  activeWalk,
  count,
  total,
  onChooseFilter,
  onOpenProgress,
  onOpenSettings,
}: {
  t: Translate;
  filter: SiteCategory;
  activeWalk: boolean;
  count: number;
  total: number;
  onChooseFilter: (category: SiteCategory) => void;
  onOpenProgress: () => void;
  onOpenSettings: () => void;
}) {
  return <header className="app-header">
    <div className="header-brand"><span className="brand-mark"><img src="/images/pwa/bwm-logo.png" width="32" height="32" alt="" /></span><div><h1>{t('KL Heritage Walk')}</h1><p>{t('Every street has a story')}</p></div></div>
    <div id="filterTabs" className="map-filter-tabs" role="group" aria-label="Filter heritage sites">
      <button id="tabMustVisit" className="map-filter-tab" type="button" aria-pressed={!activeWalk && filter === 'must_visit'} onClick={() => onChooseFilter('must_visit')}>{t('Must visit')}</button>
      <button id="tabRecommended" className="map-filter-tab" type="button" aria-pressed={!activeWalk && filter === 'recommended'} onClick={() => onChooseFilter('recommended')}>{t('Recommended')}</button>
    </div>
    <div className="header-actions"><button type="button" className="header-progress" aria-label={`My Walk, ${count} of ${total} visited`} onClick={onOpenProgress}><strong>{count}/{total}</strong><span> {t('visited')}</span></button><button id="btnHelp" type="button" className="ui-icon-button header-help" aria-label={t('Help and preferences')} onClick={onOpenSettings}><Icon name="help" /></button></div>
  </header>;
}
