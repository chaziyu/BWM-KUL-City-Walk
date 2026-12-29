import { test, expect } from '@playwright/test';

test('mobile sheets dismiss through the handle and remain reopenable', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.locator('#btnSearch').click();
  const sheet = page.locator('#searchModal');
  const handle = sheet.locator('.sheet-handle');
  await expect(handle).toBeVisible();
  await handle.hover(); // Wait for the entrance animation to settle before measuring.
  let bounds = await handle.boundingBox();
  await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
  await page.mouse.down();
  await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2 + 12, { steps: 3 });
  await page.mouse.up();
  await expect(sheet).toBeVisible();
  await handle.hover(); // Short drag snaps back; measure the settled handle again.
  bounds = await handle.boundingBox();
  await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
  await page.mouse.down();
  await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2 + 100, { steps: 6 });
  await page.mouse.up();
  await expect(sheet).toBeHidden();
  await page.locator('#btnSearch').click();
  await expect(sheet).toBeVisible();
  await page.locator('#closeSearchModal').click();
  await expect(sheet).toBeHidden();
});

test('Help returns to the previous desktop panel and honors reduced motion', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.locator('#btnTrails').click();
  await expect(page.locator('#trailModal')).toBeVisible();
  await page.locator('#btnHelp').click();
  const help = page.locator('#helpModal');
  await expect(help).toBeVisible();
  await expect(help).toHaveCSS('animation-name', 'none');
  await page.locator('#closeHelpModal').click();
  await expect(help).toBeHidden();
  await expect(page.locator('#trailModal')).toBeVisible();
});


test('BWM emblem is shown in the mobile header and sheet uses native motion', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const logo = page.locator('.brand-mark img');
  await expect(logo).toBeVisible();
  await expect(logo).toHaveAttribute('src', '/images/pwa/bwm-logo.png');
  await expect.poll(() => logo.evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
  await page.locator('#btnSearch').click();
  const sheet = page.locator('#searchModal');
  await expect(sheet).toBeVisible();
  await expect(sheet).toHaveCSS('animation-name', 'sheet-enter');
  await page.locator('#closeSearchModal').click();
  await expect(sheet).toBeHidden();
});
