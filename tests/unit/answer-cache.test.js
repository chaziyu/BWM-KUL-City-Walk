/* @vitest-environment jsdom */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { cachedAnswers, saveAnswer, answerCount, clearAnswers } from '../../src/services/answer-cache';
beforeEach(() => localStorage.clear());
afterEach(() => vi.useRealTimers());
describe('local guide answers', () => {
  it('isolates site, topic and language; expires after seven days', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-29T00:00:00Z'));
    expect(saveAnswer('1','en','history','History')).toBe(true);
    expect(cachedAnswers('1','en')).toEqual({history:'History'});
    expect(cachedAnswers('1','ms')).toEqual({});
    expect(cachedAnswers('2','en')).toEqual({});
    vi.setSystemTime(new Date('2027-01-06T00:00:00Z'));
    expect(cachedAnswers('1','en')).toEqual({});
  });
  it('bounds entries and clears independently of visit data', () => {
    localStorage.setItem('bwm_walk_visited_v1','["1"]');
    for (let i=0;i<40;i++) saveAnswer(String(i),'en','history','Answer');
    expect(answerCount()).toBe(32);
    expect(cachedAnswers('0','en')).toEqual({});
    expect(clearAnswers()).toBe(true);
    expect(answerCount()).toBe(0);
    expect(localStorage.getItem('bwm_walk_visited_v1')).toBe('["1"]');
  });
});
