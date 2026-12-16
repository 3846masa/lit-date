import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: [
      { find: /^moment$/, replacement: 'moment/min/moment-with-locales' },
      { find: /^tinytime$/, replacement: 'tinytime/dist/tinytime.js' },
    ],
  },
  test: {
    benchmark: {
      enabled: true,
      include: ['src/**/*.bench.js'],
    },
    fileParallelism: false,
    browser: {
      enabled: true,
      headless: true,
      instances: [
        {
          browser: 'chromium',
          provider: playwright({
            launchOptions: {
              channel: 'chrome',
            },
          }),
        },
        { browser: 'webkit' },
        { browser: 'firefox' },
      ],
      provider: playwright(),
    },
  },
});
