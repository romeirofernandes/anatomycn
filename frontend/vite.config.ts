import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import { resolve } from 'node:path'
import { pages } from './scripts/pages.ts'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), pages()],
  resolve: {
    alias: {
      "@": resolve(__dirname, "src"),
    },
  },
})
