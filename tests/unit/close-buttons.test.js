/* @vitest-environment jsdom */
import { describe, expect, it } from 'vitest';
import { renderAppShell } from '../../src/ui/app-shell.js';
describe('accessible close controls', () => {
  it('names all public dialogs', () => {
    document.body.innerHTML = '<div id="app"></div>';
    renderAppShell();
    for (const id of ['closeSiteModal','closeTrailModal','closePassportModal','closeSearchModal','closeHelpModal']) expect(document.getElementById(id).getAttribute('aria-label')).toBeTruthy();
  });
});
