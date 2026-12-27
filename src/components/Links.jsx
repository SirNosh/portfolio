import { Fragment } from 'react'
import ExternalLink from './ExternalLink/ExternalLink'

// Links in mono with a dot between: mail opens in place, the rest in a new tab.
export default function Links({ links, as = 'p', ...rest }) {
  const Tag = as
  return (
    <Tag className="links" {...rest}>
      {links.map(([label, href], index) => (
        <Fragment key={label}>
          {index > 0 && ' · '}
          {href.startsWith('mailto:') ? <a href={href}>{label}</a> : <ExternalLink href={href}>{label}</ExternalLink>}
        </Fragment>
      ))}
    </Tag>
  )
}
