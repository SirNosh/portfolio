import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { sections } from './src/app/script.js'

// GitHub Pages serves files, so each section's address gets a copy of index.html under its own title.
const pages = {
  name: 'pages',
  enforce: 'post',
  generateBundle(_, bundle) {
    for (const { id, title } of sections) {
      const source = bundle['index.html'].source.replace('<title>', `<title>${title.replace(/\s*\[.*\]/, '')} · `)
      this.emitFile({ type: 'asset', fileName: `${id}/index.html`, source })
    }
  },
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), pages],
  base: '/portfolio/', // GitHub Pages base path
})
