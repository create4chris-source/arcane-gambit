import { defineConfig } from '@playwright/test';

/** Plays the built app (dist/) in a phone-sized browser. Run `npm run build` first. */
const baseURL = 'http://localhost:4173/';
const phone = { browserName: 'chromium' as const, isMobile: true, hasTouch: true, deviceScaleFactor: 2 };

export default defineConfig({
  testDir: 'e2e',
  timeout: 45_000,
  expect: { timeout: 15_000 },
  fullyParallel: true,
  workers: 2,
  retries: process.env.CI ? 1 : 0,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL, trace: 'off', screenshot: 'only-on-failure' },
  projects: [{ name: 'phone-360', use: { ...phone, viewport: { width: 360, height: 740 } } }],
  webServer: {
    command: 'npx vite preview --port 4173 --strictPort',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
});
