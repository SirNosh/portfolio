import { useLayoutEffect, useRef } from 'react'
import { mountPainting, show } from '../lib/painting'

// The painting behind the page (src/lib/painting.js), hung before the words over it are first shown.
export default function Painting({ scene }) {
  const frame = useRef(null)
  useLayoutEffect(() => mountPainting(frame.current), [])
  useLayoutEffect(() => show(scene), [scene])
  return <div ref={frame} className="painting" aria-hidden="true"><canvas /></div>
}
