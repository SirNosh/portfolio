import { useEffect, useLayoutEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { sections } from '../app/script'
import { carry, dropOver } from './painting'

// Which page this is, and the motion CSS can't do by itself (the rest is in page.css).
// - Every section has an address, /portfolio/evals/, and a copy of index.html there (vite.config.js), so
//   it can be opened and shared like any page. Inside the site a link only swaps the words, so the
//   painting stays up and changes scene. An old link into the single page (/portfolio/#evals) still works.
// - A change of page is no cut (turn): what's on screen stays there for the new scene to spread over, a title
//   that's on both pages goes from its old place to its new one, and the other words fade.
// - Each [data-reveal] rises into view once, the first time it enters; things entering together go a
//   beat apart. index.html hides them before the first paint, unless the reader prefers reduced motion.
//   On the first load the hero's text waits until the ball has all but settled (painting.js).

const BASE = import.meta.env.BASE_URL
const FADE = 250 // how long the last page's words take to go, in ms
const GLIDE = { duration: 600, easing: 'cubic-bezier(0.5, 0, 0.1, 1)' } // and a title to reach its new place
const WAIT = 400 // before the new words come: the title is nearly there
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
let clear = 0 // when they may come, in performance.now() time
export const address = (id) => (id ? `${BASE}${id}/` : BASE)

function here() {
  const id = location.hash.slice(1) || location.pathname.slice(BASE.length).replace(/\/$/, '')
  return sections.find((section) => section.id === id)
}

// Upright and round letters have some blank space on their left, and the bigger the letter the more it shows. The big
// lines drop it, so that every line starts on the page's margin, in line with the name in the top bar.
const SPACE = { // in ems, from the font files
  caps: { BDEFHIKLMNPRU: 0.06, CGOQ: 0.04 },
  sans: { BDEFHIKLMNPR: 0.073, CGOQSU: 0.045 },
}
function flush() {
  for (const line of document.querySelectorAll('.wordmark, .hero-name, .title, .headline, .line')) {
    const spaces = Object.entries(SPACE[line.matches('.headline, .line') ? 'sans' : 'caps'])
    const [, space] = spaces.find(([letters]) => letters.includes(line.textContent[0].toUpperCase())) ?? [0, 0]
    line.style.marginLeft = `${-space}em`
  }
}

const titles = (page) => [...page.querySelectorAll('h1, .door .title')]
const place = (title) => ({ box: title.getBoundingClientRect(), size: parseFloat(getComputedStyle(title).fontSize) })
const onScreen = ({ box }) => box.bottom > 0 && box.top < innerHeight

// Change the page, to land y down the new one.
function turn(y, change) {
  document.querySelector('.gone')?.remove()
  const [bar, main] = document.querySelectorAll('.topbar, main')
  const old = new Map(titles(main).map((title) => [title.textContent, place(title)]))
  const seen = [...main.querySelectorAll('[data-shown]')].map((words) => getComputedStyle(words).opacity)
  const gone = document.createElement('div')
  gone.className = 'gone'
  gone.inert = true
  gone.style.top = `${-scrollY}px`
  gone.append(bar.cloneNode(true), main.cloneNode(true))
  gone.querySelectorAll('[data-shown]').forEach((words, n) => { words.style.opacity = seen[n] }) // some may still be rising
  const barless = scrollY > bar.offsetHeight

  carry(y, change)
  scrollTo(0, y)

  clear = performance.now() + WAIT
  for (const title of titles(document.querySelector('main'))) {
    const from = old.get(title.textContent)
    if (!from || !onScreen(from) || !onScreen(place(title))) continue
    title.closest('[data-reveal]')?.removeAttribute('data-reveal')
    const to = place(title)
    const path = `translate(${from.box.x - to.box.x}px, ${from.box.y - to.box.y}px) scale(${from.size / to.size})`
    title.animate({ transformOrigin: ['0 0', '0 0'], transform: [path, 'none'] }, GLIDE)
    titles(gone).find((left) => left.textContent === title.textContent).style.visibility = 'hidden'
  }
  if (barless) bar.animate({ opacity: [0, 1] }, { duration: 700, delay: WAIT, fill: 'backwards' })
  bar.parentElement.append(gone)
  gone.animate({ opacity: [1, 0] }, { duration: FADE, easing: 'ease-out' }).finished.then(() => gone.remove())
}

export function usePage() {
  const [page, setPage] = useState(here)

  useLayoutEffect(() => flush(), [page])

  useEffect(() => {
    let at = history.state?.at ?? 0 // where this page is in the history
    const left = [] // how far down each page the reader was on leaving it
    const follow = (event) => {
      const link = event.target.closest('a')
      if (!link || link.target || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      if (link.origin !== location.origin || !link.pathname.startsWith(BASE)) return
      event.preventDefault()
      if (link.href === location.href) {
        scrollTo({ top: 0, behavior: reduce.matches ? 'auto' : 'smooth' })
        return
      }
      left[at] = scrollY
      at += 1
      history.pushState({ at }, '', link.href)
      go(0)
      document.querySelector('main').focus()
    }
    const go = (y, plain = reduce.matches) => {
      const change = () => flushSync(() => setPage(here()))
      if (!plain) return turn(y, change)
      change()
      scrollTo(0, y)
    }
    const back = (event) => { // or forward
      left[at] = scrollY
      at = event.state?.at ?? 0
      go(left[at] ?? 0, reduce.matches || event.hasUAVisualTransition)
    }
    document.addEventListener('click', follow)
    addEventListener('popstate', back)
    return () => {
      document.removeEventListener('click', follow)
      removeEventListener('popstate', back)
    }
  }, [])

  useEffect(() => {
    document.title = page ? `${page.title} · Dev Vyas` : 'Dev Vyas'
    if (!document.documentElement.classList.contains('reveal')) return undefined
    const reveal = new IntersectionObserver((entries) => {
      entries.filter((entry) => entry.isIntersecting).forEach((entry, order) => {
        const start = Math.max(clear, entry.target.closest('[data-hero]') ? dropOver() : 0)
        const wait = Math.max(0, start - performance.now())
        entry.target.style.setProperty('--delay', `${wait + order * 70}ms`)
        entry.target.dataset.shown = ''
        reveal.unobserve(entry.target)
      })
    }, { rootMargin: '0px 0px -8% 0px' })
    document.querySelectorAll('[data-reveal]').forEach((element) => reveal.observe(element))
    return () => reveal.disconnect()
  }, [page])

  return page
}
