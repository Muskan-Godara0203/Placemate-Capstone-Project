import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// the proxy keeps the refresh-token cookie same-origin in development
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, proxy: { '/api': 'http://localhost:5000' } },
});
