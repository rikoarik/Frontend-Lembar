import { defineConfig, devices } from 'playwright/test';

export default defineConfig({
  testDir: './scripts/qa',
  testMatch: /connected\.spec\.ts/,
  fullyParallel: false,
  forbidOnly: true,
  retries: 0,
  workers: 1,
  timeout: 180_000,
  reporter: 'list',
  use: {
    ...devices['Desktop Chrome'],
    baseURL: 'http://localhost:3100',
    trace: 'off',
    screenshot: 'only-on-failure',
  },
});
