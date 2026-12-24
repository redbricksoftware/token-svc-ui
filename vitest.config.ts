import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    // Same origin as the mocked API: msw 3 lets jsdom send real CORS preflights.
    environmentOptions: { jsdom: { url: 'http://test.local/' } },
    globals: true,
    setupFiles: ['./test/setup.ts'],
    css: false,
    include: ['test/**/*.test.{ts,tsx}'],
  },
});
