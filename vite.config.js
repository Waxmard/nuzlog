import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

export default defineConfig({
  base: '/',
  build: {
    chunkSizeWarningLimit: 1000,
  },
  server: {
    host: true,
    port: 4173,
  },
  test: {
    coverage: {
      provider: 'v8',
      include: ['src/utils/**/*.js'],
      exclude: ['src/utils/__tests__/**'],
      thresholds: {
        lines: 70,
      },
    },
  },
  preview: {
    allowedHosts: ['localhost', '.trycloudflare.com'],
  },
  plugins: [vue()],
})
