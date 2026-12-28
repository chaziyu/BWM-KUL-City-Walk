import { test, expect } from '@playwright/test';
test('public controls fit compact mobile and landscape layouts', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/');
  await expect(page.locator('.map-action-dock')).toBeVisible();
  for (const size of [{ width: 320, height: 568 }, { width: 812, height: 375 }]) {
    await page.setViewportSize(size);
    const dock = await page.locator('.map-action-dock').boundingBox();
    expect(dock.x).toBeGreaterThanOrEqual(-1);
    expect(dock.x + dock.width).toBeLessThanOrEqual(size.width + 1);
    await page.locator('#btnHelp').click();
    await expect(page.locator('#helpModal')).toBeVisible();
    await page.locator('#closeHelpModal').click();
    await expect(page.locator('#helpModal')).toBeHidden();
  }
});
test('story walks load without signing in', async ({ page }) => {
  await page.goto('/');
  await page.locator('#btnTrails').click();
  await expect(page.locator('#trailStops li').first()).toBeVisible();
  await page.getByRole('button', { name: '30 min' }).click();
  await expect(page.locator('#trailStops li').first()).toBeVisible();
});
