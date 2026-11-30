import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: '/PeerGuide2.0/',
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