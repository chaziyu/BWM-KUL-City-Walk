import { describe, expect, it, vi } from 'vitest';
import { buildWalkingDirectionsUrl } from '../src/utils/google-maps.js';
import { debounce } from '../src/utils/debounce.js';
describe('walking directions', () => {
  it('opens external directions with validated coordinates', () => {
    const url = new URL(buildWalkingDirectionsUrl(3.1484, 101.6947));
    expect(url.searchParams.get('travelmode')).toBe('walking');
    expect(url.searchParams.get('destination')).toBe('3.1484,101.6947');
    expect(() => buildWalkingDirectionsUrl(91, 101)).toThrow('Invalid latitude');
    expect(() => buildWalkingDirectionsUrl(3, 181)).toThrow('Invalid longitude');
  });
});
describe('debounce', () => {
  it('runs the latest call only', () => {
    vi.useFakeTimers();
    const callback = vi.fn();
    const debounced = debounce(callback, 200);
    debounced('first'); debounced('second');
    vi.advanceTimersByTime(199); expect(callback).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1); expect(callback).toHaveBeenCalledExactlyOnceWith('second');
    vi.useRealTimers();
  });
});
