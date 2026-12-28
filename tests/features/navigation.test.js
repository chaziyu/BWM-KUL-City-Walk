import { describe, expect, it } from 'vitest';
import { parsePanel, panelHash } from '../../src/app/navigation';
describe('public navigation', () => {
  it('supports deep links and safely handles unknown or malformed routes', () => {
    expect(parsePanel(panelHash({ kind: 'site', siteId: 'a/b' }))).toEqual({ kind: 'site', siteId: 'a/b' });
    expect(parsePanel('#/trails')).toEqual({ kind: 'trails' });
    expect(parsePanel('#/site/%zz')).toBeNull();
    expect(parsePanel('#/unknown')).toBeNull();
    expect(panelHash(null)).toBe('');
  });
});
