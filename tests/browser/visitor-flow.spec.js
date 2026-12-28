import { test, expect } from '@playwright/test';
test('public exploration requires no API and progress survives reload', async ({ page }) => {
  const apiRequests = [];
  page.on('request', request => { if (new URL(request.url()).pathname.startsWith('/api/')) apiRequests.push(request.url()); });
  await page.goto('/');
  await expect(page.locator('#map')).toBeVisible();
  await page.locator('#btnSearch').click();
  await page.locator('#siteSearch').fill('Sultan Abdul Samad');
  await page.locator('#siteSearchResults button').first().click();
  await expect(page.locator('#siteModal')).toBeVisible();
  await page.locator('#siteModalCheckInBtn').click();
  await expect(page.locator('#siteModalCheckInBtn')).toHaveAttribute('aria-pressed', 'true');
  await page.reload();
  await page.locator('#btnSearch').click();
  await page.locator('#siteSearch').fill('Sultan Abdul Samad');
  await page.locator('#siteSearchResults button').first().click();
  await expect(page.locator('#siteModalCheckInBtn')).toHaveAttribute('aria-pressed', 'true');
  expect(apiRequests).toEqual([]);
});
