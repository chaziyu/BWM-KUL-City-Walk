import { describe, expect, it } from 'vitest';
import { translate } from '../../src/services/language';
describe('visitor language', () => {
  it('keeps English as fallback and translates navigation and guide labels', () => {
    expect(translate('en', 'Explore')).toBe('Explore');
    expect(translate('ms', 'Explore')).toBe('Terokai');
    expect(translate('zh-CN', 'AI heritage guide')).toBe('AI 文化遗产导览');
    expect(translate('ms', 'Original heritage record')).toBe('Original heritage record');
  });
});
