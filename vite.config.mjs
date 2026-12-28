import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    sourcemap: process.env.ENABLE_SOURCEMAPS === 'true',
  },
  test: {
    exclude: ['node_modules', 'tests/browser/**'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json-summary', 'html'],
      reportsDirectory: 'coverage',
      include: [
        'src/services/storage.js',
        'src/services/storage-migration.js',
        'src/features/progress/progress.ts',
        'src/features/map/map-domain.ts',
        'src/features/sites/search.ts',
        'src/features/trails/trail-engine.ts',
      ],
      thresholds: {
        statements: 70,
        branches: 60,
        functions: 70,
        lines: 70,
      },
    },
  },
});
