import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    include: ['tests/**/*.test.{ts,tsx}'],
    environmentMatchGlobs: [
      ['tests/ui.unit.test.tsx', 'jsdom'],
      ['tests/api.integration.test.ts', 'node'],
    ],
  },
});
