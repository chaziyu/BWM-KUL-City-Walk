import { useSyncExternalStore } from 'react';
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
export function navigatePanel(panel: PanelRoute) {
  const hash = panelHash(panel);
  if (hash === window.location.hash) return;
  window.history.pushState(null, '', window.location.pathname + window.location.search + hash);
  window.dispatchEvent(new PopStateEvent('popstate'));
}
