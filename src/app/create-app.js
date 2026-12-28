import { DEFAULT_CENTER, ZOOM } from '../config/app-config.js';
import { STRINGS } from '../config/localization.js';
import { createCartoPositronLayer } from '../features/map/basemap.js';
import { createMapController } from '../features/map/map-controller.js';
import { bindMapUI } from '../features/map/map-ui.js';
import { createPassportController } from '../features/passport/passport-controller.js';
import { createProgressService } from '../features/passport/progress-service.js';
import { loadSiteData } from '../features/sites/site-data.js';
import { getMustVisitSites } from '../features/sites/site-domain.js';
import { createSiteModalController } from '../features/sites/site-modal.js';
import { createTrailController } from '../features/trails/trail-controller.js';
import { loadTrailData } from '../features/trails/trail-data.js';
import { migrateData } from '../services/storage-migration.js';
import { createModalManager } from '../ui/modal-manager.js';
import { showToast } from '../ui/toast.js';
import { createUiScaleController } from '../ui/ui-scale-controller.js';
import { buildWalkingDirectionsUrl } from '../utils/google-maps.js';

let startPromise;
const el = id => document.getElementById(id);

async function initialize() {
  migrateData();
  const progress = createProgressService();
  progress.load();
  const modalManager = createModalManager({ appRoot: el('app') });
  const uiScaleController = createUiScaleController();
  uiScaleController.bind();
  let sites = [];
  let mapLoading = false;
  const passport = createPassportController({
    strings: STRINGS, progressService: progress, getMainSites: () => getMustVisitSites(sites), modalManager,
  });
  function refreshProgress() {
    passport.refreshProgress();
  }
  const siteModal = createSiteModalController({
    progressService: progress, modalManager,
    onToggleVisited(site) {
      const saved = progress.toggleVisited(site.id);
      refreshProgress();
      mapController.refreshVisitedState(site.id);
      if (!saved) showToast('Progress could not be saved on this device.', { severity: 'warning' });
    },
    onDirections(site) {
      const coordinates = Array.isArray(site.coordinates) ? site.coordinates : site.coordinates?.marker;
      if (!coordinates) return showToast('Directions are unavailable for this site.', { severity: 'warning' });
      try {
        window.open(buildWalkingDirectionsUrl(...coordinates), '_blank', 'noopener,noreferrer');
      } catch {
        showToast('Directions are unavailable for this site.', { severity: 'warning' });
      }
    },
  });
  const mapController = createMapController({
    L: window.L, loadSites: async () => sites.length ? sites : loadSiteData(),
    createBasemapLayer: () => createCartoPositronLayer(window.L),
    getIsCompleted: id => progress.isCompleted(id),
    onSiteSelected: site => siteModal.open(site),
    onSitesLoaded(next) {
      sites = next;
      progress.setMainSites(sites);
      refreshProgress();
    },
    onLocationStatus({ message, severity }) { showToast(message, { severity }); },
  });
  const trails = createTrailController({
    getSites: () => sites, loadTrails: loadTrailData, modalManager,
    onSiteSelected: site => siteModal.open(site),
  });
  passport.bind({
    btnPassport: el('btnPassport'), passportModal: el('passportModal'),
    closePassportModal: el('closePassportModal'), passportInfo: el('passportInfo'),
    passportGrid: el('passportGrid'), progressBar: el('progressBar'), progressText: el('progressText'),
  });
  siteModal.bind({
    modal: el('siteModal'), image: el('siteModalImage'), label: el('siteModalLabel'),
    title: el('siteModalTitle'), info: el('siteModalInfo'), closeButton: el('closeSiteModal'),
    directions: el('siteModalDirections'), checkIn: el('siteModalCheckInBtn'),
    more: el('siteModalMore'), moreButton: el('siteModalMoreBtn'), moreContent: el('siteModalMoreContent'),
    quizArea: el('siteModalQuizArea'), quizQuestion: el('siteModalQuizQ'), quizAnswer: el('siteModalQuizAnswer'),
  });
  trails.bind();
  bindMapUI({ controller: mapController, defaultCenter: DEFAULT_CENTER, defaultZoom: ZOOM, uiScaleController });
  async function loadCatalogue() {
    sites = await loadSiteData();
    progress.setMainSites(sites);
    refreshProgress();
    return sites;
  }
  async function renderSearch() {
    const results = el('siteSearchResults');
    results.replaceChildren();
    try {
      if (!sites.length) await loadCatalogue();
      const query = el('siteSearch').value.trim().toLocaleLowerCase();
      const matching = sites.filter(site => site.name.toLocaleLowerCase().includes(query));
      if (!matching.length) {
        results.textContent = 'No matching heritage sites.';
        return;
      }
      matching.forEach(site => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'ui-button ui-button--quiet public-site-result';
        button.textContent = site.name;
        button.addEventListener('click', () => {
          modalManager.close('searchModal');
          siteModal.open(site);
        });
        results.appendChild(button);
      });
    } catch {
      results.textContent = 'Heritage data is unavailable. Check your connection and try again.';
    }
  }
  el('btnSearch').addEventListener('click', () => { modalManager.open('searchModal'); void renderSearch(); });
  el('closeSearchModal').addEventListener('click', () => modalManager.close('searchModal'));
  el('siteSearch').addEventListener('input', () => void renderSearch());
  el('btnHelp').addEventListener('click', () => modalManager.open('helpModal'));
  el('closeHelpModal').addEventListener('click', () => modalManager.close('helpModal'));
  el('resetProgressBtn').addEventListener('click', () => {
    if (!window.confirm('Clear visited sites on this device?')) return;
    const saved = progress.reset();
    refreshProgress();
    sites.forEach(site => mapController.refreshVisitedState(site.id));
    if (!saved) showToast('Progress could not be saved on this device.', { severity: 'warning' });
  });
  let installPrompt;
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    installPrompt = event;
    el('installAppBtn').classList.remove('hidden');
  });
  el('installAppBtn').addEventListener('click', async () => {
    try { await installPrompt?.prompt(); } catch {}
    installPrompt = null;
    el('installAppBtn').classList.add('hidden');
  });
  async function openMap() {
    if (mapLoading) return;
    mapLoading = true;
    try {
      if (!sites.length) await loadCatalogue();
      await mapController.initMap();
      el('mapError').classList.add('hidden');
    } catch (error) {
      console.error('Unable to load heritage map:', error);
      mapController.destroyMap();
      el('mapError').classList.remove('hidden');
    } finally {
      mapLoading = false;
    }
  }
  el('retryMapBtn').addEventListener('click', () => void openMap());
  await openMap();
}
export function createApp() {
  startPromise ||= initialize();
  return startPromise;
}
