import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { markdown } from './src/app/llms.js'
import { sections } from './src/app/script.js'

const text = markdown.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/(https?:|mailto:)[^\s)]+/g, '<a href="$&">$&</a>')

// GitHub Pages serves files, so each section's address gets a copy of index.html under its own title. The site as
// markdown (llms.js) goes into every page's HTML, and into llms.txt as it is.
const pages = {
  name: 'pages',
  enforce: 'post',
  transformIndexHtml: (html) => html.replace('<!--markdown-->', () => text),
  generateBundle(_, bundle) {
    this.emitFile({ type: 'asset', fileName: 'llms.txt', source: markdown })
    for (const { id, title } of sections) {
      const source = bundle['index.html'].source.replace('<title>', `<title>${title} · `)
      this.emitFile({ type: 'asset', fileName: `${id}/index.html`, source })
    }
  },
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), pages],
  base: '/portfolio/', // GitHub Pages base path
  build: { rollupOptions: { input: ['index.html', 'llms/index.html'] } },
})
