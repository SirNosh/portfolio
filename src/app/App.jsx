import { useRef } from 'react'
import Home from '../components/Home'
import Painting from '../components/Painting'
import Section from '../components/Section'
import { address, usePage } from '../lib/page'
import { sections } from './script'

// Home, every section, and the page for AI agents, which people can only reach from here: it's a plain HTML file
// (llms/index.html), so its target leaves it to the browser. Following a link shuts the dialog.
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
          <li><a href={address()}>Home</a></li>
          {sections.map((section) => <li key={section.id}><a href={address(section.id)}>{section.title}</a></li>)}
          <li><a href={address('llms')} target="_self">For AI</a></li>
        </ol>
      </nav>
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
        <a className="wordmark" href={address()}>Dev Vyas</a>
        <button className="index-open" type="button" onClick={() => index.current.showModal()}>
          index <span aria-hidden="true">≡</span>
        </button>
      </header>
      <Index dialog={index} />
      <main key={page?.id} tabIndex={-1}>{page ? <Section section={page} /> : <Home />}</main>
    </div>
  )
}
