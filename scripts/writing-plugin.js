import fs from 'fs'
import path from 'path'
import { Marked } from 'marked'

// Renders writing/<slug>/index.md into standalone pages at <base>writing/<slug>/, styled like the
// site but without the React bundle, and exposes post metadata as `virtual:writings`.

const SITE = 'https://sirnosh.github.io'
const VIRTUAL = 'virtual:writings'
const RESOLVED = `\0${VIRTUAL}`
const DARK_QUERY = '@media (prefers-color-scheme: dark)'

const escape = (value) => String(value)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const slugify = (text) => text.toLowerCase().replace(/<[^>]+>/g, '').replace(/&[a-z#0-9]+;/g, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

function formatDate(date) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
}

function parse(source) {
  const text = source.replace(/\r\n/g, '\n')
  const match = text.match(/^---\n([\s\S]*?)\n---\n/)
  const meta = {}
  if (match) {
    for (const line of match[1].split('\n')) {
      const split = line.indexOf(':')
      if (split > 0) meta[line.slice(0, split).trim()] = line.slice(split + 1).trim()
    }
  }
  return { meta, body: match ? text.slice(match[0].length) : text }
}

function loadPosts(root, base) {
  const dir = path.join(root, 'writing')
  if (!fs.existsSync(dir)) return []
  return fs.readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && fs.existsSync(path.join(dir, entry.name, 'index.md')))
    .map((entry) => {
      const { meta, body } = parse(fs.readFileSync(path.join(dir, entry.name, 'index.md'), 'utf8'))
      const url = `${base}writing/${entry.name}/`
      return { slug: entry.name, dir: path.join(dir, entry.name), body, url, title: meta.title, date: meta.date, summary: meta.summary, dateLabel: formatDate(meta.date) }
    })
    .sort((a, b) => b.date.localeCompare(a.date))
}

// The figures switch palette with the OS colour scheme; the pages are light only, so each figure
// ships with its dark rules taken out.
export function lightOnly(svg) {
  const start = svg.indexOf(DARK_QUERY)
  if (start < 0) return svg
  let depth = 0
  let end = svg.indexOf('{', start)
  for (; end < svg.length; end += 1) {
    if (svg[end] === '{') depth += 1
    else if (svg[end] === '}' && (depth -= 1) === 0) break
  }
  return svg.slice(0, start) + svg.slice(end + 1)
}

// Width/height from the SVG root reserve each figure's space before its lazy load.
function svgSize(file) {
  const head = fs.existsSync(file) ? fs.readFileSync(file, 'utf8').slice(0, 400) : ''
  const width = head.match(/<svg[^>]*\swidth="([\d.]+)"/)?.[1]
  const height = head.match(/<svg[^>]*\sheight="([\d.]+)"/)?.[1]
  return width && height ? ` width="${width}" height="${height}"` : ''
}

function renderBody(markdown, dir) {
  const marked = new Marked({ gfm: true })
  marked.use({
    renderer: {
      heading({ tokens, depth, text }) {
        return `<h${depth} id="${slugify(text)}">${this.parser.parseInline(tokens)}</h${depth}>\n`
      },
      paragraph({ tokens }) {
        if (tokens.length !== 1 || tokens[0].type !== 'image' || !/^images\/.+\.svg$/.test(tokens[0].href)) return false
        const { href, text } = tokens[0]
        const size = svgSize(path.join(dir, href))
        const img = `<a href="${href}" target="_blank" rel="noopener"><img src="${href}" alt="${escape(text)}"${size} loading="lazy" decoding="async" /></a>`
        return `<figure class="figure"><div class="figure-scroll">${img}</div></figure>\n`
      },
    },
  })
  return marked.parse(markdown)
    .replace(/<table>/g, '<div class="table-wrap"><table>')
    .replace(/<\/table>/g, '</table></div>')
}

function renderPage(post, base, css) {
  const url = `${SITE}${post.url}`
  const hasOg = fs.existsSync(path.join(post.dir, 'og.png'))
  const image = hasOg ? `${url}og.png` : ''
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <title>${escape(post.title)} · Dev Vyas</title>
  <meta name="description" content="${escape(post.summary)}" />
  <link rel="canonical" href="${url}" />
  <meta name="theme-color" content="#f4ead5" />
  <meta property="og:type" content="article" />
  <meta property="og:site_name" content="Dev Vyas" />
  <meta property="og:title" content="${escape(post.title)}" />
  <meta property="og:description" content="${escape(post.summary)}" />
  <meta property="og:url" content="${url}" />
  <meta property="article:published_time" content="${post.date}" />
  <meta name="twitter:card" content="${hasOg ? 'summary_large_image' : 'summary'}" />
  <meta name="twitter:title" content="${escape(post.title)}" />
  <meta name="twitter:description" content="${escape(post.summary)}" />
  ${hasOg ? `<meta property="og:image" content="${image}" />\n  <meta property="og:image:width" content="1200" />\n  <meta property="og:image:height" content="630" />\n  <meta name="twitter:image" content="${image}" />` : ''}
  <link rel="icon" type="image/png" href="${base}nosh.png" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400..800&family=Courier+Prime:wght@400;700&family=Instrument+Serif:ital@1&display=swap" rel="stylesheet" />
  <style>${css}</style>
</head>
<body>
  <header class="post-bar">
    <a class="wordmark" href="${base}">Dev Vyas<span class="dot" aria-hidden="true"></span></a>
    <span class="crumb" aria-hidden="true">## writing</span>
  </header>
  <main class="post">
    <article class="post-body">
${renderBody(post.body, post.dir)}
    </article>
    <footer class="post-foot">
      <time datetime="${post.date}">Published ${post.dateLabel}</time>
      <a href="${base}#writing">&larr; Back to the portfolio</a>
    </footer>
  </main>
</body>
</html>
`
}

export default function writingPlugin() {
  let root
  let base
  let outDir
  let building = false
  const styles = () => ['tokens.css', 'post.css']
    .map((file) => fs.readFileSync(path.join(root, 'src/styles', file), 'utf8'))
    .join('\n')
    .replace(/url\("\/assets\//g, `url("${base}assets/`)
  const figure = (post, name) => {
    const file = path.join(post.dir, 'images', name)
    return fs.existsSync(file) ? lightOnly(fs.readFileSync(file, 'utf8')) : null
  }

  return {
    name: 'portfolio-writing',
    configResolved(config) {
      root = config.root
      base = config.base
      outDir = path.resolve(root, config.build.outDir)
      building = config.command === 'build'
    },
    resolveId(id) {
      return id === VIRTUAL ? RESOLVED : null
    },
    load(id) {
      if (id !== RESOLVED) return null
      const writings = loadPosts(root, base).map(({ slug, title, date, dateLabel, summary, url }) => ({ slug, title, date, dateLabel, summary, url }))
      return `export const writings = ${JSON.stringify(writings)}`
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const match = req.url?.split('?')[0].match(new RegExp(`^${base}writing/([^/]+)/(.*)$`))
        const post = match && loadPosts(root, base).find((candidate) => candidate.slug === match[1])
        if (!post) return next()
        const rest = match[2]
        if (rest === '' || rest === 'index.html') {
          res.setHeader('Content-Type', 'text/html; charset=utf-8')
          return res.end(renderPage(post, base, styles()))
        }
        const image = rest.match(/^images\/([^/]+\.svg)$/)
        const svg = image && figure(post, image[1])
        if (svg) {
          res.setHeader('Content-Type', 'image/svg+xml')
          return res.end(svg)
        }
        if (rest === 'og.png' && fs.existsSync(path.join(post.dir, 'og.png'))) {
          res.setHeader('Content-Type', 'image/png')
          return res.end(fs.readFileSync(path.join(post.dir, 'og.png')))
        }
        return next()
      })
    },
    closeBundle() {
      // Vite also calls this when the dev server closes; only a build writes pages.
      if (!building) return
      for (const post of loadPosts(root, base)) {
        const target = path.join(outDir, 'writing', post.slug)
        fs.mkdirSync(path.join(target, 'images'), { recursive: true })
        fs.writeFileSync(path.join(target, 'index.html'), renderPage(post, base, styles()))
        for (const name of fs.readdirSync(path.join(post.dir, 'images')).filter((file) => file.endsWith('.svg'))) {
          fs.writeFileSync(path.join(target, 'images', name), lightOnly(fs.readFileSync(path.join(post.dir, 'images', name), 'utf8')))
        }
        if (fs.existsSync(path.join(post.dir, 'og.png'))) fs.copyFileSync(path.join(post.dir, 'og.png'), path.join(target, 'og.png'))
      }
    },
  }
}
