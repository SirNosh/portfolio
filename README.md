# Dev Vyas

Single-page portfolio: **[sirnosh.github.io/portfolio](https://sirnosh.github.io/portfolio/)**

A scroll-staged manifesto. Every chapter is a flat-colour set, a wall over a floor, with museum cut-outs standing in it. Scrolling moves a playhead through the script: the lines come in one beat at a time and the props act them out. A teal token hops between words and props the whole way, and lands as the full stop on the name. After the curtain call, the page loops back to the start.

## How it works

- **The script.** `src/app/script.js` is the whole stage in one file: each scene's wall and floor colours, its props, its lines, how it comes in and where the token goes. The comment at its top explains the format.
- **The playhead.** `src/lib/film.js` gives each scene one paused anime.js timeline (its entrance, each beat's line and each beat's prop moves) and seeks it to the scroll position. The playhead eases toward the scroll every frame, so the stage trails with a little weight; the wheel is never hijacked. Scenes come in by iris, pan, tilt, rise or pull-back.
- **Jumps.** The index, links, keyboard focus and `#hash` URLs land straight on a scene with all its beats shown.
- **Scenes.** `src/components/Scene/Scene.jsx` draws a scene from its script entry. Its lines come first, so the page reads in order, and the set comes after. Props are placed in set units: a 1600 × 900 box anchored at the bottom centre of the screen. Things no photograph covers, such as a balance, dominoes, Delft tiles and the curtain, are drawn in CSS in `src/styles/stage.css`.
- **The loop.** The curtain call sets the name exactly where the hero's stands. Scrolling on irises the hero back in round that same full stop, then the page returns to the top.
- **Phones.** On a portrait screen the set is 60% of the height and cropped at the sides, and wide arrangements have their own portrait positions.
- **Reduced motion.** The scenes sit in normal flow, each as its last beat leaves it, with nothing moving.
- **Loading.** Pictures load for the scene in view and its neighbours.

## Stack

React 19 · Vite · anime.js

Type: Archivo for titles and lines, Instrument Serif italic for emphasis, Courier Prime for notes and code.

## Editing content

- **Everything on the stage:** `src/app/script.js`. Project links are in `src/app/links.js`, contact links in `src/app/siteData.js`.
- **Cut-outs** come from The Met's Open Access collection, public domain only. Add one to `scripts/cast/manifest.json`, then run from the repo root:

  ```
  python -I scripts/cast/fetch.py      # downloads the originals outside the repo; writes src/app/credits.json
  python -I scripts/cast/cut.py ID     # mattes it and writes public/assets/cast/ID.webp
  ```

  `cut.py` needs rembg, Pillow, NumPy and SciPy. It also writes a contact sheet of the mattes to check by eye.
- **Diagrams** are SVGs in `scripts/diagrams/`. `python -I scripts/diagrams/age.py` prints them as old plates into `public/assets/diagrams/` (it needs Chrome), and they hang framed on the set walls.

## Publishing a post

Each post is a folder in `writing/`. Its name becomes the URL (`/portfolio/writing/<folder>/`).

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

On push, `scripts/writing-plugin.js` renders each post into its own page in the stage's type and colours, without the React bundle. It also adds the post to the list in the writing scene, newest first. The pages are light only, so a figure that switches palette with `prefers-color-scheme` ships with its dark rules taken out. `npm run dev` serves posts at the same URLs.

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

Every picture on the stage is a public-domain object from The Met's Open Access collection. Each one is credited, with a link to its page at The Met, at the foot of the site's index (`src/app/credits.json`). The diagrams are drawn for this site.
