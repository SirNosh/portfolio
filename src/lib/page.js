import { useEffect } from 'react'
import { dropOver } from './court'

// The motion CSS can't do by itself (the rest is in page.css).
// - Each [data-reveal] rises into view once, the first time it enters; things entering together go a
//   beat apart. index.html hides them before the first paint, unless the reader prefers reduced motion.
//   On the first load the hero's text waits until the ball has all but landed (court.js).
// - The page ends on a copy of the hero (.loop). Once it fills the screen, the page jumps to the top,
//   where the same picture is: the scroll goes round with no seam. The copy is drawn as already risen.
// Also: a link straight to a section (/#architectures) lands on it. The browser looks for the anchor
// before React has drawn the page, so it's found again once the fonts have set the lines.
export function usePage() {
  useEffect(() => {
    document.fonts.ready.then(() => location.hash && document.getElementById(location.hash.slice(1))?.scrollIntoView())
  }, [])

  useEffect(() => {
    const loop = document.querySelector('.loop')
    const jump = () => {
      if (scrollY >= loop.offsetTop) scrollTo(0, scrollY - loop.offsetTop)
    }
    addEventListener('scroll', jump, { passive: true })
    return () => removeEventListener('scroll', jump)
  }, [])

  useEffect(() => {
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
    document.querySelectorAll('[data-reveal]').forEach((element) => {
      if (element.closest('.loop')) element.dataset.shown = ''
      else reveal.observe(element)
    })
    return () => reveal.disconnect()
  }, [])
}
