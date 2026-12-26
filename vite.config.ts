import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  build: {
    rollupOptions: {
      input: ['index.html', 'mobile.html'],
      output: {
        manualChunks(id) {
          if (id.endsWith('three.core.js')) return 'math-geometry'
          if (id.includes('/three/')) return 'renderer'
        }
      }
    }
  }
})
