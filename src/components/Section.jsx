import { Fragment } from 'react'
import { cast } from '../app/script'
import Court from './Court'
import ExternalLink from './ExternalLink/ExternalLink'
import Rebus from './Rebus'

// Links in mono with a dot between: mail and the site's own pages open in place, the rest in a new tab.
function Links({ links, as = 'p', ...rest }) {
  const Tag = as
  return (
    <Tag className="links" {...rest}>
      {links.map(([label, href], index) => (
        <Fragment key={label}>
          {index > 0 && ' · '}
          {/^(mailto:|\/)/.test(href) ? <a href={href}>{label}</a> : <ExternalLink href={href}>{label}</ExternalLink>}
        </Fragment>
      ))}
    </Tag>
  )
}

// A picture behind the section's opening lines, under a still layer of grain (film.png): a photograph
// that moves a little slower than the page and comes into focus as it enters (page.css), or the
// hero's night court, drawn live.
function Band({ section, children }) {
  return (
    <header className="band" data-hero={section.hero || undefined}>
      {section.band === 'court' ? (
        <Court />
      ) : (
        <img
          className="band-photo"
          src={cast(section.band)}
          alt=""
          loading={section.hero ? 'eager' : 'lazy'}
          fetchPriority={section.hero ? 'high' : undefined}
        />
      )}
      <div className="band-text">{children}</div>
    </header>
  )
}

function Row({ row }) {
  return (
    <article className="row">
      <div className="row-meta" data-reveal>
        <h3>{row.name}</h3>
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

export default function Section({ section }) {
  const opening = section.hero ? (
    <>
      <h1 className="hero-name" data-reveal>Dev Vyas<span className="stop">.</span></h1>
      <p className="headline" data-reveal><Rebus text={section.headline} /></p>
      <p className="note" data-reveal>{section.note}</p>
      <Links links={section.links} data-reveal />
    </>
  ) : (
    <>
      <p className="label" data-reveal>{section.number}</p>
      <h2 className="title" data-reveal>{section.title}</h2>
      {section.headline && <p className="headline" data-reveal><Rebus text={section.headline} /></p>}
      {section.note && <p className="note" data-reveal>{section.note}</p>}
      {section.links && <Links links={section.links} data-reveal />}
    </>
  )
  const body = section.lines || section.rows || section.index
  return (
    <section id={section.id} className="section">
      {section.band ? <Band section={section}>{opening}</Band> : <header className="plain">{opening}</header>}
      {body && (
        <div className="body">
          {section.lines?.map((line) => <p key={line} className="line big" data-reveal><Rebus text={line} /></p>)}
          {section.rows?.map((row) => <Row key={row.name} row={row} />)}
          {section.index && <Index items={section.index} />}
        </div>
      )}
    </section>
  )
}
