import { describe, expect, it } from 'vitest';
import { visibleSites, renderAsPolygon, siteColors } from '../../src/features/map/map-domain';
const sites = [{ id: '1', category: 'must_visit', coordinates: { marker: [3,101], polygon: [[3,101],[3,102],[4,102]] } }, { id: 'A', category: 'recommended', coordinates: { marker: [3,101] } }];
describe('map domain', () => {
  it('filters by category and retains markers for sites without polygons', () => {
    expect(visibleSites(sites, 'recommended')).toEqual([sites[1]]);
    expect(renderAsPolygon(sites[0], 15, 16)).toBe(false);
    expect(renderAsPolygon(sites[0], 16, 16)).toBe(true);
    expect(renderAsPolygon(sites[1], 18, 16)).toBe(false);
  });
  it('uses the same visited colour across categories', () => expect(siteColors('must_visit', true)).toEqual(siteColors('recommended', true)));
});
