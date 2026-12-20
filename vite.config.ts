import { appendFileSync, mkdirSync, readFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

/**
 * Development only: shows JavaScript errors on the page itself (a phone has no console),
 * prints them in this terminal, and saves them to node_modules/.tmp/client-errors.log.
 * See scripts/dev-error-display.js. None of it is in the built site.
 */
function devErrorDisplay(): Plugin {
  const log = 'node_modules/.tmp/client-errors.log'
  return {
    name: 'dev-error-display',
    apply: 'serve',
    transformIndexHtml() {
      return [
        {
          tag: 'script',
          children: readFileSync('scripts/dev-error-display.js', 'utf8'),
          injectTo: 'head-prepend',
        },
      ]
    },
    configureServer(server) {
      server.middlewares.use('/__client-error', (request, response) => {
        let body = ''
        request.on('data', (chunk: Buffer) => {
          if (body.length < 20_000) body += chunk.toString()
        })
        request.on('end', () => {
          const entry = `[${new Date().toISOString()}] ${body.slice(0, 20_000)}\n\n`
          server.config.logger.error(`\nError in a browser:\n${entry}`)
          mkdirSync('node_modules/.tmp', { recursive: true })
          appendFileSync(log, entry)
          response.statusCode = 204
          response.end()
        })
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), devErrorDisplay()],
  server: {
    // Reachable from other devices on the home network (phones, for testing) at http://skrewt-station.local:5173
    host: true,
    allowedHosts: ['skrewt-station.local', 'beep-boop.local'],
    // The guestbook API (worker/) runs in Wrangler. `npm run dev` starts both.
    proxy: { '/api': 'http://127.0.0.1:8787' },
  },
})
