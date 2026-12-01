import { defineConfig } from 'vite';

export default defineConfig({
  base: process.env.VITE_BASE ?? (process.env.GITHUB_ACTIONS ? '/session-slides/' : '/'),
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
