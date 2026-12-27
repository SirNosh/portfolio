import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { sections } from '../app/script'
import { dropOver } from './painting'

// Which page this is, and the motion CSS can't do by itself (the rest is in page.css).
// - Every section has an address, /portfolio/evals/, and a copy of index.html there (vite.config.js), so
//   it can be opened and shared like any page. Inside the site a link only swaps the words, so the
//   painting stays up and changes scene. An old link into the single page (/portfolio/#evals) still works.
// - Each [data-reveal] rises into view once, the first time it enters; things entering together go a
//   beat apart. index.html hides them before the first paint, unless the reader prefers reduced motion.
//   On the first load the hero's text waits until the ball has all but settled (painting.js).

const BASE = import.meta.env.BASE_URL
export const address = (id) => (id ? `${BASE}${id}/` : BASE)

// A title without its picture.
export const plain = (title) => title.replace(/\s*\[[^\]]+\]/g, '')

function here() {
  const id = location.hash.slice(1) || location.pathname.slice(BASE.length).replace(/\/$/, '')
  return sections.find((section) => section.id === id)
}

export function usePage() {
  const [page, setPage] = useState(here)

  useEffect(() => {
    const follow = (event) => {
      const link = event.target.closest('a')
      if (!link || link.target || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      if (link.origin !== location.origin || !link.pathname.startsWith(BASE)) return
      event.preventDefault()
      if (link.href !== location.href) history.pushState(null, '', link.href)
      scrollTo(0, 0)
      flushSync(() => setPage(here()))
      document.querySelector('main').focus()
    }
    const back = () => setPage(here())
    document.addEventListener('click', follow)
    addEventListener('popstate', back)
    return () => {
      document.removeEventListener('click', follow)
      removeEventListener('popstate', back)
    }
  }, [])

  useEffect(() => {
    document.title = page ? `${plain(page.title)} · Dev Vyas` : 'Dev Vyas'
    if (!document.documentElement.classList.contains('reveal')) return undefined
    const reveal = new IntersectionObserver((entries) => {
      const drop = Math.max(0, dropOver() - performance.now())
      entries.filter((entry) => entry.isIntersecting).forEach((entry, order) => {
        const wait = entry.target.closest('[data-hero]') ? drop : 0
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
