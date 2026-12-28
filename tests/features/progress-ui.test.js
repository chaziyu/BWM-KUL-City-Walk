/* @vitest-environment jsdom */
import { describe, expect, it } from 'vitest';
import { STRINGS } from '../../src/config/localization.js';
import { updateProgressBar } from '../../src/features/passport/progress-ui.js';
describe('walk progress display', () => {
  it('renders progress and handles empty catalogue', () => {
    const progressBar = document.createElement('div');
    const progressText = document.createElement('span');
    updateProgressBar({ progressBar, progressText, count: 1, total: 2, strings: STRINGS });
    expect(progressBar.style.width).toBe('50%');
    expect(progressText.textContent).toBe('1/2 Sites');
    updateProgressBar({ progressBar, progressText, count: 0, total: 0, strings: STRINGS });
    expect(progressBar.style.width).toBe('0%');
  });
});
