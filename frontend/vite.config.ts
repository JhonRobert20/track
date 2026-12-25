import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // En desarrollo, /api va a la API local (npm run dev en backend).
    proxy: { '/api': 'http://localhost:3000' },
  },
});
