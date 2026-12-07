import { useRef } from 'react'
import Rebus from '../components/Rebus'
import Section from '../components/Section'
import { usePage } from '../lib/page'
import { pictures, sections } from './script'

// Every section as a jump link (a title's picture stays out of the list), then the pictures as a
// legend. A jump link shuts the dialog and the page jumps, with no scrolling in between.
function Index({ dialog }) {
  const shut = (event) => {
    if (event.target === dialog.current || event.target.closest('a[href^="#"]')) dialog.current.close()
  }
  return (
    <dialog ref={dialog} className="index" aria-label="Index" onClick={shut}>
      <form method="dialog">
        <button className="index-close" type="submit">close</button>
      </form>
      <nav aria-label="Sections">
        <ol>
          {sections.filter((section) => section.title).map((section) => (
            <li key={section.id}><a href={`#${section.id}`}>{section.number} — {section.title.replace(/\s*\[[^\]]+\]/g, '')}</a></li>
          ))}
        </ol>
      </nav>
      <section aria-label="Legend">
        <h2>legend</h2>
        <ul className="legend">
          {Object.entries(pictures).map(([id, picture]) => (
            <li key={id}><Rebus text={`[${id}] ${picture.word}`} /></li>
          ))}
        </ul>
      </section>
    </dialog>
  )
}

export default function App() {
  const index = useRef(null)
  usePage()

  return (
    <div className="page" style={{ '--film': `url(${import.meta.env.BASE_URL}assets/cast/film.png)` }}>
      <header className="topbar">
        <a className="wordmark" href="#top">Dev Vyas<span className="stop">.</span></a>
        <button className="index-open" type="button" onClick={() => index.current.showModal()}>
          index <span aria-hidden="true">≡</span>
        </button>
      </header>
      <Index dialog={index} />
      <main>
        {sections.map((section) => <Section key={section.id} section={section} />)}
        {/* The page ends on a copy of the hero; reaching it jumps to the top (page.js), so it loops. */}
        <div className="loop" aria-hidden="true" inert>
          <Section section={{ ...sections[0], id: undefined }} />
        </div>
      </main>
    </div>
  )
}
