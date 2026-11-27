import Shot from '../components/Shot/Shot'
import ExternalLink from '../components/ExternalLink/ExternalLink'
import { contact } from '../app/siteData'

// Label pairs round the name, as on the reference's category card, added one by one as you scroll.
const pairs = [
  ['Harness engineering:', 'most days'],
  ['Efficient ML:', 'the other days'],
  ['Research:', 'one paper in production'],
  ['Tokens cached:', 'as many as possible'],
]

export default function Title() {
  const now = new Date()
  const month = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}`
  return (
    <Shot type="title" className="tone-blue title" hold={1.5} labelledBy="title-name">
      <p className="note corner">{`Entry 000 — approx\n${month}`}</p>
      <h1 id="title-name" className="headline">
        <span className="label" data-intro="pop">The</span>
        <span className="wide marked crunch" data-intro="wipe"><span className="bar" aria-hidden="true" />Dev Vyas</span>
        <span className="label" data-intro="pop">Portfolio</span>
      </h1>
      {pairs.map(([label, value]) => (
        <p key={label} className="pair">
          <span className="label" data-build="wipe">{label}</span>
          <span className="label pair-value" data-build="wipe">{value}</span>
        </p>
      ))}
      <ul className="links title-links">
        <li><ExternalLink href={contact.github}>GitHub</ExternalLink></li>
        <li><ExternalLink href={contact.linkedin}>LinkedIn</ExternalLink></li>
      </ul>
      <p className="note page-number">Page 01</p>
    </Shot>
  )
}
