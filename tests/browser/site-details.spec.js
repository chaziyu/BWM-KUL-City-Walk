import { test, expect } from '@playwright/test';

test('site tabs keep visitor actions available and preserve quiz state', async ({ page }) => {
  await page.goto('/#/site/1');
  await expect(page.getByRole('tab', { name: 'Overview' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#siteModalDirections')).toBeInViewport();
  await page.getByRole('tab', { name: 'History' }).click();
  await expect(page.locator('#siteModalMoreContent')).toBeVisible();
  await expect(page.locator('#siteModalCheckInBtn')).toBeInViewport();
  await page.getByRole('tab', { name: 'Discover' }).click();
  await page.locator('#siteModalQuizArea summary').click();
  await page.locator('#siteModalQuizArea .quiz-option').first().click();
  await page.getByRole('tab', { name: 'Overview' }).click();
  await page.getByRole('tab', { name: 'Discover' }).click();
  await expect(page.locator('#siteModalQuizArea [aria-pressed=true]')).toHaveCount(1);
  await expect(page.locator('#siteModalCheckInBtn')).toHaveAttribute('aria-pressed', 'false');
  if (page.viewportSize().width >= 900) await page.locator('#closeSiteModal').click();
  else await page.getByRole('button', { name: 'Back to catalogue' }).click();
  await expect(page.locator('#searchModal')).toBeVisible();
});

test('desktop site details are centered and retain the catalogue search and map layout', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await page.locator('#siteSearch').fill('Sultan Abdul Samad');
  const before = await page.locator('#map').boundingBox();
  await page.locator('#siteSearchResults button').first().click();
  const dialog = page.locator('dialog#siteModal[open]');
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveCSS('animation-name', 'site-modal-enter');
  await expect(dialog.locator('.site-back')).toHaveCount(0);
  await expect(dialog.locator('.site-overview-grid')).toHaveCSS('display', 'grid');
  await expect.poll(async () => Math.abs((await dialog.boundingBox()).x - 160)).toBeLessThan(5);
  const bounds = await dialog.boundingBox();
  expect(bounds.width).toBeGreaterThanOrEqual(860);
  expect(bounds.height).toBeLessThanOrEqual(737);
  const tabBar = await dialog.locator('.site-tab-bar').boundingBox();
  const tabs = await dialog.locator('.site-tabs').boundingBox();
  expect(Math.abs((tabs.x + tabs.width / 2) - (tabBar.x + tabBar.width / 2))).toBeLessThan(2);
  await expect(dialog.locator('.visitor-highlight')).toHaveCSS('border-left-width', '0px');
  await expect.poll(() => dialog.locator('.dialog-body').evaluate(body => body.scrollHeight - body.clientHeight)).toBeLessThanOrEqual(2);
  await expect(dialog.locator('#siteModalDirections')).toBeInViewport();
  await dialog.locator('#closeSiteModal').click();
  await expect(dialog).toBeHidden();
  await expect(page.locator('#siteSearch')).toHaveValue('Sultan Abdul Samad');
  const after = await page.locator('#map').boundingBox();
  expect(after).toEqual(before);
});
