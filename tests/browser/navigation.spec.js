import { test, expect } from '@playwright/test';
test('shares site links and supports back navigation without login', async ({ page }) => {
  await page.goto('/');
  await page.locator('#btnSearch').click();
  await page.locator('#siteSearch').fill('Sultan Abdul Samad');
  await page.locator('#siteSearchResults button').first().click();
  await expect(page.locator('#siteModal')).toBeVisible();
  const url = page.url();
  expect(url).toContain('#/site/');
  await page.goBack();
  await expect(page.locator('#searchModal')).toBeVisible();
  await page.goto(url);
  await expect(page.locator('#siteModal')).toBeVisible();
});
