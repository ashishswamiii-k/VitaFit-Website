import { defineConfig } from 'vite';

export default defineConfig({
  base: './', // Use relative paths for GitHub Pages / static hosting compatibility
  build: {
    outDir: 'dist',
  }
});
