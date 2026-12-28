import { describe, expect, it } from 'vitest';
import { readingParagraphs } from '../../src/features/sites/reading';
describe('historical prose', () => {
  it('preserves original wording while breaking long text into paragraphs', () => {
    const text = Array.from({length: 10}, (_, i) => `Sentence ${i} describes a heritage building and its historical features.`).join(' ');
    const result = readingParagraphs(text);
    expect(result.length).toBeGreaterThan(1);
    expect(result.join(' ')).toBe(text);
  });
});
