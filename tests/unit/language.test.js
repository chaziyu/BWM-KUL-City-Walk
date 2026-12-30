import { describe, expect, it } from 'vitest';
import { translate } from '../../src/services/language';
describe('visitor language', () => {
  it('keeps English as fallback and translates navigation labels', () => {
    expect(translate('en', 'Explore')).toBe('Explore');
    expect(translate('ms', 'Explore')).toBe('Terokai');
    expect(translate('zh-CN', 'Saved photos')).toBe('已保存照片');
    expect(translate('ms', 'Original heritage record')).toBe('Original heritage record');
  });
});
