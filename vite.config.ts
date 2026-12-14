import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// The site lives at https://<user>.github.io/math-practice/, hence the base path.
export default defineConfig({
  base: '/math-practice/',
  plugins: [react()],
  build: { chunkSizeWarningLimit: 700 },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    css: false,
  },
});
