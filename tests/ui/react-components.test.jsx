/* @vitest-environment jsdom */
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SiteSearch } from '../../src/features/sites/SiteSearch';
import { SiteDetails } from '../../src/features/sites/SiteDetails';
const site = { id: '1', category: 'must_visit', name: 'Heritage site', aliases: ['Historic building'], info: 'Original historical account.', visitor: { summary: 'A short visitor summary.', lookFor: 'An arch.', tip: 'Look up.' }, image: '', coordinates: { marker: [3.1,101.7] }, quiz: { question: 'Question', answer: 'Answer', options: ['Wrong', 'Answer', 'Another'], explanation: 'The original explanation.' } };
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
    expect(document.querySelector('#siteModalInfo').textContent).toBe(site.visitor.summary);
    const history = document.querySelector('.full-history');
    expect(history.closest('[role=tabpanel]').hidden).toBe(true);
    act(() => document.querySelector('#site-tab-history').click());
    expect(history.closest('[role=tabpanel]').hidden).toBe(false);
    expect(history.textContent).toContain(site.info);
    act(() => document.querySelector('#site-tab-discover').click());
    const quiz = document.querySelector('#siteModalQuizArea');
    expect(quiz).not.toBeNull();
    expect(quiz.open).toBe(false);
    expect(quiz.querySelector('[role=status]').textContent).toBe('');
    quiz.open = true;
    const choices = quiz.querySelectorAll('.quiz-option');
    act(() => choices[0].click());
    expect(quiz.querySelector('[role=status]').textContent).toContain('Not quite');
    act(() => choices[1].click());
    expect(quiz.querySelector('[role=status]').textContent).toContain(site.quiz.explanation);
    expect(toggle).not.toHaveBeenCalled();
    act(() => quiz.querySelector('.quiz-reset').click());
    expect(quiz.querySelector('[role=status]').textContent).toBe('');
    act(() => document.querySelector('#siteModalCheckInBtn').click());
    expect(toggle).toHaveBeenCalledOnce();
    expect(document.querySelector('#siteModalDirections').href).toContain('travelmode=walking');
  });
});
