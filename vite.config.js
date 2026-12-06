import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    // Convierte la app en PWA: genera el manifest y el service worker al hacer "npm run build"
    VitePWA({
      // Cuando subimos una versión nueva, la app se actualiza sola la próxima vez que se abra
      registerType: 'autoUpdate',
      // Archivos de public/ que también se guardan para que funcionen sin internet
      includeAssets: ['favicon.svg', 'favicon.ico', 'apple-touch-icon-180x180.png'],
      manifest: {
        name: 'SeñalaMX',
        short_name: 'SeñalaMX',
        description: 'Reporta incidencias de tu municipio: baches, alumbrado, basura y más.',
        lang: 'es',
        theme_color: '#1e3fae',
        background_color: '#ffffff',
        // "standalone" = se abre como app, sin la barra del navegador
        display: 'standalone',
        start_url: '/',
        scope: '/',
        icons: [
          { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Solo se guardan en caché los archivos de la app (JS, CSS, HTML, íconos).
        // OJO: las llamadas a Supabase NO se guardan a propósito, para que los reportes
        // y la sesión siempre vengan frescos del servidor.
        globPatterns: ['**/*.{js,css,html,svg,png,ico}'],
        // Si alguien entra directo a /login, /admin, etc. sin internet, se carga la app igual
        navigateFallback: 'index.html',
        // Si algún archivo de la app pesa mucho, se deja fuera del precaché
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        runtimeCaching: [
          {
            // La tipografía de Google Fonts casi nunca cambia, así que se guarda un año
            urlPattern: ({ url }) =>
              url.origin === 'https://fonts.googleapis.com' || url.origin === 'https://fonts.gstatic.com',
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts',
              expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
})
