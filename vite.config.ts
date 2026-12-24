import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.endsWith('three.core.js')) return 'math-geometry'
          if (id.includes('/three/')) return 'renderer'
        }
      }
    }
  }
})
