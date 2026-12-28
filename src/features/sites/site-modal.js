import { buildMoreInfoHtml, renderSiteBasics } from './site-renderer.js';

export function createSiteModalController({ progressService, modalManager, onToggleVisited, onDirections }) {
  let currentSite = null;
  let elements;
  function bind(dom) {
    elements = dom;
    elements.closeButton.addEventListener('click', () => modalManager.close(elements.modal));
    elements.checkIn.addEventListener('click', () => {
      if (!currentSite) return;
      onToggleVisited(currentSite);
      renderVisited();
    });
    elements.directions.addEventListener('click', () => currentSite && onDirections(currentSite));
    elements.moreButton.addEventListener('click', () => {
      const hidden = elements.moreContent.classList.toggle('hidden');
      elements.moreButton.textContent = hidden ? 'More information' : 'Hide information';
      elements.moreButton.setAttribute('aria-expanded', String(!hidden));
    });
  }
  function renderVisited() {
    const visited = progressService.isCompleted(currentSite.id);
    elements.checkIn.textContent = visited ? 'Mark as not visited' : 'Mark as visited';
    elements.checkIn.setAttribute('aria-pressed', String(visited));
  }
  function render(site) {
    currentSite = site;
    renderSiteBasics({ elements, site });
    const { hasExtraInfo, html } = buildMoreInfoHtml(site);
    elements.moreContent.innerHTML = html;
    elements.moreContent.classList.add('hidden');
    elements.moreButton.textContent = 'More information';
    elements.moreButton.setAttribute('aria-expanded', 'false');
    elements.more.hidden = !hasExtraInfo;
    elements.quizArea.hidden = !site.quiz;
    elements.quizArea.open = false;
    elements.quizQuestion.textContent = site.quiz?.q || site.quiz?.question || '';
    elements.quizAnswer.textContent = site.quiz?.a || site.quiz?.answer || '';
    renderVisited();
  }
  function open(site) {
    if (!site) return;
    render(site);
    modalManager.open(elements.modal);
  }
  return { bind, open, render, getCurrentSite: () => currentSite };
}
