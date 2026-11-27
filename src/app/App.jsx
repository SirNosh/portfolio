import { useEffect, useRef, useState } from 'react'
import { useReel } from '../lib/film'
import Research from '../scenes/Research'
import Title from '../scenes/Title'

export default function App() {
  const reel = useRef(null)
  useReel(reel)
  const [darkBackground, setDarkBackground] = useState(() => document.documentElement.dataset.background === 'dark')

  useEffect(() => {
    document.documentElement.dataset.background = darkBackground ? 'dark' : 'light'
    document.querySelector('meta[name="theme-color"]').content = darkBackground ? '#03111e' : '#f4e7d6'
  }, [darkBackground])

  return (
    <div className="site">
      <button
        className="lights"
        type="button"
        onClick={() => {
          try {
            localStorage.setItem('portfolio-theme', darkBackground ? 'light' : 'dark')
          } catch {
            // Storage blocked: the toggle still works for this page.
          }
          setDarkBackground(!darkBackground)
        }}
      >
        {darkBackground ? 'Lights on' : 'Lights off'}
        <span className="sr-only">{darkBackground ? ' (light background)' : ' (dark background)'}</span>
      </button>
      <main ref={reel} className="reel">
        <Title />
        <Research />
      </main>
      <div className="film" aria-hidden="true">
        <div className="film-grain" />
        <div className="film-copy" />
      </div>
      {/* Crunch: blurred, then sharpened back past where it was (the reference's blur 2 → unsharp
          445). Rough: paper edges torn rather than cut. */}
      <svg className="film-defs" aria-hidden="true" focusable="false">
        <filter id="crunch" x="-5%" y="-10%" width="110%" height="120%" colorInterpolationFilters="sRGB">
          <feGaussianBlur stdDeviation="0.6" />
          <feConvolveMatrix order="3" kernelMatrix="0 -1 0 -1 5 -1 0 -1 0" />
        </filter>
        <filter id="rough" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.22" numOctaves="2" seed="4" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="5" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
    </div>
  )
}
