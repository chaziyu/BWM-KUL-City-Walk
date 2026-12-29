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
test('site tabs keep visitor actions available and preserve discovery state', async ({ page }) => {
  await page.route('**/api/ai/status', route => route.fulfill({ json: { bound: true, publicInference: false } }));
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
test('one-tap AI questions verify once and retain answers between tabs', async ({ page }) => {
  let calls = 0;
  let statusCalls = 0;
  await page.route('**/api/ai/status', route => {
    statusCalls++;
    return route.fulfill({ json: { bound: true, publicInference: true, siteKey: 'test-key' } });
  });
  await page.route('https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit', route => route.fulfill({
    contentType: 'application/javascript',
    body: "window.turnstile = { render: function(node, options) { setTimeout(function(){ options.callback('test-token'); }, 25); return 'test-widget'; }, remove: function() {} };",
  }));
  await page.route('**/api/ai/ask', route => {
    calls++;
    expect(route.request().postDataJSON()).toMatchObject({ siteId: '1', topic: 'history', token: 'test-token' });
    return route.fulfill({ json: { answer: 'A grounded heritage answer.' } });
  });
  await page.goto('/#/site/1');
  await page.getByRole('tab', { name: 'Discover' }).click();
  await expect.poll(() => statusCalls).toBeGreaterThan(0);
  await expect(page.getByRole('button', { name: 'What is the history of this place?' })).toBeEnabled();
  await page.getByRole('button', { name: 'What is the history of this place?' }).click();
  await expect(page.getByText('A grounded heritage answer.')).toBeVisible();
  await page.getByRole('tab', { name: 'History' }).click();
  await page.getByRole('tab', { name: 'Discover' }).click();
  await expect(page.getByText('A grounded heritage answer.')).toBeVisible();
  expect(calls).toBe(1);
  await page.reload();
  await page.getByRole('tab', { name: 'Discover' }).click();
  await page.getByRole('button', { name: /What is the history of this place/ }).click();
  await expect(page.getByText('A grounded heritage answer.')).toBeVisible();
  expect(calls).toBe(1);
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
