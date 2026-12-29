import { describe, expect, it } from 'vitest';
import { visibleSites, renderAsPolygon, siteColors, markerDiameter, groupNearbySites } from '../../src/features/map/map-domain';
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

describe('zoom-aware markers', () => {
  it('scales progressively with zoom, within readable bounds', () => {
    expect([14,15,16,17,18,19,20].map(markerDiameter)).toEqual([10,13,16,19,22,25,28]);
    expect(markerDiameter(8)).toBe(10);
    expect(markerDiameter(24)).toBe(28);
  });
  it('groups only nearby projected sites and keeps all items', () => {
    const points = [{x:0,y:0},{x:10,y:0},{x:20,y:0},{x:100,y:100}];
    expect(groupNearbySites(points, point => point, 12)).toEqual([points.slice(0,3),points.slice(3)]);
    expect(groupNearbySites([], point => point, 12)).toEqual([]);
  });
});
