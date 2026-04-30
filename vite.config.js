import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/imou-api': {
        target: 'https://open.imoulife.com',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/imou-api/, ''),
      },
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test-setup.js',
    globals: true,
  },
})
