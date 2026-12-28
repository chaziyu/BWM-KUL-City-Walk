import { updatePassportInfo, updateProgressBar } from './progress-ui.js';
import { renderPassportStamps } from './stamp-renderer.js';

export function createPassportController({ strings, progressService, getMainSites, modalManager }) {
  let elements = {};
  function refreshProgress() {
    const state = progressService.getCompletionState();
    updateProgressBar({ progressBar: elements.progressBar, progressText: elements.progressText, count: state.count, total: state.total, strings });
    updatePassportInfo({ passportInfo: elements.passportInfo, count: state.count, total: state.total, strings });
    renderPassportStamps({ container: elements.passportGrid, sites: getMainSites(), completedIds: state.completedIds });
    return state;
  }
  function bind(dom) {
    elements = dom;
    elements.btnPassport.addEventListener('click', () => { refreshProgress(); modalManager.open(elements.passportModal); });
    elements.closePassportModal.addEventListener('click', () => modalManager.close(elements.passportModal));
  }
  return { bind, refreshProgress };
}
