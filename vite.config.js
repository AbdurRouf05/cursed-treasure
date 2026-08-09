import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    watch: {
      // Ignore all files in public/assets to prevent EBUSY crash from newly added/locked images
      ignored: ['**/public/assets/**'],
    }
  }
})
