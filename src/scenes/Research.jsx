import Shot from '../components/Shot/Shot'
import ExternalLink from '../components/ExternalLink/ExternalLink'
import { blackBox, lineage, manuscript, route } from '../app/chapters'

// Where each station sits on the route plate, in percent of the plate (scripts/diagrams/route.svg).
const stations = [[8.1, 80], [21.9, 62], [33.8, 79], [46.3, 56], [58.1, 74], [66.3, 46], [78.1, 60], [83.8, 33], [91.9, 17]]

// Each stop is one kind of frame from the reference, cut in its own way.
const frames = [
  { type: 'page', enter: 'film' },
  { type: 'plate', enter: 'violet' },
  { type: 'gate', enter: 'burn' },
  { type: 'red', enter: 'slap' },
  { type: 'blue', enter: 'wipe' },
  { type: 'gate', enter: 'push' },
  { type: 'window', enter: 'pink' },
  { type: 'circle', enter: 'iris' },
  { type: 'plate', enter: 'push' },
]

const pad = (number) => String(number).padStart(2, '0')

function Paragraphs({ items, build = 'pop' }) {
  return <div className="copy" data-build={build}>{items.map((text) => <p key={text}>{text}</p>)}</div>
}

function Links({ items }) {
  return (
    <ul className="links" data-build="pop">
      {items.map((link) => <li key={link.href}><ExternalLink href={link.href}>{link.label}</ExternalLink></li>)}
    </ul>
  )
}

function Picture({ image, className, ...rest }) {
  return (
    <figure className={className} {...rest}>
      <img src={image.src} alt={image.alt} width={image.width} height={image.height} loading="lazy" decoding="async" />
    </figure>
  )
}

function Stop({ stop, number }) {
  const { type, enter } = frames[number - 1]
  const id = `stop-${number}`
  const title = <h3 id={`${id}-title`} className="stop-title" data-build="wipe">{stop.title}</h3>
  const text = (
    <>
      <Paragraphs items={stop.paragraphs} />
      {stop.links ? <Links items={stop.links} /> : null}
    </>
  )
  // The entropy stop claims no result, so it gets a stamp and no diagram.
  const note = type === 'blue' ? '' : (stop.note ?? '').split(' — ').map((line) => `\n${line}`).join('')

  if (type === 'window') {
    return (
      <Shot id={id} type={type} enter={enter} labelledBy={`${id}-title`}>
        <p className="note corner">{`Stop ${pad(number)}\n-\n-\n---`}</p>
        <ul className="folders" aria-hidden="true">
          {stop.folders.map((name) => <li key={name}>{name}</li>)}
        </ul>
        <div className="window">
          <div className="window-bar">
            <h3 id={`${id}-title`} className="stop-title">{stop.title}</h3>
            <span className="window-button" aria-hidden="true" />
          </div>
          <div className="window-body">
            <div className="stop-text">{text}</div>
            <Picture image={stop.image} className="window-print" data-build="peel" />
          </div>
        </div>
      </Shot>
    )
  }

  const figure = {
    page: () => <Picture image={stop.image} className="cutout" />,
    plate: () => <Picture image={stop.image} className="plate" />,
    gate: () => <Picture image={stop.image} className="slide" data-slap="" />,
    red: () => <Picture image={stop.image} className="photocopy" data-slap="" />,
    circle: () => <Picture image={stop.image} className="disc" data-iris="" />,
    blue: () => <p className="stamp" data-build="slap">{stop.note}</p>,
  }[type]

  // Builds run in document order: the print first, except the stamp, which lands after the title.
  return (
    <Shot id={id} type={type} enter={enter} labelledBy={`${id}-title`}>
      <p className="note corner">{`Stop ${pad(number)}\n-\n-\n---${note}`}</p>
      {type === 'blue' ? null : figure()}
      <div className="stop-text">
        {title}
        {type === 'blue' ? figure() : null}
        {text}
      </div>
    </Shot>
  )
}

export default function Research() {
  // The title's middle words go on the bar: "Clearing the / BLACK BOX / between model calls".
  const word = 'black box'
  const [before, after] = blackBox.title.split(word)
  return (
    <>
      <Shot type="title" className="tone-red chapter" enter="iris" labelledBy="research-title">
        <h2 id="research-title" className="headline">
          <span className="label">Chapter 02</span>
          <span className="wide marked crunch"><span className="bar" aria-hidden="true" />Research</span>
          <span className="label" data-build="wipe">nine stops, no shortcuts</span>
        </h2>
      </Shot>

      <Shot type="plate" className="route" enter="wipe" labelledBy="route-title">
        <figure className="plate">
          <img src={route.src} alt={route.alt} width={route.width} height={route.height} decoding="async" />
          <ol className="stations">
            {lineage.map((stop, index) => (
              <li key={stop.title} style={{ left: `${stations[index][0]}%`, top: `${stations[index][1]}%` }}>
                <a href={`#stop-${index + 1}`} aria-label={`Stop ${index + 1}: ${stop.title}`} />
              </li>
            ))}
          </ol>
        </figure>
        <div className="stop-text">
          <h3 id="route-title" className="stop-title">Route taken:<span>approx</span></h3>
          <p className="stop-title" data-build="wipe">Stations:<span>nine</span></p>
          <p className="stop-title" data-build="wipe">Shortcuts:<span>none</span></p>
        </div>
        <p className="note page-number">Page 02</p>
      </Shot>

      {lineage.map((stop, index) => <Stop key={stop.title} stop={stop} number={index + 1} />)}

      <Shot type="title" className="tone-blue black-box" enter="iris" hold={1.5} labelledBy="black-box-title">
        <h3 id="black-box-title" className="headline">
          <span className="label">{before.trim()}</span>
          <span className="wide marked crunch"><span className="bar" aria-hidden="true" />{word}</span>
          <span className="label">{after.trim()}</span>
        </h3>
        {blackBox.roles.map(([role, line]) => (
          <p key={role} className="pair">
            <span className="label" data-build="wipe">{role}:</span>
            <span className="label pair-value" data-build="wipe">{line}</span>
          </p>
        ))}
        <Paragraphs items={blackBox.paragraphs} />
      </Shot>

      <Shot type="page" className="log-shot" enter="film" hold={1.5} labelledBy="log-title">
        <p className="note corner">{'Decision log\n-\n-\n---'}</p>
        <h3 id="log-title" className="sr-only">Decision log</h3>
        <ol className="log">
          {blackBox.decisions.map(([decision, line], index) => (
            <li key={decision} data-build="pop">
              <span className="note">{pad(index + 1)}</span>
              <span className="label">{decision}</span>
              <span className="log-line">{line}</span>
            </li>
          ))}
        </ol>
        <p className="note log-aside" data-build="pop">{blackBox.aside}</p>
      </Shot>

      <Shot type="red" className="manuscript" enter="slap" labelledBy="manuscript-title">
        <div className="photocopy sheet" data-slap="">
          <p className="stamp">{manuscript.status}</p>
          <p className="note">Working title</p>
          <p className="sheet-title">{manuscript.workingTitle}</p>
          <div className="copy"><p>{manuscript.paragraphs[0]}</p></div>
        </div>
        <div className="stop-text">
          <h3 id="manuscript-title" className="stop-title" data-build="wipe">{manuscript.title}</h3>
        </div>
      </Shot>

      <Shot type="title" className="tone-red question" enter="wipe" labelledBy="question">
        <p id="question" className="wide question-text">{manuscript.paragraphs[1]}</p>
        {manuscript.tiles.map(([name, line]) => (
          <p key={name} className="pair">
            <span className="label" data-build="wipe">{name}:</span>
            <span className="label pair-value" data-build="wipe">{line}</span>
          </p>
        ))}
        <p className="note quiet" data-build="pop">{manuscript.quiet}</p>
      </Shot>
    </>
  )
}
