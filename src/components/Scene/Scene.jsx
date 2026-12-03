import { memo } from 'react'
import ExternalLink from '../ExternalLink/ExternalLink'
import { cast } from '../../app/script'

// One scene of the stage, drawn from its entry in src/app/script.js: its lines, then the set with its
// props. The lines come first so the page reads in order; the set sits under them. src/lib/film.js
// animates the scene; without motion it reads top to bottom as it stands.

// A line's words, each in its own mask so it can rise into view; *starred* words are emphasised.
function words(text) {
  return text.split(/(\*[^*]+\*)/).filter(Boolean).flatMap((part, partIndex) => {
    const emphasis = part.startsWith('*')
    return part.replace(/\*/g, '').split(/(\s+)/).filter(Boolean).map((word, index) => (
      /\s/.test(word)
        ? word
        : <span className="w" key={`${partIndex}-${index}`}>{emphasis ? <em>{word}</em> : <span>{word}</span>}</span>
    ))
  })
}

// The name, with the token's place as its full stop: the hero's h1, and again at the curtain call.
function Title({ as, text, ...data }) {
  const Tag = as
  return <Tag className="title" data-device="rise" {...data}>{words(text)}<span className="stop" data-anchor="stop" aria-hidden="true" /></Tag>
}

function Line({ beat, ...data }) {
  if (beat.title) return <Title as="h2" text={beat.title} {...data} />
  if (beat.rise) return <p className="line" data-device="rise" {...data}>{words(beat.rise)}</p>
  if (beat.type) {
    return (
      <p className="footnote" data-device="type" {...data}>
        <span className="sr-only">{beat.type}</span>
        <span aria-hidden="true">{[...beat.type].map((char, index) => <span data-c key={index}>{char}</span>)}</span>
      </p>
    )
  }
  if (beat.links) {
    return (
      <p className="stage-links" data-device="fade" {...data}>
        {beat.links.map(([label, href]) => (
          href.startsWith('mailto:') ? <a key={label} href={href}>{label}</a> : <ExternalLink key={label} href={href}>{label}</ExternalLink>
        ))}
      </p>
    )
  }
  if (beat.pills) {
    return <ul className="pills" data-device="pills" {...data}>{beat.pills.map((pill) => <li key={pill}>{pill}</li>)}</ul>
  }
  if (beat.list) {
    return (
      <ul className="marked" data-device="list" {...data}>
        {/* An item is its text, or [text, link]. */}
        {beat.list.map((item) => {
          const [text, href] = [].concat(item)
          const content = text.split(/\*([^*]+)\*/).map((part, index) => (index % 2 ? <em key={index}>{part}</em> : part))
          return (
            <li key={text}>
              <span className="hl" aria-hidden="true" />
              {href ? <a href={href}>{content}</a> : content}
            </li>
          )
        })}
      </ul>
    )
  }
  return null
}

// Beats that add text, grouped: a group is a line and the beats stacked under it.
function groups(beats) {
  const result = []
  beats.forEach((beat, index) => {
    if (!beat.title && !beat.rise && !beat.type && !beat.links && !beat.pills && !beat.list) return
    if (beat.stack && result.length) result[result.length - 1].push({ beat, index })
    else result.push([{ beat, index }])
  })
  return result
}

// Props drawn in CSS, for what no museum photograph will do: what goes inside each one's element.
const kinds = {
  // A glass dome, lowered over a bust.
  cloche: () => null,
  // A slate with a line chart on it that stays flat.
  slate: (prop) => (
    <svg viewBox="0 0 100 40" preserveAspectRatio="none" data-anchor={prop.id}>
      <polyline points="0,34 8,33 16,34.5 25,33.5 34,34 43,33 52,34 61,33.5 70,34.5 79,33 88,34 100,33.5" />
    </svg>
  ),
  // A balance: a beam that tilts by --t, and two pans that hang level from it. The token rides the left.
  balance: (prop) => (
    <span className="beam">
      <span className="pan"><span className="dish" data-anchor={prop.id} /></span>
      <span className="pan"><span className="dish" /></span>
    </span>
  ),
  // A point that goes round an ellipse as --a (degrees) turns; the token rides it.
  orbit: (prop) => <i data-anchor={prop.id} />,
  // Cracks across the floor, [x, y, width] from the prop's foot, opening one after another with --grow.
  cracks: (prop) => prop.cracks.map(([x, y, width], index) => (
    <svg className="crack" key={index} viewBox="0 0 100 12" preserveAspectRatio="none" style={{ '--cx': x, '--cy': y, '--cw': width, '--i': index }}>
      <polyline points="0,6 9,3 17,8 28,4 37,9 49,2 58,7 70,3 81,8 90,4 100,6" />
    </svg>
  )),
  // A row of dominoes that fall one after another with --grow; the last is held up.
  dominoes: (prop) => Array.from({ length: prop.count }, (_, index) => (
    <span className="domino" key={index} style={{ '--i': index }} data-anchor={index === 0 ? prop.id : undefined} />
  )),
  // A spotlight from above: a cone down to a pool on the floor. A glow: light from inside something.
  spot: () => null,
  glow: () => null,
  // A magnifying glass.
  lens: () => null,
  // A doorway in the back wall, lit from inside by --grow. The token can stand on its threshold; a
  // `ghost` doorway has a ghost token there instead, coming up with --grow.
  door: (prop) => (
    <>
      <span className="door-label">{prop.label}</span>
      <i className={prop.ghost ? 'ghost' : undefined} data-anchor={prop.ghost ? undefined : prop.id} />
    </>
  ),
  // Posts along a track, lit one after another as --grow carries the token's anchor from the first to
  // the last.
  track: (prop) => (
    <>
      {Array.from({ length: prop.count }, (_, index) => <span className="post" key={index} style={{ '--i': index }} />)}
      <i data-anchor={prop.id} />
    </>
  ),
  // Flags that go up their poles one after another with --grow.
  flags: (prop) => Array.from({ length: prop.count }, (_, index) => <span className="flag" key={index} style={{ '--i': index }} />),
  // Sheets lying on the floor, each stamped in turn as --grow passes it: with a drawn stamp, or with
  // the cut-out named by `mark`.
  papers: (prop) => Array.from({ length: prop.count }, (_, index) => (
    <span className="sheet" key={index} style={{ '--i': index }} data-anchor={index === 0 ? prop.id : undefined}>
      {prop.mark ? <img className="mark" data-src={cast(prop.mark)} alt="" /> : <b />}
    </span>
  )),
  // A stage curtain the width of the screen, hung from a valance: its two drapes part with --grow. The
  // token can perch on top of it.
  curtain: (prop) => (
    <>
      <span className="drape" />
      <span className="drape" />
      <span className="valance" />
      <i data-anchor={prop.id} />
    </>
  ),
  // Delft tiles laid out as a commit graph, a column a week and a row a day, Sunday on top. Each tile
  // has a level in each of three patterns (uniform; work hours, weekdays only; evenings and weekends,
  // mostly weekends), in quarters like the graph's own shades; --p runs from -1 (bare) through 0, 1, 2.
  tiles: (prop) => [<i key="anchor" data-anchor={prop.id} />, ...Array.from({ length: prop.weeks * 7 }, (_, index) => {
    const day = index % 7
    const weekend = day === 0 || day === 6
    const noise = (Math.imul(index + 1, 2654435761) >>> 0) / 2 ** 32
    const quarter = (level) => Math.round(level * 4) / 4
    return (
      <span
        key={index}
        style={{
          '--a': quarter(0.25 + 0.5 * noise),
          '--b': weekend ? 0 : quarter(0.25 + 0.75 * noise),
          '--c': quarter(weekend ? 0.5 + 0.5 * noise : 0.3 * noise),
        }}
      />
    )
  })],
}

function Prop({ prop }) {
  const floor = prop.y < 300 && !prop.paddle ? ' floor' : ''
  const style = { '--x': prop.x, '--y': prop.y, '--h': prop.h, '--w': prop.w, '--px': prop.portrait?.x, '--py': prop.portrait?.y, '--ps': prop.portrait?.s }
  if (prop.plinth) Object.assign(style, { '--pw': prop.plinth[0], '--ph': prop.plinth[1] })
  if (prop.frame) {
    // Anchors are points on the picture, as fractions of its width and height.
    return (
      <div className="prop frame" data-prop={prop.id} style={{ ...style, '--n': prop.boxes?.length }}>
        <span className="mat">
          <img data-src={prop.frame.src} width={prop.frame.width} height={prop.frame.height} alt={prop.frame.alt} />
          {Object.entries(prop.anchors ?? {}).map(([name, [x, y]]) => (
            <i key={name} data-anchor={name} style={{ left: `${x * 100}%`, top: `${y * 100}%` }} />
          ))}
          {/* Detection boxes, [x, y, width, height] as fractions of the picture, drawn on with --grow. */}
          {prop.boxes?.map(([x, y, width, height], index) => (
            <b
              className="box"
              key={index}
              aria-hidden="true"
              style={{ left: `${x * 100}%`, top: `${y * 100}%`, width: `${width * 100}%`, height: `${height * 100}%`, '--i': index }}
            />
          ))}
        </span>
      </div>
    )
  }
  if (prop.kind) {
    const count = prop.cracks?.length ?? prop.count
    return (
      <div className={`prop ${prop.kind}${floor}`} data-prop={prop.id} style={{ ...style, '--n': count, '--rx': prop.radius?.[0], '--ry': prop.radius?.[1] }} aria-hidden="true">
        {kinds[prop.kind](prop)}
      </div>
    )
  }
  if (prop.columns) {
    const top = Math.max(...prop.columns.map(([, value]) => value))
    return (
      <div className={`prop columns${floor}`} data-prop={prop.id} style={style}>
        {prop.columns.map(([label, value], index) => (
          <div className="column" key={label} style={{ '--i': index, '--v': value / 100 }}>
            <span className="column-fill" />
            <span className="column-label" data-anchor={value === top ? prop.id : undefined}>{label} <b>{value}%</b></span>
          </div>
        ))}
      </div>
    )
  }
  return (
    <div className={`prop${prop.paddle ? ' paddle' : ''}${floor}`} data-prop={prop.id} style={style} aria-hidden="true">
      {prop.cast && <img data-src={cast(prop.cast)} alt="" data-anchor={prop.id} />}
      {prop.needle && <span className="needle" data-anchor={prop.id} />}
      {prop.plinth && <span className="plinth" />}
    </div>
  )
}

function Scene({ scene }) {
  // The crumb's last part is the heading in Markdown: "### 4. mixture of bidders" is an h3.
  const Heading = `h${scene.crumb.split('/').pop().trim().match(/^#*/)[0].length || 2}`
  const style = { '--wall': `var(--set-${scene.wall})`, '--floor': `var(--set-${scene.floor})` }
  if (scene.wallTo) style['--wall-to'] = `var(--set-${scene.wallTo})`
  // A pull-back starts close on the middle of its focus prop, where it stands on a portrait screen too.
  const focus = scene.props.find((prop) => prop.id === scene.focus)
  if (focus) {
    const middle = (focus.plinth?.[1] ?? 0) + focus.h / 2
    const { portrait } = focus
    Object.assign(style, {
      '--fx': focus.x,
      '--fy': focus.y + middle,
      '--fpx': portrait?.x,
      '--fpy': portrait && (portrait.y ?? focus.y) + middle * (portrait.s ?? 1),
    })
  }
  return (
    <section className="scene" id={scene.id} style={style} tabIndex={-1} data-dark={scene.dark || undefined}>
      <div className="camera">
        <div className="lines">
          {scene.title && <Title as="h1" text={scene.title} data-intro />}
          {/* A chapter with no scene of its own ("## work") is named here, for the page's outline. */}
          {scene.chapter && <h2 className="sr-only">{scene.chapter}</h2>}
          {scene.heading && <Heading className="kicker">{scene.heading}</Heading>}
          {scene.lines?.map((beat, index) => <Line key={index} beat={beat} data-intro />)}
          <div className="groups">
            {groups(scene.beats).map((group) => (
              <div className="group" key={group[0].index}>
                {group.map(({ beat, index }) => <Line key={index} beat={beat} data-beat={index} />)}
              </div>
            ))}
          </div>
        </div>
        <div className="set">
          {scene.props.map((prop) => <Prop key={prop.id} prop={prop} />)}
        </div>
      </div>
    </section>
  )
}

export default memo(Scene)
