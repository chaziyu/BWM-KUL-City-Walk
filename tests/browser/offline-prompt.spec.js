import { test as base, expect, devices } from '@playwright/test';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// WebKit's ephemeral contexts discard Cache Storage entries on reload, like
// Safari private browsing (Playwright #41618). Exercise a real persistent
// WebKit profile for this suite instead of weakening the persistence assertion.
const test = base.extend({
  page: async ({ page, browserName, playwright }, use, testInfo) => {
    if (browserName !== 'webkit') { await use(page); return; }
    const profile = await mkdtemp(join(tmpdir(), 'bwm-webkit-cache-'));
    let context;
    try {
      const { defaultBrowserType, ...device } = devices['iPhone 12'];
      context = await playwright.webkit.launchPersistentContext(profile, {
        ...device, baseURL: testInfo.project.use.baseURL, serviceWorkers: 'block',
      });
      await use(context.pages()[0] || await context.newPage());
    } finally {
      try { await context?.close(); } finally { await rm(profile, { recursive: true, force: true }); }
    }
  },
});

// Exercise the real Cache API with a fake controller and tiny mock tile
// responses; never prefetch tiles from the public provider during CI.
test.use({ serviceWorkers: 'block' });
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const worker = new window.EventTarget();
    Object.defineProperty(worker, 'controller', { value: {} });
    worker.register = async () => ({});
    Object.defineProperty(navigator, 'serviceWorker', { configurable: true, value: worker });
    const original = window.fetch.bind(window);
    window.__mapDownloadRequests = 0;
    window.fetch = (input, options) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      if (url === 'https://tiles.openfreemap.org/planet') {
        window.__mapDownloadRequests++;
        return Promise.resolve(Response.json({
          tiles: ['https://tiles.openfreemap.org/planet/test/{z}/{x}/{y}.pbf'],
          minzoom: 14, maxzoom: 14,
        }));
      }
      if (url.startsWith('https://tiles.openfreemap.org/planet/test/')) {
        window.__mapDownloadRequests++;
        // Empty but valid protobuf vector tile for rendering tests.
        return Promise.resolve(new Response(new Uint8Array([26, 8, 10, 4, 116, 101, 115, 116, 120, 2])));
      }
      return original(input, options);
    };
  });
  await page.route('https://tiles.openfreemap.org/**', route => route.fulfill({
    status: 200, headers: { 'Access-Control-Allow-Origin': '*' }, contentType: 'application/json',
    body: JSON.stringify({ version: 8, sources: {}, layers: [{ id: 'background', type: 'background', paint: { 'background-color': '#e9ece5' } }] }),
  }));
});
test('map prompt requires explicit consent and shares the saved pack with settings', async ({ page }) => {
  await page.goto('/');
  const prompt = page.locator('.offline-map-prompt');
  await expect(prompt).toBeVisible();
  expect(await page.evaluate(() => window.__mapDownloadRequests)).toBe(0);
  await prompt.getByRole('button', { name: 'Save offline map' }).click();
  await expect(prompt.getByText('Offline map saved.', { exact: true })).toBeVisible({ timeout: 15000 });
  expect(await page.evaluate(() => window.__mapDownloadRequests)).toBeGreaterThan(1);
  await page.locator('#btnHelp').click();
  await expect(page.locator('.offline-settings').getByRole('button', { name: 'Remove', exact: true })).toBeVisible();
  // Reload restores the current help route; do not click the header behind the modal.
  await page.reload();
  await expect(page.locator('#helpModal')).toBeVisible();
  await expect(page.locator('.offline-settings').getByRole('button', { name: 'Remove', exact: true })).toBeVisible();
  await page.locator('#closeHelpModal').click();
  await expect(page.locator('#helpModal')).toBeHidden();
  expect(await page.evaluate(() => window.__mapDownloadRequests)).toBe(0);
  await expect(prompt).toHaveCount(0);
});
test('dismissing the suggestion persists without disabling downloads in settings', async ({ page }) => {
  await page.goto('/');
  const prompt = page.locator('.offline-map-prompt');
  await prompt.getByRole('button', { name: 'Dismiss offline map suggestion' }).click();
  await expect(prompt).toHaveCount(0);
  await page.reload();
  await page.locator('#btnHelp').click();
  await expect(page.locator('.offline-settings').getByRole('button', { name: 'Download', exact: true })).toBeEnabled();
  await expect(prompt).toHaveCount(0);
  expect(await page.evaluate(() => window.__mapDownloadRequests)).toBe(0);
});

test('desktop prompt stays centered in the map pane as the sidebar changes', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const prompt = page.locator('.offline-map-prompt');
  const map = page.locator('.map-view');
  const rail = page.locator('#mapUtilityRail');
  await expect(prompt).toBeVisible();
  async function checkCentered() {
    await expect.poll(async () => {
      const box = await prompt.boundingBox();
      const bounds = await map.boundingBox();
      return Math.abs((box.x + box.width / 2) - (bounds.x + bounds.width / 2));
    }).toBeLessThan(2);
    const box = await prompt.boundingBox();
    const controls = await rail.boundingBox();
    expect(box.width).toBeCloseTo(400, 0);
    expect(box.x + box.width).toBeLessThan(controls.x);
  }
  await checkCentered();
  await page.getByRole('button', { name: 'Collapse exploration sidebar' }).click();
  await checkCentered();
  await page.getByRole('button', { name: 'Expand exploration sidebar' }).click();
  await checkCentered();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('.sidebar-toggle')).toHaveCount(0);
  await expect(prompt).toBeVisible();
  const compact = await prompt.boundingBox();
  const bounds = await map.boundingBox();
  expect(compact.width).toBeLessThan(300);
  expect(compact.x - bounds.x).toBeCloseTo(12, 0);
});

test('cached basemap renders before a delayed online upgrade', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'WebGL readiness is covered on Chromium; cache persistence is tested on all engines');
  const supported = await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'));
  test.skip(!supported, 'WebGL2 unavailable');
  await page.goto('/');
  const map = page.locator('.map-view');
  const prompt = page.locator('.offline-map-prompt');
  await expect(map).toHaveAttribute('data-basemap-ready', 'vector', { timeout: 12000 });
  await prompt.getByRole('button', { name: 'Save offline map' }).click();
  await expect(prompt.getByText('Offline map saved.', { exact: true })).toBeVisible({ timeout: 15000 });
  await expect(map).toHaveAttribute('data-basemap-ready', 'offline', { timeout: 12000 });

  // Hold the online style response after reload. The saved map must already
  // be displayed before that request finishes, with no extra download.
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  await page.route('https://tiles.openfreemap.org/styles/liberty', async route => {
    await gate;
    await route.fulfill({ status: 200, headers: { 'Access-Control-Allow-Origin': '*' },
      contentType: 'application/json', body: JSON.stringify({ version: 8, sources: {},
        layers: [{ id: 'background', type: 'background', paint: { 'background-color': '#e9ece5' } }] }) });
  });
  try {
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(map).toHaveAttribute('data-basemap-ready', 'offline', { timeout: 12000 });
    await expect(map).toHaveAttribute('data-basemap-pending', 'vector');
    expect(await page.evaluate(() => window.__mapDownloadRequests)).toBe(0);
    const leaflet = await page.locator('#map').elementHandle();
    release();
    await expect(map).toHaveAttribute('data-basemap-ready', 'vector', { timeout: 12000 });
    expect(await leaflet.evaluate(element => element === document.getElementById('map'))).toBe(true);
    await expect(page.locator('.maplibregl-canvas')).toHaveCount(1);
  } finally { release(); }
});
