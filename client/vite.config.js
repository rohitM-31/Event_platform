import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// In development, /api and /uploads are forwarded to the Express server,
// so the client can use relative URLs everywhere (same as in production).
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:5000',
      '/uploads': 'http://localhost:5000',
    },
  },
});
