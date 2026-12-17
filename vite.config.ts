import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  // Local/custom-domain: `/`. GitHub Pages workflow sets VITE_BASE_PATH=/BloomingEarth/
  base: process.env.VITE_BASE_PATH ?? '/',
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    css: true,
  },
  assetsInclude: ['**/*.glb', '**/*.gltf'],
})
