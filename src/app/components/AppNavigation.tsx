import { Icon } from '../../components/ui/Icon';
import type { ExplorerSection, PanelRoute } from '../navigation';

type Translate = (key: string) => string;

export function AppNavigation({
  t,
  desktop,
  sidebarOpen,
  renderedKind,
  onOpenSection,
  onExpand,
  onClose,
}: {
  t: Translate;
  desktop: boolean;
  sidebarOpen: boolean;
  renderedKind: NonNullable<PanelRoute>['kind'] | null;
  onOpenSection: (kind: ExplorerSection) => void;
  onExpand: () => void;
  onClose: () => void;
}) {
  return <nav className="map-action-dock" aria-label="Heritage walk">
    <button id="btnSearch" className="map-action-button" type="button" aria-current={renderedKind === 'search' || renderedKind === 'site' || !renderedKind ? 'page' : undefined} onClick={() => onOpenSection('search')}><Icon name="sites" /><span>{t('Explore')}</span></button>
    <button id="btnTrails" className="map-action-button" type="button" aria-current={renderedKind === 'trails' ? 'page' : undefined} onClick={() => onOpenSection('trails')}><Icon name="walks" /><span>{t('Walks')}</span></button>
    <button id="btnPassport" className="map-action-button" type="button" aria-current={renderedKind === 'progress' ? 'page' : undefined} onClick={() => onOpenSection('progress')}><Icon name="progress" /><span>{t('My Walk')}</span></button>
    {desktop && <button className="map-action-button sidebar-toggle" type="button" aria-label={sidebarOpen ? 'Collapse exploration sidebar' : 'Expand exploration sidebar'} aria-expanded={sidebarOpen} aria-controls="explorationPanel" onClick={() => { if (sidebarOpen) onClose(); else onExpand(); }}><Icon name="panel" /></button>}
  </nav>;
}
