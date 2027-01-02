import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/__n8n_webhook': {
        target: 'https://n8n.srv1528732.hstgr.cloud',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/__n8n_webhook/, '/webhook'),
        configure: (proxy) => {
          proxy.on('proxyReq', (proxyReq) => {
            proxyReq.setHeader('origin', 'https://pixelflow.cloud')
          })
        },
      },
    },
  },
  build: {
    // Split long-lived vendor bundles so reloads reuse browser cache instead of re-fetching app code.
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return
          if (id.includes('react-dom') || id.includes('/react/') || id.includes('\\react\\')) {
            return 'vendor-react'
          }
        },
      },
    },
  },
})
