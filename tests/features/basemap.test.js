import { describe, expect, it } from 'vitest';
import { BASEMAP_URL, BASEMAP_ATTRIBUTION } from '../../src/features/map/basemap';
describe('public basemap', () => {
  it('uses the official keyless OSM endpoint and attribution', () => {
    expect(BASEMAP_URL).toBe('https://tile.openstreetmap.org/{z}/{x}/{y}.png');
    expect(BASEMAP_ATTRIBUTION).toContain('OpenStreetMap');
    expect(BASEMAP_URL).not.toContain('key=');
  });
});
