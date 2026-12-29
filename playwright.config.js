import { defineConfig, devices } from '@playwright/test';

// Hosted CI runners have no physical GPU. Use a deterministic Chromium WebGL backend.
const chromiumLaunchOptions = process.env.CI ? { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } : undefined;

export default defineConfig({
  testDir: './tests/browser',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI ? 'line' : 'html',
  use: {
    baseURL: 'http://127.0.0.1:4174',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], launchOptions: chromiumLaunchOptions },
    },
    {
      name: 'Mobile Chrome',
      use: { ...devices['Pixel 5'], launchOptions: chromiumLaunchOptions },
    },
    {
      name: 'Mobile Safari',
      use: { ...devices['iPhone 12'] },
    },
  ],
  webServer: {
    command: process.env.CI ? 'node scripts/serve-local.js' : 'npm run build && node scripts/serve-local.js',
    url: 'http://127.0.0.1:4174',
    reuseExistingServer: !process.env.CI,
    env: { BWM_LOCAL_PORT: '4174' },
  },
});
