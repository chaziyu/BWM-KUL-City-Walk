export function createPassportControlTemplate() {
  return `<button id="btnPassport" aria-label="Open my walk" class="map-action-button">
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="5" y="3" width="14" height="18" rx="2"></rect>
      <circle cx="12" cy="10" r="3"></circle>
      <path d="M9 16h6"></path>
    </svg>
    <span>My Walk</span>
  </button>`;
}

export function createPassportModalTemplate() {
  return `<div id="passportModal" class="classic-modal-backdrop fixed inset-0 z-[9000] hidden" role="dialog" aria-modal="true" aria-labelledby="passportTitle">
    <div class="classic-modal-content passport-panel animate-fade-scale">
      <button id="closePassportModal" aria-label="Close passport" class="ui-icon-button passport-panel__close">×</button>
      <p class="ui-kicker">Your trail</p>
      <h2 id="passportTitle" class="ui-title">My Walk</h2>
      <p id="passportInfo" class="ui-copy passport-panel__info">Visited 0 of 11 must-visit heritage sites</p>
      <div id="passportGrid" class="passport-panel__grid"></div>
      <div class="passport-panel__actions">
        <button id="resetProgressBtn" class="ui-button ui-button--quiet passport-reset-button">Reset visited sites</button>
      </div>
    </div>
  </div>
`;
}

export function createPassportTemplate() {
  return createPassportControlTemplate() + createPassportModalTemplate();
}
