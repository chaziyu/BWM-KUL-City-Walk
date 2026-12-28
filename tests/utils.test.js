import { describe, expect, it } from 'vitest';
import { buildWalkingDirectionsUrl } from '../src/utils/google-maps.js';
describe('walking directions', () => {
  it('opens external directions with validated coordinates', () => {
    const url = new URL(buildWalkingDirectionsUrl(3.1484, 101.6947));
    expect(url.searchParams.get('travelmode')).toBe('walking');
    expect(url.searchParams.get('destination')).toBe('3.1484,101.6947');
    expect(() => buildWalkingDirectionsUrl(91, 101)).toThrow('Invalid latitude');
    expect(() => buildWalkingDirectionsUrl(3, 181)).toThrow('Invalid longitude');
  });
});
