import { sections } from '../app/script'
import { address, plain } from '../lib/page'
import Links from './Links'
import Rebus from './Rebus'

function Row({ row }) {
  return (
    <article className="row">
      <div className="row-meta" data-reveal>
        <h2>{row.name}</h2>
        <p>{row.when}<br />{row.status}</p>
      </div>
      <div className="row-body">
        <p className="line" data-reveal><Rebus text={row.line} /></p>
        <p className="what" data-reveal>{row.what}</p>
        {row.links && <Links links={row.links} data-reveal />}
      </div>
    </article>
  )
}

// Everything else in a chapter, one line each: its name, what it is, where to find it.
function Index({ items }) {
  return (
    <div className="index-rows" data-reveal>
      <ol>
        {items.map((item) => (
          <li key={item.name}>
            <span className="name">{item.name}</span>
            <span className="what">{item.what}</span>
            {item.links ? <Links links={item.links} as="span" /> : <span className="links">{item.note}</span>}
          </li>
        ))}
      </ol>
    </div>
  )
}

// A section's page: its title, headline and projects under its painting, then the door to the next
// section; after the last one, back to the start.
export default function Section({ section }) {
  const { title, headline, links, rows, index } = section
  const next = sections[sections.indexOf(section) + 1]
  return (
    <>
      <header className="opening">
        <h1 className="title" data-reveal><Rebus text={title} /></h1>
        {headline && <p className="headline" data-reveal><Rebus text={headline} /></p>}
        {links && <Links links={links} data-reveal />}
      </header>
      {rows && (
        <div className="body">
          {rows.map((row) => <Row key={row.name} row={row} />)}
          {index && <Index items={index} />}
        </div>
      )}
      <nav className="next" aria-label="Next page" data-reveal>
        <p className="note">{next ? 'Next' : 'Back to the start'}</p>
        <a className="door" href={address(next?.id)}><span className="title">{next ? plain(next.title) : 'Dev Vyas'}</span></a>
      </nav>
    </>
  )
}
