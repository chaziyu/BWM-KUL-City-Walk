import { useEffect, useState } from 'react';
import type { HeritageSite, SiteCategory, TrailPlan } from '../../types/domain';
import { navigatePanel, replacePanel, usePanelRoute, type ExplorerSection } from '../navigation';

export function useExplorer(desktop: boolean) {
  const panel = usePanelRoute();
  const [collapsed, setCollapsed] = useState(false);
  const [lastDesktopSection, setLastDesktopSection] = useState<ExplorerSection>('search');
  const [siteBackground, setSiteBackground] = useState<ExplorerSection | null>('search');
  const [activeWalk, setActiveWalk] = useState<TrailPlan | null>(null);
  const [filter, setFilter] = useState<SiteCategory>('must_visit');

  const openSection = (kind: ExplorerSection) => {
    setLastDesktopSection(kind);
    setCollapsed(false);
    navigatePanel({ kind });
  };

  const close = () => {
    if (desktop) document.querySelector<HTMLButtonElement>('.sidebar-toggle')?.focus();
    setCollapsed(true);
    replacePanel(null);
  };

  const selectSite = (site: HeritageSite) => {
    if (panel?.kind !== 'site') {
      setSiteBackground(panel?.kind === 'search' || panel?.kind === 'trails' || panel?.kind === 'progress'
        ? panel.kind : desktop && !collapsed ? lastDesktopSection : null);
    }
    navigatePanel({ kind: 'site', siteId: site.id });
  };

  const chooseFilter = (category: SiteCategory) => {
    setActiveWalk(null);
    setFilter(category);
  };

  const showWalk = (plan: TrailPlan) => {
    setActiveWalk(plan);
    if (!desktop) replacePanel(null);
  };

  const sidebarOpen = desktop && (panel?.kind === 'site' ? siteBackground !== null : !collapsed || (panel !== null && panel.kind !== 'help'));
  const contentKind = desktop && panel?.kind === 'site' ? siteBackground : panel?.kind === 'help' || !panel
    ? (sidebarOpen ? lastDesktopSection : null) : panel.kind;
  const renderedKind = desktop && !contentKind ? lastDesktopSection : contentKind;

  useEffect(() => {
    if (desktop && (contentKind === 'search' || contentKind === 'trails' || contentKind === 'progress')) setLastDesktopSection(contentKind);
  }, [desktop, contentKind]);

  function closeSite() {
    if (!desktop) {
      close();
      return;
    }
    setCollapsed(siteBackground === null);
    replacePanel(siteBackground ? { kind: siteBackground } : null);
  }

  function backToCatalogue() {
    setCollapsed(false);
    replacePanel({ kind: 'search' });
  }

  return {
    panel,
    activeWalk,
    filter,
    sidebarOpen,
    renderedKind,
    selectSite,
    chooseFilter,
    openSection,
    close,
    closeSite,
    backToCatalogue,
    showWalk,
    expandSidebar: () => openSection(lastDesktopSection),
    clearWalk: () => setActiveWalk(null),
  };
}
