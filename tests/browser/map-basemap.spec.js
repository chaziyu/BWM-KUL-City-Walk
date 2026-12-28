import { Buffer } from 'node:buffer';
import { test, expect } from '@playwright/test';
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Y9Zl1sAAAAASUVORK5CYII=', 'base64');
test('loads CARTO tiles without a session', async ({ page }) => {
  await page.route('https://*.basemaps.cartocdn.com/**', route => route.fulfill({ status: 200, contentType: 'image/png', body: PNG }));
  await page.goto('/');
  const tile = page.locator('.leaflet-tile-loaded').first();
  await expect(tile).toBeVisible();
  expect(await tile.evaluate(image => image.naturalWidth)).toBeGreaterThan(0);
});
