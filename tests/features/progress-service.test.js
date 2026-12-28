/* @vitest-environment jsdom */
import { beforeEach, describe, expect, it } from 'vitest';
import { createProgressService } from '../../src/features/passport/progress-service.js';
describe('public progress', () => {
  beforeEach(() => localStorage.clear());
  it('toggles visits, counts only must-visit sites and reloads', () => {
    const service = createProgressService();
    const sites = [{ id: '1', category: 'must_visit' }, { id: 'A', category: 'recommended' }];
    service.setMainSites(sites);
    expect(service.toggleVisited(1)).toBe(true);
    expect(service.toggleVisited('A')).toBe(true);
    expect(service.isCompleted('A')).toBe(true);
    expect(service.getCompletionState()).toMatchObject({ count: 1, total: 1 });
    const next = createProgressService();
    next.setMainSites(sites);
    next.load();
    expect(next.isCompleted('1')).toBe(true);
    next.toggleVisited(1);
    expect(next.isCompleted('1')).toBe(false);
    expect(next.reset()).toBe(true);
    expect(next.isCompleted('A')).toBe(false);
  });
});
