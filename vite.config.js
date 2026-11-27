import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import writingPlugin from './scripts/writing-plugin.js'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), writingPlugin()],
  base: '/portfolio/', // GitHub Pages base path
})
