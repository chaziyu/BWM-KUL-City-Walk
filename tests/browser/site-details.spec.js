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
  await page.getByRole('button', { name: 'Back to catalogue' }).click();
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
});
