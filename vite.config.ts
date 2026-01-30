import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    open: true,
    proxy: {
      '/api/vito': {
        target: 'https://openapi.vito.ai',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/vito/, ''),
        secure: true,
      },
    },
  },
});
