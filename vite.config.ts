import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Reachable from other devices on the home network (phones, for testing) at http://skrewt-station.local:5173
    host: true,
    allowedHosts: ['skrewt-station.local', 'beep-boop.local'],
    // The guestbook API (worker/) runs in Wrangler. `npm run dev` starts both.
    proxy: { '/api': 'http://127.0.0.1:8787' },
  },
})
