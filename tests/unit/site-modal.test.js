/* @vitest-environment jsdom */
import { describe, expect, it, vi } from 'vitest';
import { createSiteModalTemplate } from '../../src/features/sites/site-modal-template.js';
import { createSiteModalController } from '../../src/features/sites/site-modal.js';
describe('public site details', () => {
  it('shows historical information and independent visit and directions actions', () => {
    document.body.innerHTML = createSiteModalTemplate();
    const el = id => document.getElementById(id);
    let visited = false;
    const onDirections = vi.fn();
    const controller = createSiteModalController({ progressService: { isCompleted: () => visited }, modalManager: { open: vi.fn(), close: vi.fn() }, onToggleVisited: () => { visited = !visited; }, onDirections });
    controller.bind({ modal: el('siteModal'), image: el('siteModalImage'), label: el('siteModalLabel'), title: el('siteModalTitle'), info: el('siteModalInfo'), closeButton: el('closeSiteModal'), directions: el('siteModalDirections'), checkIn: el('siteModalCheckInBtn'), more: el('siteModalMore'), moreButton: el('siteModalMoreBtn'), moreContent: el('siteModalMoreContent'), quizArea: el('siteModalQuizArea'), quizQuestion: el('siteModalQuizQ'), quizAnswer: el('siteModalQuizAnswer') });
    const site = { id: '1', name: 'Heritage site', info: 'History', quiz: { q: 'Question', a: 'Answer' } };
    controller.open(site);
    expect(el('siteModalTitle').textContent).toBe(site.name);
    expect(el('siteModalQuizAnswer').textContent).toBe('Answer');
    el('siteModalCheckInBtn').click();
    expect(el('siteModalCheckInBtn').getAttribute('aria-pressed')).toBe('true');
    el('siteModalDirections').click();
    expect(onDirections).toHaveBeenCalledWith(site);
  });
});
