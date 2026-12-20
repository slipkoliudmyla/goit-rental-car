import { defineConfig } from '@playwright/test';

const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE;
const proxyServer = process.env.PLAYWRIGHT_PROXY;

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 60_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 1,
  use: {
    baseURL: 'http://127.0.0.1:3000',
    ...(proxyServer
      ? { proxy: { server: proxyServer, bypass: '127.0.0.1,localhost' }, ignoreHTTPSErrors: true }
      : {}),
    viewport: { width: 1440, height: 900 },
    launchOptions: executablePath ? { executablePath, args: ['--no-sandbox'] } : undefined,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'npm run start -- --hostname 127.0.0.1',
    url: 'http://127.0.0.1:3000',
    timeout: 60_000,
    reuseExistingServer: !process.env.CI,
  },
});
