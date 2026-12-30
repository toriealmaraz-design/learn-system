import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { access } from 'node:fs/promises'
import path from 'node:path'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

/**
 * Vercel runs the files in /api as edge functions. `vite dev` (used for local preview)
 * has no such runtime, so this serves the same handlers in-process with Web Request/Response.
 */
function devApi(): Plugin {
  let root = process.cwd()
  let apiDir = path.join(root, 'api')

  return {
    name: 'study-portal-dev-api',
    apply: 'serve',
    config(userConfig, { mode }) {
      root = userConfig.root ? path.resolve(userConfig.root) : process.cwd()
      apiDir = path.join(root, 'api')
      const env = loadEnv(mode, root, '')
      for (const [key, value] of Object.entries(env)) {
        if (process.env[key] === undefined) process.env[key] = value
      }
    },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const rawUrl = req.url || ''
        if (!rawUrl.startsWith('/api/')) return next()

        const pathname = new URL(rawUrl, 'http://localhost').pathname
        const file = path.join(root, `${pathname.slice(1)}.ts`)
        if (!file.startsWith(apiDir + path.sep)) return next()
        try {
          await access(file)
        } catch {
          return next()
        }

        try {
          const mod = await server.ssrLoadModule(`/${pathname.slice(1)}.ts`)
          const handler = mod.default as ((request: Request) => Promise<Response>) | undefined
          if (typeof handler !== 'function') return next()

          const proto =
            (req.headers['x-forwarded-proto'] as string | undefined)?.split(',')[0]?.trim() ||
            ('encrypted' in req.socket && req.socket.encrypted ? 'https' : 'http')
          const host = req.headers['x-forwarded-host'] || req.headers.host || 'localhost'
          const url = `${proto}://${host}${rawUrl}`

          let body: Buffer | undefined
          if (req.method !== 'GET' && req.method !== 'HEAD') {
            const chunks: Buffer[] = []
            for await (const chunk of req) chunks.push(Buffer.from(chunk))
            body = Buffer.concat(chunks)
          }

          const headers = new Headers()
          for (const [key, value] of Object.entries(req.headers)) {
            if (Array.isArray(value)) value.forEach((item) => headers.append(key, item))
            else if (value !== undefined) headers.set(key, value)
          }

          const request = new Request(url, {
            method: req.method,
            headers,
            body: body ? new Uint8Array(body) : undefined,
          })
          const response = await handler(request)
          const responseBody = Buffer.from(await response.arrayBuffer())

          res.statusCode = response.status
          response.headers.forEach((value, key) => {
            if (key === 'set-cookie') return
            res.setHeader(key, value)
          })
          const cookies = response.headers.getSetCookie?.() ?? []
          if (cookies.length) res.setHeader('set-cookie', cookies)
          res.end(responseBody)
        } catch (error) {
          server.ssrFixStacktrace?.(error as Error)
          console.error('[v0] dev api error:', error)
          res.statusCode = 500
          res.setHeader('content-type', 'application/json; charset=utf-8')
          res.setHeader('cache-control', 'no-store')
          res.end(JSON.stringify({ ok: false, error: 'Server error' }))
        }
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    devApi(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: null,
      includeAssets: ['favicon.svg', 'icons/icon-192.png', 'icons/icon-512.png'],
      manifest: {
        name: 'NexusLearn',
        short_name: 'NexusLearn',
        description: 'Short lessons, practice and read-aloud for Ghana Basic 4 and JHS 1 learners.',
        theme_color: '#F5F3EE',
        background_color: '#F5F3EE',
        display: 'standalone',
        orientation: 'any',
        start_url: '/',
        scope: '/',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,webmanifest}'],
        // Lesson JSON is cached on demand (runtime) to keep install size small on mobile data.
        globIgnores: [
          'pyodide/**',
          'icons/icon-1024.png',
          '**/plus-jakarta-sans-cyrillic-ext-wght-normal.woff2',
          '**/plus-jakarta-sans-vietnamese-wght-normal.woff2',
          '**/plus-jakarta-sans-latin-ext-wght-normal.woff2',
          'assets/b[1-9]-*.js',
        ],
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/api\//, /^\/admin\//],
        skipWaiting: true,
        clientsClaim: true,
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            urlPattern: ({ request, url, sameOrigin }) => request.mode === 'navigate' && sameOrigin && !url.pathname.startsWith('/~oauth'),
            handler: 'NetworkFirst',
          },
          {
            urlPattern: ({ url, sameOrigin }) => sameOrigin && /\/assets\/b[1-9]-.*\.js$/.test(url.pathname),
            handler: 'CacheFirst',
            options: {
              cacheName: 'lesson-chunks',
              expiration: { maxEntries: 600, maxAgeSeconds: 60 * 60 * 24 * 30 },
            },
          },
        ],
      },
      devOptions: { enabled: false },
    }),
  ],
  server: {
    allowedHosts: ['sb-3t4q2wueyh7w.vercel.run'],
  },
})
