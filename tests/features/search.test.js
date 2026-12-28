import { describe, expect, it } from 'vitest';
import { searchSites } from '../../src/features/sites/search';
describe('heritage search', () => {
  it('matches name, alias and multiple tokens case-insensitively', () => {
    const sites = [{ name: 'Bangunan Sultan Abdul Samad', aliases: ['Sultan Abdul Samad Building'] }, { name: 'Central Market' }];
    expect(searchSites(sites, 'BUILDING samad')).toEqual([sites[0]]);
    expect(searchSites(sites, '')).toEqual(sites);
    expect(searchSites(sites, 'missing')).toEqual([]);
  });
});
