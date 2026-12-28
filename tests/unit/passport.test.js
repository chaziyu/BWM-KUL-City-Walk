/* @vitest-environment jsdom */
import { describe, expect, it } from 'vitest';
import { readVisited, writeVisited } from '../../src/services/storage.js';
describe('local walk storage', () => {
  it('handles corrupt or unavailable storage', () => {
    expect(readVisited({ getItem: () => '{}' })).toEqual([]);
    expect(readVisited({ getItem: () => { throw new Error('blocked'); } })).toEqual([]);
    expect(writeVisited(['1'], { setItem: () => { throw new Error('blocked'); } })).toBe(false);
  });
});
