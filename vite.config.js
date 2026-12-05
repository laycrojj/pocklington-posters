import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

// GitHub Pages serves a project site from /<repo-name>/. The deploy workflow sets
// BASE_PATH to that; locally (and later on a custom subdomain) it is just "/".
export default defineConfig({
  base: process.env.BASE_PATH || '/',
  plugins: [vue()],
});
