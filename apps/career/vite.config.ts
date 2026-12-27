import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// Served at finmango.org/career. The build lands in /career at the repo root,
// because the site's Cloudflare Pages project has no build step.
export default defineConfig({
  base: '/career/',
  plugins: [react()],
  build: { outDir: '../../career', emptyOutDir: true },
  test: { include: ['tests/**/*.test.ts'] },
});
