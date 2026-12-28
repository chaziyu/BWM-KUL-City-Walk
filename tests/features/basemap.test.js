import { describe, expect, it } from 'vitest';
import { CARTO_POSITRON_ATTRIBUTION, CARTO_POSITRON_URL } from '../../src/features/map/basemap';
describe('CARTO Positron basemap', () => {
  it('uses the raster endpoint and includes both attributions', () => {
    expect(CARTO_POSITRON_URL).toContain('basemaps.cartocdn.com/light_all');
    expect(CARTO_POSITRON_ATTRIBUTION).toContain('OpenStreetMap');
    expect(CARTO_POSITRON_ATTRIBUTION).toContain('CARTO');
  });
});
