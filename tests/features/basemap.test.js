import { describe, expect, it } from 'vitest';
import { BASEMAP_URL, BASEMAP_ATTRIBUTION, VECTOR_STYLE_URL, VECTOR_ATTRIBUTION } from '../../src/features/map/basemap';
describe('public basemap', () => {
  it('uses keyless vector tiles and retains OSM attribution for fallback', () => {
    expect(BASEMAP_URL).toBe('https://tile.openstreetmap.org/{z}/{x}/{y}.png');
    expect(BASEMAP_ATTRIBUTION).toContain('OpenStreetMap');
    expect(BASEMAP_URL).not.toContain('key=');
    expect(VECTOR_STYLE_URL).toBe('https://tiles.openfreemap.org/styles/liberty');
    expect(VECTOR_ATTRIBUTION).toContain('OpenFreeMap');
    expect(VECTOR_ATTRIBUTION).toContain('OpenStreetMap');
  });
});
