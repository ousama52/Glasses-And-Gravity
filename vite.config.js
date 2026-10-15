import { defineConfig } from 'vite';

export default defineConfig({
  // relative base so the build works on Netlify or any static host subpath
  base: './',
});
