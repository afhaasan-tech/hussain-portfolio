import { defineConfig } from 'vite';

// Relative base so the build works at https://<user>.github.io/hussain-portfolio/ and from any folder.
export default defineConfig({
  base: './',
  build: { target: 'es2020', cssMinify: true, chunkSizeWarningLimit: 600 },
});
