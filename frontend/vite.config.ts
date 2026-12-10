/// <reference types="vitest" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Forward API calls to the local Python API (scripts/dev_api.py) during development.
    proxy: { '/api': 'http://127.0.0.1:9000' },
    // shared/ (material catalogue, offline tips) lives one level up and is read by Python too.
    fs: { allow: ['..'] },
  },
  build: {
    // TensorFlow.js (~1.9 MB, ~300 KB gzipped) is a separate chunk loaded after first paint.
    chunkSizeWarningLimit: 2000,
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    globals: true,
  },
});
