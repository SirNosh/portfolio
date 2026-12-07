import { useEffect, useRef } from 'react'
import { mountCourt } from '../lib/court'

// The hero's night court (src/lib/court.js): its pixels shown large with hard edges, and a soft copy
// of them over the top that glows (page.css).
export default function Court() {
  const pixels = useRef(null)
  const glow = useRef(null)
  useEffect(() => mountCourt(pixels.current, glow.current), [])
  return (
    <>
      <canvas ref={pixels} className="court" aria-hidden="true" />
      <canvas ref={glow} className="court court-glow" aria-hidden="true" />
    </>
  )
}
