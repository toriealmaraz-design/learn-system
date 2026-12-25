import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      injectRegister: null,
      includeAssets: ['favicon.svg', 'icons/icon-192.png', 'icons/icon-512.png'],
      manifest: {
        name: 'Study Portal',
        short_name: 'Study',
        description: 'Short lessons, practice and read-aloud for Ghana Basic Education learners (Basic 1–9).',
        theme_color: '#F3F5FB',
        background_color: '#F3F5FB',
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
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            urlPattern: ({ url }) => /\/assets\/b[1-9]-.*\.js$/.test(url.pathname),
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
