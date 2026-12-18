import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    // Split long-lived vendor bundles so reloads reuse browser cache instead of re-fetching app code.
    chunkSizeWarningLimit: 900,
    modulePreload: {
      resolveDependencies(_filename, deps) {
        return deps.filter((d) => !d.includes('vendor-motion') && !d.includes('vendor-three'))
      },
    },
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return
          if (id.includes('three')) return 'vendor-three'
          if (id.includes('framer-motion') || id.includes('motion-dom') || id.includes('motion-utils')) {
            return 'vendor-motion'
          }
          if (id.includes('lucide-react')) return 'vendor-icons'
          if (id.includes('react-dom') || id.includes('/react/') || id.includes('\\react\\')) {
            return 'vendor-react'
          }
        },
      },
    },
  },
})
