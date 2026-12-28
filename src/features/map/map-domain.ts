import type { HeritageSite, SiteCategory } from '../../types/domain';
export function visibleSites(sites: readonly HeritageSite[], filter: SiteCategory) {
  return sites.filter(site => site.category === filter);
}
export function renderAsPolygon(site: HeritageSite, zoom: number, threshold: number) {
  return zoom >= threshold && (site.coordinates.polygon?.length || 0) >= 3;
}
export function siteColors(category: SiteCategory, visited: boolean) {
  if (visited) return { markerColor: '#2F7D5A', fillColor: '#2F7D5A' };
  return category === 'must_visit' ? { markerColor: '#9A642F', fillColor: '#E9D7BD' } : { markerColor: '#617A78', fillColor: '#DCE7E3' };
}
