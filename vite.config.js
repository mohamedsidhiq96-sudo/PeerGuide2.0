import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    rollupOptions: {
      input: './index.html',
    },
  },
  server: {
    fs: {
      allow: ['..'],
    },
    port: 5173,
    open: true
  },
  define: {
    'process.env': {}
  }
});