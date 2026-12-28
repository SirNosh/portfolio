# Dev Vyas

Portfolio: **[sirnosh.github.io/portfolio](https://sirnosh.github.io/portfolio/)**

A few short pages over one hyper-pixelated painting that never dries. Monet painted the same motif over and over in different light, and so does this: every page is the same corner of a tennis court, its net and its ball exactly where they were, with another world around them.

The ball drops in, and its first bounce paints the court. Point at it and it hops. Move over the paint and it smears, then heals. Pointing at a section on the home page turns the ground under it into that section's, and opening it spreads the new scene out from the click.

## How it works

- **The script.** `src/app/script.js` holds every word: the home page, then the sections, each with its title, its headline, its featured rows (a line, what it is, links) and its index rows (a name, what it is, links). The comment at its top explains the format.
- **Pages.** Each section has its own address, such as `/portfolio/evals/`. `src/lib/page.js` works out which page an address shows and swaps only the words, so the painting stays up between pages; the build writes a copy of `index.html` at each address (`vite.config.js`), so every page can be opened and shared directly. Links into the old single page (`/portfolio/#evals`) still work.
- **For AI.** `/portfolio/llms/` is the whole site as plain markdown, for AI agents and chatbots; people can only reach it from the index. `src/app/llms.js` makes the text from the script and `llms/index.html` is the page. Most chatbots don't run JavaScript, so the build also puts the text in every page's HTML, out of sight and after a link to that page, and in `llms.txt` (`vite.config.js`).
- **Words.** `src/components/Home.jsx` is the home page and `Section.jsx` a section's.
- **The painting.** `src/lib/scenes.js` places the court, the same for every page, and says what's around it on each one and what stroke belongs at any point; `painting.js` lays the strokes on a canvas about 160 cells wide, and does the smearing, the ripples and the change of scene; `ball.js` is the ball, its bounce and its seam; `brush.js` has the noise and the colour mixing (OKLab).
- **Motion.** Lines rise into view once, and the page scrolls natively. A change of page is never a cut: the new scene spreads over the old one, the title you picked goes to its new place, and the other words fade. At rest the painting runs at 12 frames a second and takes about 1% of a processor core. Reduced motion keeps everything still and visible.
- **Contrast.** The ground gets deeper and calmer where the words begin, and text is measured on the paint behind it: 3:1 for the name, titles and headlines, 7:1 for the small text, 4.5:1 for the top bar.

## Stack

React 19 · Vite

Type: three families. Peace Sans for the name and titles (heavy caps), Open Sauce Sans for the lines, Space Mono for labels, the project lines and the index. Peace Sans and Open Sauce Sans are SIL OFL fonts served from the site (Fontsource packages); Space Mono comes from Google Fonts. No italics anywhere.

## Editing content

- **Every word:** `src/app/script.js`; the page for AI follows by itself. Project links are in `src/app/links.js`, contact links in `src/app/siteData.js`.
- **A new section** needs an entry in `script.js` and a painting under the same `id` in `src/lib/scenes.js`.

## Publishing a post

Posts are published on Substack (https://sirnosh.substack.com). To list one on the site, add a featured row to the writing section in `src/app/script.js`: its title, date and status, a short line, a one-sentence summary and its link.

## Development

```
npm install
npm run dev       # local dev server
npm run lint
npm run build     # production build in dist/
npm run preview   # serve the build
```

The build uses `base: '/portfolio/'`. Every push to `main` deploys to GitHub Pages through `.github/workflows/deploy.yml` (lint, build, deploy).
