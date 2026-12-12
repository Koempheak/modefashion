import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Frontend-only build — no backend, no API layer.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: true,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
