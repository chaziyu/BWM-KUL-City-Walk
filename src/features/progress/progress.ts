import type { HeritageSite } from '../../types/domain';
export function toggleVisited(ids: readonly string[], id: string): string[] {
  return ids.includes(id) ? ids.filter(item => item !== id) : [...ids, id];
}
export function getProgress(sites: readonly Pick<HeritageSite, 'id' | 'category'>[], visited: readonly string[]) {
  const mustVisit = sites.filter(site => site.category === 'must_visit');
  const completedIds = mustVisit.filter(site => visited.includes(site.id)).map(site => site.id);
  return { count: completedIds.length, total: mustVisit.length, completedIds };
}
