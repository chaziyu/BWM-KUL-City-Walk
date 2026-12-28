/* @vitest-environment jsdom */
import { beforeEach, describe, expect, it } from 'vitest';
import { migrateData } from '../../src/services/storage-migration.js';
import { readVisited, writeVisited } from '../../src/services/storage.js';
describe('public progress migration', () => {
  beforeEach(() => localStorage.clear());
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
