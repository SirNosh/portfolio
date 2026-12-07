# Dev Vyas

Single-page portfolio: **[sirnosh.github.io/portfolio](https://sirnosh.github.io/portfolio/)**

One dark scrolling page, newest work first. It opens on a hyper-pixelated night court, drawn live: a tennis ball drops in, bounces and settles on the baseline, and hops in place when you point at it. As it lands, the name rises over it in bold caps. Then come the chapters (evals, agents, reinforcement learning, architectures, then work, writing and contact). Their lines are a rebus, with small cut-out pictures set between the words. Each project gets one line of what it is, in mono, and everything else in a chapter is a one-line list. At the foot, the page comes round to the top again.

## How it works

- **The script.** `src/app/script.js` holds every section: its number, title and band, its rebus lines, its featured rows (a line, what it is, links) and its index rows (a name, what it is, links). The comment at its top explains the format. In a line, `[word]` sets a picture; `pictures` says which picture stands for which word, and the index dialog shows them as a legend.
- **Sections.** `src/components/Section.jsx` draws a band, the rows and the index; `src/components/Rebus.jsx` parses a line. The words always stay, so the pictures are decorative.
- **Motion** (`src/styles/page.css`, `src/lib/page.js`). Lines rise into view once. Bands drift a little slower than the page and pull focus as they enter, as CSS scroll-driven animations, so the wheel is never hijacked. The hero's court (`src/lib/court.js`) is drawn at 24 frames a second, only while it's on screen. Reduced motion keeps everything still and visible, and the court is one still frame.
- **The loop.** The page ends on a copy of the hero; once it fills the screen, the page jumps to the top, where the same picture is.
- **Contrast.** Text over a photograph sits in a feathered shadow, and is measured on the pixels behind it: 3:1 for the name, titles and headlines, 4.5:1 for the rest.

## Stack

React 19 · Vite

Type: two families. Space Grotesk for every word (bold caps for the name and titles), Space Mono, the family it was drawn from, for labels, the project lines and the index. No italics anywhere.

## Editing content

- **Everything on the page:** `src/app/script.js`. Project links are in `src/app/links.js`, contact links in `src/app/siteData.js`.
- **Pictures** come from Wikimedia Commons (CC0 or public domain only) and The Met's Open Access collection (public domain only). Add one to `scripts/cast/manifest.json` (`band: true` for a photograph behind a chapter, anything else is a cut-out for a line), then run from the repo root:

  ```
  python -I scripts/cast/fetch.py      # downloads the originals outside the repo; records their sources in src/app/credits.json
  python -I scripts/cast/cut.py ID     # develops it (a cut-out is matted first) into public/assets/cast/ID.webp
  ```

  `cut.py` needs rembg, Pillow, NumPy and SciPy. It also writes a contact sheet, each picture before and after, to check by eye. A new cut-out also needs its width in `CHIP_WIDTHS` in `script.js`.

## Publishing a post

Posts are published on Substack (https://sirnosh.substack.com). To list one on the page, add a row to the writing section in `src/app/script.js`: date, title, one-line summary, `substack`, and its link.

The first post, "Don't Touch Page One", also still has a page here, so links that were shared before the move keep working. Each such post is a folder in `writing/`. Its name becomes the URL (`/portfolio/writing/<folder>/`).

```
writing/my-post/
  index.md      # frontmatter (title, date, summary), then the post in Markdown
  images/*.svg  # figures referenced as ![alt](images/name.svg)
  og.png        # optional 1200x630 link-preview image
```

```
---
title: My Post
date: 2026-11-01
summary: One or two sentences, used in the page description and link previews.
---
```

On push, `scripts/writing-plugin.js` renders each post into its own page in the site's type and colours, without the React bundle. The pages are dark only, so a figure that switches palette with `prefers-color-scheme` ships with its dark rules always on. `npm run dev` serves posts at the same URLs.

## Development

```
npm install
npm run dev       # local dev server
npm run lint
npm run build     # production build in dist/
npm run preview   # serve the build
```

The build uses `base: '/portfolio/'`. Every push to `main` deploys to GitHub Pages through `.github/workflows/deploy.yml` (lint, build, deploy).

## Credits

Every photograph and cut-out is CC0 or public domain, from Wikimedia Commons or The Met. Where each one comes from, with a link to its source page, is recorded in `src/app/credits.json`.
