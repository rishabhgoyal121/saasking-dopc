import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    hmr: {
      host: '127.0.0.1',
    },
    proxy: {
      '/home-assignment-api': {
        target: 'https://consumer-api.development.dev.woltapi.com',
        changeOrigin: true,
        secure: true,
      },
    },
    watch: {
      usePolling: true,
      interval: 120,
    },
  },
  preview: {
    host: '127.0.0.1',
    proxy: {
      '/home-assignment-api': {
        target: 'https://consumer-api.development.dev.woltapi.com',
        changeOrigin: true,
        secure: true,
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
