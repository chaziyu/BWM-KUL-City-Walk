/* @vitest-environment jsdom */
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SiteSearch } from '../../src/features/sites/SiteSearch';
import { SiteDetails } from '../../src/features/sites/SiteDetails';
const site = { id: '1', category: 'must_visit', name: 'Heritage site', aliases: ['Historic building'], info: 'History', image: '', coordinates: { marker: [3.1,101.7] }, quiz: { q: 'Question', a: 'Answer', options: ['Answer'] } };
let root;
beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  document.body.innerHTML = '<div id="root"></div>';
  HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', ''); };
  HTMLDialogElement.prototype.close = function () { this.removeAttribute('open'); };
  root = createRoot(document.getElementById('root'));
});
afterEach(() => { act(() => root.unmount()); document.body.innerHTML = ''; });
describe('React heritage UI', () => {
  it('renders catalogue and selects a site', () => {
    const select = vi.fn();
    act(() => root.render(<SiteSearch sites={[site]} onSelect={select} onClose={() => {}} loading={false} failed={false} onRetry={() => {}} />));
    act(() => document.querySelector('#siteSearchResults button').click());
    expect(select).toHaveBeenCalledWith(site);
  });
  it('renders site details and delegates visit toggle', () => {
    const toggle = vi.fn();
    act(() => root.render(<SiteDetails site={site} visited={false} onToggle={toggle} onClose={() => {}} />));
    expect(document.querySelector('#siteModalTitle').textContent).toBe(site.name);
    act(() => document.querySelector('#siteModalCheckInBtn').click());
    expect(toggle).toHaveBeenCalledOnce();
    expect(document.querySelector('#siteModalDirections').href).toContain('travelmode=walking');
  });
});
