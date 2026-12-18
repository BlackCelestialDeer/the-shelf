import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';

// GitHub Pages serves the app from /the-shelf/.
export default defineConfig({
  base: '/the-shelf/',
  plugins: [preact()],
});
