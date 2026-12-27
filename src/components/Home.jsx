import { home, sections } from '../app/script'
import { address, plain } from '../lib/page'
import { show } from '../lib/painting'
import Links from './Links'
import Rebus from './Rebus'

// The home page: the name over the painting, who I am, and a door to every section. Pointing at a door
// (or tabbing to it) turns the ground under the words into that section's; a finger on one may only be
// scrolling past.
export default function Home() {
  const { headline, note, links, about } = home
  return (
    <>
      <header className="hero" data-hero>
        <h1 className="hero-name" data-reveal>Dev Vyas</h1>
        <p className="headline" data-reveal><Rebus text={headline} /></p>
        <p className="note" data-reveal>{note}</p>
        <Links links={links} data-reveal />
      </header>
      <section className="about">
        <h2 className="title" data-reveal>{about.title}</h2>
        {about.lines.map((line) => <p key={line} className="line big" data-reveal><Rebus text={line} /></p>)}
      </section>
      <nav className="doors" aria-label="Sections" onPointerLeave={() => show('home')} onBlur={() => show('home')}>
        <ol>
          {sections.map((section) => (
            <li key={section.id} data-reveal>
              <a
                className="door"
                href={address(section.id)}
                onPointerEnter={(event) => event.pointerType !== 'touch' && show(section.id, true)}
                onFocus={() => show(section.id, true)}
              >
                <span className="title">{plain(section.title)}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </>
  )
}
