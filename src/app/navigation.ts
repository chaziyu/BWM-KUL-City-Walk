import { useSyncExternalStore } from 'react';
export type ExplorerSection = 'search' | 'trails' | 'progress';
export type PanelRoute = { kind: 'search' | 'trails' | 'progress' | 'help' } | { kind: 'site'; siteId: string } | null;
export function parsePanel(hash: string): PanelRoute {
  const value = hash.replace(/^#\/?/, '');
  if (value === 'search' || value === 'trails' || value === 'progress' || value === 'help') return { kind: value };
  if (value.startsWith('site/')) {
    try { const siteId = decodeURIComponent(value.slice(5)); return siteId ? { kind: 'site', siteId } : null; } catch { return null; }
  }
  return null;
}
export function panelHash(panel: PanelRoute) {
  if (!panel) return '';
  return panel.kind === 'site' ? '#/site/' + encodeURIComponent(panel.siteId) : '#/' + panel.kind;
}
function subscribe(callback: () => void) {
  window.addEventListener('hashchange', callback);
  window.addEventListener('popstate', callback);
  return () => { window.removeEventListener('hashchange', callback); window.removeEventListener('popstate', callback); };
}
const snapshot = () => window.location.hash;
export function usePanelRoute() {
  const hash = useSyncExternalStore(subscribe, snapshot);
  return parsePanel(hash);
}
function changePanel(panel: PanelRoute, replace: boolean) {
  const hash = panelHash(panel);
  if (hash === window.location.hash) return;
  const url = window.location.pathname + window.location.search + hash;
  if (replace) window.history.replaceState(null, '', url);
  else window.history.pushState({ heritagePanel: true }, '', url);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

export function navigatePanel(panel: PanelRoute) { changePanel(panel, false); }
export function replacePanel(panel: PanelRoute) { changePanel(panel, true); }
export function dismissHelp() {
  if (window.history.state?.heritagePanel === true) window.history.back();
  else replacePanel(null);
}
