import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    target: 'es2022',
    // Photos and fonts stay separate files, so the browser can cache and prioritise them.
    assetsInlineLimit: 0
  }
});
