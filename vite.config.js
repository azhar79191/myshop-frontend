import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { staticSeoPlugin } from './scripts/static-seo-plugin.js'

export default defineConfig({
  plugins: [react(), staticSeoPlugin()],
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

