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

test('map, navigation and dialog do not overlap at mobile or desktop widths', async ({ page }) => {
  await page.goto('/');
  for (const size of [{ width: 320, height: 568 }, { width: 390, height: 844 }, { width: 1280, height: 800 }, { width: 812, height: 375 }]) {
    await page.setViewportSize(size);
    await expect(page.locator('.sidebar-toggle')).toHaveCount(size.width >= 900 ? 1 : 0);
    const map = await page.locator('#map').boundingBox();
    const dock = await page.locator('.map-action-dock').boundingBox();
    if (size.width >= 900) expect(dock.x + dock.width).toBeLessThanOrEqual(map.x + 1);
    else expect(map.y + map.height).toBeLessThanOrEqual(dock.y + 1);
    expect(dock.y + dock.height).toBeLessThanOrEqual(size.height + 1);
    // Closing desktop details restores the catalogue route. After resizing,
    // that same route can already be an open mobile modal, blocking the dock.
    if (size.width >= 900) {
      // The old panel stays mounted and briefly visible during the collapse.
      // Use the actual expanded state, not transitional CSS visibility.
      if (await page.locator('.sidebar-toggle').getAttribute('aria-expanded') === 'false') await page.locator('#btnSearch').click();
      await expect(page.locator('#explorationPanel')).not.toHaveAttribute('inert', '');
    } else if (!await page.locator('dialog#searchModal[open]').count()) {
      await page.locator('#btnSearch').click();
    }
    await expect(page.locator('#siteSearchResults button').first()).toBeVisible();
    await page.locator('#siteSearchResults button').first().click();
    const dialog = page.locator('#siteModal');
    await expect(dialog).toBeVisible();
    const bounds = await dialog.boundingBox();
    expect(bounds.height).toBeLessThan(size.height);
    expect(bounds.width).toBeLessThanOrEqual(size.width);
    expect(bounds.y).toBeGreaterThanOrEqual(0);
    await page.locator('#closeSiteModal').click();
    await expect(dialog).toBeHidden();
  }
});

test('heritage filters sit inside header and remain usable at compact widths', async ({ page }) => {
  await page.goto('/');
  for (const size of [{ width: 320, height: 568 }, { width: 390, height: 844 }, { width: 812, height: 375 }, { width: 1280, height: 800 }]) {
    await page.setViewportSize(size);
    const header = page.locator('.app-header');
    const filters = header.locator('#filterTabs');
    await expect(filters).toBeVisible();
    const h = await header.boundingBox();
    const f = await filters.boundingBox();
    const m = await page.locator('#map').boundingBox();
    expect(f.x).toBeGreaterThanOrEqual(h.x);
    expect(f.x + f.width).toBeLessThanOrEqual(h.x + h.width + 1);
    expect(f.y + f.height).toBeLessThanOrEqual(m.y + 1);
    await filters.getByRole('button', { name: 'Recommended' }).click();
    await expect(filters.getByRole('button', { name: 'Recommended' })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.bonus-marker-pin')).toHaveCount(13);
    await filters.getByRole('button', { name: 'Must visit' }).click();
    await expect(page.locator('.main-marker-pin')).toHaveCount(11);
  }
});

test('desktop sidebar collapses and reopens without replacing the map', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await expect(page.locator('#searchModal')).toBeVisible();
  await page.locator('#siteSearch').fill('Sultan Abdul Samad');
  const before = await page.locator('#map').boundingBox();
  const railBefore = await page.locator('#btnSearch').boundingBox();
  await page.getByRole('button', { name: 'Collapse exploration sidebar' }).click();
  await expect(page.locator('#explorationPanel')).toHaveAttribute('inert', '');
  await expect(page.locator('#searchModal')).toBeHidden();
  await expect.poll(async () => (await page.locator('#map').boundingBox()).width).toBeGreaterThan(before.width + 150);
  expect(await page.locator('#btnSearch').boundingBox()).toEqual(railBefore);
  await page.getByRole('button', { name: 'Expand exploration sidebar' }).click();
  await expect(page.locator('#searchModal')).toBeVisible();
  await expect(page.locator('#siteSearch')).toHaveValue('Sultan Abdul Samad');
  await expect.poll(async () => Math.abs((await page.locator('#map').boundingBox()).width - before.width)).toBeLessThan(2);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('.exploration-workspace')).toHaveCSS('transition-duration', '0s');
});
test('story walks can be previewed and cleared on the map', async ({ page }) => {
  await page.goto('/');
  await page.locator('#btnTrails').click();
  await expect(page.locator('#trailStops li').first()).toBeVisible();
  await page.locator('#showWalkOnMap').click();
  await expect(page.getByText('Suggested stop sequence, not a walking path.')).toBeVisible();
  await expect(page.locator('.marker-numbered').first()).toBeVisible();
  await page.getByRole('button', { name: 'Clear walk from map' }).click();
  await expect(page.locator('.marker-numbered')).toHaveCount(0);
});
