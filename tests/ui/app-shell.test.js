/* @vitest-environment jsdom */
import { describe, expect, it } from 'vitest';
import { renderAppShell } from '../../src/ui/app-shell.js';
describe('public app shell', () => {
  it('mounts core features once and omits obsolete access features', () => {
    document.body.innerHTML = '<div id="app"></div>';
    renderAppShell();
    renderAppShell();
    for (const id of ['map','btnSearch','btnPassport','btnTrails','btnHelp','siteModal','trailModal','passportModal']) expect(document.querySelectorAll('#' + id)).toHaveLength(1);
    for (const id of ['btnAdminToggle','btnVisitor','btnChallenge','btnChat','hiddenBadgeTemplate','landing-page']) expect(document.getElementById(id)).toBeNull();
  });
});
