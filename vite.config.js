import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { shouldCacheCloudinaryImage } from './src/utils/videoPlayback.js'
import { staticSeoPlugin } from './scripts/static-seo-plugin.js'

export default defineConfig({
  plugins: [
    react(),
    staticSeoPlugin(),
    VitePWA({
      injectRegister: false,
      registerType: 'prompt',
      includeAssets: ['favicon.svg', 'favicon-*.png', 'apple-touch-icon.png', 'og-image.png', 'robots.txt', 'icon-*.png'],
      manifest: {
        name: 'Bismillah Spray Center',
        short_name: 'Bismillah SC',
        description: 'Premium Agricultural Solutions for Pakistan',
        theme_color: '#173b2d',
        background_color: '#173b2d',
        display: 'standalone',
        orientation: 'portrait-primary',
        start_url: '/',
        scope: '/',
        icons: [
          { src: '/icon-192.png',          sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/icon-192-maskable.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
          { src: '/icon-512.png',          sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: '/icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: '/apple-touch-icon.png',  sizes: '180x180', type: 'image/png' },
        ]
      },
      workbox: {
        importScripts: ['/sw-cleanup.js'],
        maximumFileSizeToCacheInBytes: 10 * 1024 * 1024,
        runtimeCaching: [
          {
            urlPattern: ({ request }) => request.destination === 'font',
            handler: 'CacheFirst',
            options: { cacheName: 'used-fonts-v1', expiration: { maxEntries: 16, maxAgeSeconds: 60 * 60 * 24 * 365 }, cacheableResponse: { statuses: [0, 200] } }
          },
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts',
              expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] }
            }
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'gstatic-fonts',
              expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] }
            }
          },
          {
            urlPattern: /^https:\/\/images\.unsplash\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'unsplash-images',
              expiration: { maxEntries: 50, maxAgeSeconds: 60 * 60 * 24 * 30 },
              cacheableResponse: { statuses: [0, 200] }
            }
          },
          {
            // Cloudinary images — cache aggressively
            urlPattern: shouldCacheCloudinaryImage,
            handler: 'CacheFirst',
            options: {
              cacheName: 'cloudinary-images',
              expiration: { maxEntries: 100, maxAgeSeconds: 60 * 60 * 24 * 7 },
              cacheableResponse: { statuses: [0, 200] }
            }
          }
        ],
        cleanupOutdatedCaches: true,
        skipWaiting: false,
        clientsClaim: true,
        // Font files can be large. Cache only those requested by the visitor.
        globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
        globIgnores: ['**/node_modules/**/*'],
        navigateFallback: null
      },
      devOptions: { enabled: false }
    })
  ],
  server: {
    port: 5173,
    proxy: {
      '/api': { target: 'http://localhost:5000', changeOrigin: true },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    // Minify with esbuild (default, very fast)
    minify: 'esbuild',
    // CSS code splitting
    cssCodeSplit: true,
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        // Fine-grained chunk splitting — users only download what they need
        manualChunks(id) {
          if (!id.includes('node_modules')) return

          const normalizedId = id.toString()

          if (normalizedId.includes('react-dom')) return 'vendor-react-dom'
          if (normalizedId.includes('react-router')) return 'vendor-router'
          if (normalizedId.includes('framer-motion')) return 'vendor-framer'
          if (normalizedId.includes('react-icons')) return 'vendor-icons'
          if (normalizedId.includes('axios')) return 'vendor-axios'
          if (normalizedId.includes('react-toastify')) return 'vendor-toast'
          if (normalizedId.includes('react-helmet-async')) return 'vendor-helmet'
          if (normalizedId.includes('chart.js') || normalizedId.includes('react-chartjs-2')) return 'vendor-chart'
          if (normalizedId.includes('react-masonry-css')) return 'vendor-masonry'
          if (normalizedId.includes('react-intersection-observer')) return 'vendor-observer'
          if (/\/node_modules\/(react|scheduler)\//.test(normalizedId.replaceAll('\\', '/'))) return 'vendor-react'
          return 'vendor-misc'
        },
        // Consistent file names for better CDN caching
        chunkFileNames: 'assets/js/[name]-[hash].js',
        entryFileNames: 'assets/js/[name]-[hash].js',
        assetFileNames: 'assets/[ext]/[name]-[hash].[ext]',
      },
    },
  },
})

