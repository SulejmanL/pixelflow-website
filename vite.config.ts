import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    // three.js is lazy-loaded (see Hero.tsx), so its chunk never blocks first paint.
    chunkSizeWarningLimit: 900,
  },
})
