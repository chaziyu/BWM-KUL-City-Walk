import { Buffer } from 'node:buffer';
import { test, expect } from '@playwright/test';
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Y9Zl1sAAAAASUVORK5CYII=', 'base64');
test('loads OpenStreetMap tiles without a session', async ({ page }) => {
  await page.route('https://tile.openstreetmap.org/**', route => route.fulfill({ status: 200, contentType: 'image/png', body: PNG }));
  await page.goto('/');
  await expect(page.locator('.leaflet-control-attribution')).toContainText('OpenStreetMap');
  const tile = page.locator('.leaflet-tile-loaded').first();
  await expect(tile).toBeVisible();
  expect(await tile.evaluate(image => image.naturalWidth)).toBeGreaterThan(0);
});

test('map markers scale at each zoom and nearby sites group at low zoom', async ({ page }) => {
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
  await page.route('https://tile.openstreetmap.org/**', route => route.abort());
  await page.goto('/');
  await expect(page.getByText('Map tiles are unavailable. You can still explore sites.')).toBeVisible();
  await page.locator('#btnSearch').click();
  await expect(page.locator('#siteSearchResults button').first()).toBeVisible();
});
