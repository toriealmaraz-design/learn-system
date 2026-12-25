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
        description: 'Short lessons, practice and read-aloud for Basic 4 and JHS 1 learners in Ghana.',
        theme_color: '#0A0F1E',
        background_color: '#0A0F1E',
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
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,webmanifest,json}'],
        // Pyodide is several megabytes and is only fetched when Python is opened.
        // Unused font subsets and the large source icon stay out of the install cache too.
        globIgnores: [
          'pyodide/**',
          'icons/icon-1024.png',
          '**/plus-jakarta-sans-cyrillic-ext-wght-normal.woff2',
          '**/plus-jakarta-sans-vietnamese-wght-normal.woff2',
          '**/plus-jakarta-sans-latin-ext-wght-normal.woff2',
        ],
        navigateFallback: '/index.html',
        cleanupOutdatedCaches: true,
      },
      devOptions: { enabled: false },
    }),
  ],
  server: {
    allowedHosts: ['sb-3t4q2wueyh7w.vercel.run'],
  },
})
