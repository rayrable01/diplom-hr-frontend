import { app } from './server/app.ts';
import react from '@vitejs/plugin-react';
import svgr from 'vite-plugin-svgr';
import path from 'node:path';
import { defineConfig } from 'vitest/config';

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  server: mode === 'fastapi' ? { proxy: { '/api': 'http://127.0.0.1:8011' } } : undefined,
  plugins: [
    react(),
    svgr(),
    mode !== 'fastapi' && {
      name: 'local-hr-mocks',
      configureServer(server) {
        server.middlewares.use('/api', app);
      },
      configurePreviewServer(server) {
        server.middlewares.use('/api', app);
      },
    },
  ],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, 'src'),
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    css: true,
    passWithNoTests: true,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'src/main.tsx',
        'src/test/**',
        'src/**/*.test.{ts,tsx}',
        'src/types/**',
        '**/*.d.ts',
      ],
    },
  },
}));
