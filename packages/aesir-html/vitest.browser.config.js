import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/browser/**/*.browser.test.js'],
    maxWorkers: 4,
    testTimeout: 30_000,
    hookTimeout: 30_000,
    setupFiles: ['./tests/browser/setup.js'],
    browser: {
      enabled: true,
      headless: true,
      screenshotFailures: false,
      provider: playwright(),
      instances: [{ browser: 'chromium' }, { browser: 'firefox', fileParallelism: false }]
    }
  }
});
