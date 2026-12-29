import { describe, expect, it } from 'vitest';
import { getProgress, toggleVisited } from '../../src/features/progress/progress';
describe('public progress', () => {
  it('toggles visits and counts only must-visit sites', () => {
    const sites = [{ id: '1', category: 'must_visit' }, { id: 'A', category: 'recommended' }];
    let visited = toggleVisited([], '1');
    visited = toggleVisited(visited, 'A');
    expect(getProgress(sites, visited)).toEqual({ count: 1, total: 1, completedIds: ['1'] });
    expect(toggleVisited(visited, '1')).toEqual(['A']);
  });
  it('handles an empty catalogue', () => expect(getProgress([], [])).toEqual({ count: 0, total: 0, completedIds: [] }));
});
