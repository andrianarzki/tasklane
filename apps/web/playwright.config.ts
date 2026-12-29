import { defineConfig, devices } from '@playwright/test';

// Runs against the seeded development databases, with both apps started here
// unless they are already running.
export default defineConfig({
  testDir: './e2e',
  workers: 1,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'retain-on-failure',
    ...devices['Desktop Chrome'],
    // Set PLAYWRIGHT_CHANNEL=msedge or chrome to use an installed browser.
    channel: process.env.PLAYWRIGHT_CHANNEL,
  },
  webServer: [
    {
      command: 'npm run dev -w apps/api',
      cwd: '../..',
      url: 'http://localhost:4000/api/v1/health',
      reuseExistingServer: true,
      timeout: 120_000,
    },
    {
      command: 'npm run dev -w apps/web',
      cwd: '../..',
      url: 'http://localhost:3000/login',
      reuseExistingServer: true,
      timeout: 120_000,
    },
  ],
});
