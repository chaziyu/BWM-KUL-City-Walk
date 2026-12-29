import { Buffer } from 'node:buffer';
import { test, expect } from '@playwright/test';

// Network-mocked tests must not run behind a PWA service worker. WebKit may
// bypass Playwright routing once a service worker claims the document, even
// for requests the worker itself does not cache. Keep actual PWA coverage in
// the other browser tests and the service-worker unit suite.
test.use({ serviceWorkers: 'block' });
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    // Also prevent registration on engines without native blocking support.
    Object.defineProperty(navigator, 'serviceWorker', { configurable: true, value: undefined });
  });
});
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Y9Zl1sAAAAASUVORK5CYII=', 'base64');
test('falls back to OpenStreetMap tiles without a session', async ({ page }) => {
  await page.route('https://tiles.openfreemap.org/**', route => route.abort());
  await page.route('https://tile.openstreetmap.org/**', route => route.fulfill({ status: 200, contentType: 'image/png', body: PNG }));
  await page.goto('/');
  await expect(page.locator('.leaflet-control-attribution')).toContainText('OpenStreetMap');
  const tile = page.locator('.leaflet-tile-loaded').first();
  await expect(tile).toBeVisible();
  expect(await tile.evaluate(image => image.naturalWidth)).toBeGreaterThan(0);
});

test('map markers scale at each zoom and nearby sites group at low zoom', async ({ page }) => {
  await page.route('https://tiles.openfreemap.org/**', route => route.abort());
  await page.route('https://tile.openstreetmap.org/**', route => route.fulfill({ status: 200, contentType: 'image/png', body: PNG }));
  await page.goto('/');
  const pin = page.locator('.heritage-marker-wrapper').first();
  await expect(pin).toBeVisible();
  await expect(pin).toHaveCSS('width', '16px');
  await page.getByRole('button', { name: 'Zoom in' }).click();
  await expect(pin).toHaveCSS('width', '19px');
  await page.getByRole('button', { name: 'Zoom in' }).click();
  await expect(pin).toHaveCSS('width', '22px');
  await page.getByRole('button', { name: 'Zoom out' }).click();
  await expect(pin).toHaveCSS('width', '19px');
  await page.getByRole('button', { name: 'Zoom out' }).click();
  await expect(pin).toHaveCSS('width', '16px');
  await page.getByRole('button', { name: 'Zoom out' }).click();
  await expect(page.locator('.heritage-cluster').first()).toBeVisible();
});
test('failed tiles do not prevent browsing sites', async ({ page }) => {
  // Explicit HTTP failures are deterministic across Chromium and WebKit.
  await page.route('https://tiles.openfreemap.org/**', route => route.fulfill({ status: 503, headers: { 'Access-Control-Allow-Origin': '*' }, body: 'Unavailable' }));
  let failedTiles = 0;
  await page.route('https://tile.openstreetmap.org/**', route => {
    failedTiles++;
    return route.fulfill({ status: 503, contentType: 'text/plain', body: 'Unavailable' });
  });
  await page.goto('/');
  // Wait for vector fallback and the bounded raster watchdog.
  await expect(page.locator('.map-view')).toHaveAttribute('data-basemap', 'raster', { timeout: 10000 });
  await expect.poll(() => failedTiles, { timeout: 10000 }).toBeGreaterThan(0);
  await expect(page.getByText('Map tiles are unavailable. You can still explore sites.')).toBeVisible({ timeout: 10000 });
  await page.locator('#btnSearch').click();
  await expect(page.locator('#siteSearchResults button').first()).toBeVisible();
});


test('uses the OpenFreeMap style when WebGL is available', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'WebGL availability varies across CI browser engines');
  await page.route('https://tiles.openfreemap.org/styles/liberty', route => route.fulfill({
    status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' },
    body: JSON.stringify({ version: 8, sources: {}, layers: [{ id: 'background', type: 'background', paint: { 'background-color': '#e9ece5' } }] }),
  }));
  // Probe before navigation: creating and losing a second WebGL context while
  // MapLibre initializes can interfere with Chromium's GPU process.
  const supported = await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'));
  if (process.env.CI) expect(supported, 'CI SwiftShader must provide WebGL2').toBe(true);
  else test.skip(!supported, 'Local browser has no WebGL2');
  await page.goto('/');
  await expect(page.locator('#map')).toHaveAttribute('data-vector-ready', 'true', { timeout: 10000 });
  await expect(page.locator('.maplibregl-canvas')).toBeVisible();
  await expect(page.locator('.map-view')).toHaveAttribute('data-basemap', 'vector');
  await expect(page.locator('.leaflet-control-attribution')).toContainText('OpenFreeMap');
});
