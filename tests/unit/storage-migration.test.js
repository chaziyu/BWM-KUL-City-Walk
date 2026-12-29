import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { migrateData } from '../../src/services/storage-migration';
import { readVisited, writeVisited } from '../../src/services/storage';
describe('public progress migration', () => {
  beforeEach(() => {
    const records = new Map();
    vi.stubGlobal('localStorage', {
      getItem: key => records.get(key) ?? null,
      setItem: (key, value) => records.set(key, String(value)),
    });
  });
  afterEach(() => vi.unstubAllGlobals());
  it('merges legacy progress once, tolerates corrupt values and never resurrects reset progress', () => {
    localStorage.setItem('jejak_visitor_visited', '["1",2]');
    localStorage.setItem('jejak_demo_discovered', '["2","3"]');
    localStorage.setItem('jejak_admin_visited', 'invalid');
    migrateData();
    expect(readVisited()).toEqual(['2','3','1']);
    writeVisited([]);
    migrateData();
    expect(readVisited()).toEqual([]);
  });
});
