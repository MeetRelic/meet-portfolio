import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// GitHub Pages serves the site from /meet-portfolio/, so built files need that prefix.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/meet-portfolio/' : '/',
  plugins: [react(), tailwindcss()],
}))
