import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
// Relative base so assets resolve under any path (e.g. username.github.io/repo/).
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
})
