import { useRef } from 'react'
import Home from '../components/Home'
import Painting from '../components/Painting'
import Rebus from '../components/Rebus'
import Section from '../components/Section'
import { address, plain, usePage } from '../lib/page'
import { pictures, sections } from './script'

// Every section, then the pictures as a legend. Following a link shuts the dialog.
function Index({ dialog }) {
  const shut = (event) => {
    if (event.target === dialog.current || event.target.closest('a')) dialog.current.close()
  }
  return (
    <dialog ref={dialog} className="index" aria-label="Index" onClick={shut}>
      <form method="dialog">
        <button className="index-close" type="submit">close</button>
      </form>
      <nav aria-label="Sections">
        <ol>
          {sections.map((section) => <li key={section.id}><a href={address(section.id)}>{plain(section.title)}</a></li>)}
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
  const page = usePage()

  return (
    <div className="page">
      <Painting scene={page?.id ?? 'home'} />
      <header className="topbar">
        <a className="wordmark" href={address()}>Dev Vyas<span className="stop">.</span></a>
        <button className="index-open" type="button" onClick={() => index.current.showModal()}>
          index <span aria-hidden="true">≡</span>
        </button>
      </header>
      <Index dialog={index} />
      <main key={page?.id} tabIndex={-1}>{page ? <Section section={page} /> : <Home />}</main>
    </div>
  )
}
