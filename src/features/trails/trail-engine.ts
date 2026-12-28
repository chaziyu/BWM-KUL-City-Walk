import type { HeritageSite, Trail, TrailPlan, TrailPlanStop } from '../../types/domain';
const DEFAULT_BUDGET_MINUTES = 60;
const MIN_STOPS = 2;
function positiveMinutes(value: unknown, fallback = 0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}
export function normalizeTrailBudget(value: unknown) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) return DEFAULT_BUDGET_MINUTES;
  return Math.max(15, Math.min(180, Math.round(parsed)));
}
export function getTrailById(trails: readonly Trail[], trailId: string) {
  return trails.find(trail => String(trail.id) === String(trailId)) || null;
}
export function buildTrailPlan(trail: Trail | null, sites: readonly HeritageSite[], requestedMinutes = DEFAULT_BUDGET_MINUTES): TrailPlan | null {
  if (!trail || !Array.isArray(trail.stops)) return null;
  const budgetMinutes = normalizeTrailBudget(requestedMinutes);
  const siteById = new Map(sites.map(site => [String(site.id), site]));
  const stops: TrailPlanStop[] = [];
  let estimatedMinutes = 0;
  for (const stop of trail.stops) {
    const site = siteById.get(String(stop.siteId));
    if (!site) continue;
    const walkMinutes = stops.length === 0 ? 0 : positiveMinutes(stop.walkMinutesFromPrevious);
    const visitMinutes = Math.max(1, positiveMinutes(stop.visitMinutes, 6));
    if (stops.length >= MIN_STOPS && estimatedMinutes + walkMinutes + visitMinutes > budgetMinutes) break;
    stops.push({ site, chapter: stop.chapter, visitMinutes, walkMinutesFromPrevious: walkMinutes });
    estimatedMinutes += walkMinutes + visitMinutes;
  }
  return { id: trail.id, title: trail.title, theme: trail.theme, summary: trail.summary,
    requestedMinutes: budgetMinutes, estimatedMinutes, stops,
    isFullThread: stops.length === trail.stops.filter(stop => siteById.has(String(stop.siteId))).length };
}
