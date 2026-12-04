import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// BASE_PATH=/EcoFeira/ no build do GitHub Pages (site servido em /<repositório>/).
export default defineConfig({
  base: process.env.BASE_PATH || '/',
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    proxy: {
      // Em desenvolvimento, /api vai para a API Java (Spring Boot).
      '/api': {
        target: process.env.API_PROXY || 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
})
