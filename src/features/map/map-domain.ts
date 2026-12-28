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

/** Marker diameter in CSS pixels, independent of text scaling. */
export function markerDiameter(zoom: number) {
  return Math.round(Math.min(28, Math.max(10, 10 + (zoom - 14) * 3)));
}
/** Group overlapping points in projected map pixels. Stable across panning. */
export function groupNearbySites<T>(items: readonly T[], project: (item: T) => { x: number; y: number }, radius: number): T[][] {
  const points = items.map(project);
  const groups: T[][] = [];
  const remaining = new Set(items.map((_, i) => i));
  for (let i = 0; i < items.length; i++) {
    if (!remaining.delete(i)) continue;
    const members = [i];
    for (let cursor = 0; cursor < members.length; cursor++) {
      const origin = points[members[cursor]];
      for (const j of remaining) {
        const point = points[j];
        if (Math.hypot(origin.x - point.x, origin.y - point.y) <= radius) {
          remaining.delete(j);
          members.push(j);
        }
      }
    }
    groups.push(members.map(j => items[j]));
  }
  return groups;
}
