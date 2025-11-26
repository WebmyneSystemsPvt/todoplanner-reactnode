import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
  },
  optimizeDeps: {
    include: ['@heroicons/react'],
  },
  css: {
    postcss: {
      config: false, // Disable Vite's default PostCSS config loading
    },
  },
});
