import { defineConfig, devices } from '@playwright/test';

/** Plays the built app in a real browser at phone size. Run `npm run build` first, then `npm run test:screens`. */
export default defineConfig({
  testDir: 'e2e',
  timeout: 45_000,
  fullyParallel: true,
  workers: 2,
  retries: process.env.CI ? 1 : 0,
  reporter: 'list',
  use: {
    ...devices['Pixel 5'],
    baseURL: 'http://127.0.0.1:4173',
    serviceWorkers: 'block',
    actionTimeout: 8000,
  },
  webServer: {
    command: 'npx vite preview --port 4173 --strictPort --host 127.0.0.1',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: !process.env.CI,
  },
});
