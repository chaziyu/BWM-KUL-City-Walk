import { createMapTemplate } from '../features/map/map-template.js';
import { createPassportControlTemplate, createPassportModalTemplate } from '../features/passport/passport-template.js';
import { createTrailControlTemplate, createTrailModalTemplate } from '../features/trails/trail-template.js';
import { createSiteModalTemplate } from '../features/sites/site-modal-template.js';

export function renderAppShell(appRoot = document.getElementById('app')) {
  if (!appRoot || appRoot.dataset.mounted === 'true') return;
  appRoot.dataset.mounted = 'true';
  appRoot.innerHTML = `
    <div data-app-region="map">${createMapTemplate()}</div>
    <nav data-app-region="floating-controls" aria-label="Heritage walk" class="map-action-dock">
      <button id="btnSearch" class="map-action-button" type="button">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="6"></circle><path d="m15 15 5 5"></path></svg><span>Sites</span>
      </button>
      ${createTrailControlTemplate()}
      ${createPassportControlTemplate()}
      <button id="btnHelp" class="map-action-button" type="button">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M9 9a3 3 0 1 1 4 3v2M12 17h.01"></path></svg><span>Help</span>
      </button>
    </nav>
    <div id="mapError" role="alert" class="public-map-error hidden">
      <p>Unable to load the map. Try again or explore the heritage site list.</p>
      <button id="retryMapBtn" class="ui-button ui-button--primary" type="button">Retry map</button>
    </div>
    ${createPassportModalTemplate()}
    ${createTrailModalTemplate()}
    ${createSiteModalTemplate()}
    <div id="searchModal" class="classic-modal-backdrop fixed inset-0 hidden" role="dialog" aria-modal="true" aria-labelledby="searchTitle">
      <div class="classic-modal-content trail-panel">
        <header class="trail-panel__header">
          <h2 id="searchTitle" class="ui-title">Heritage sites</h2>
          <button id="closeSearchModal" class="ui-icon-button" aria-label="Close heritage sites" type="button">×</button>
        </header>
        <label for="siteSearch" class="ui-field-label">Search sites</label>
        <input id="siteSearch" class="ui-field" type="search" placeholder="Search by name">
        <div id="siteSearchResults" class="public-site-results" aria-live="polite"></div>
      </div>
    </div>
    <div id="helpModal" class="classic-modal-backdrop fixed inset-0 hidden" role="dialog" aria-modal="true" aria-labelledby="helpTitle">
      <div class="classic-modal-content passport-panel">
        <button id="closeHelpModal" class="ui-icon-button passport-panel__close" aria-label="Close help" type="button">×</button>
        <h2 id="helpTitle" class="ui-title">Explore KL heritage</h2>
        <p class="ui-copy">Choose a site on the map or in the site list, follow a curated Story Walk, and mark places you visit. Progress stays on this device.</p>
        <p class="ui-copy">Location is optional. Map tiles and external directions need internet access; previously cached heritage content may be available offline.</p>
        <button id="installAppBtn" class="ui-button ui-button--secondary hidden" type="button">Install app</button>
        <p class="ui-copy">You can also use your browser menu to add this site to your home screen, where supported.</p>
        <p class="ui-copy">Independent student-originated prototype prepared for Badan Warisan Malaysia; not an official BWM service. Heritage materials and branding remain subject to their owners' permissions.</p>
      </div>
    </div>`;
}
