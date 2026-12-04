import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.ts', 'tests/**/*.test.tsx'],
    globals: true,
    css: true,
    testTimeout: 30000,
    setupFiles: ['./tests/setupTests.tsx'],
    server: {
      deps: {
        inline: ['@goldlabelapps/uberedux'],
      },
    },
    coverage: {
      reporter: ['text', 'html'],
      include: ['src/**/*.{ts,tsx}'],
    },
  },
});
