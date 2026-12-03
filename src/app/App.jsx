import { Fragment, useCallback, useEffect, useRef, useState } from 'react'
import ExternalLink from '../components/ExternalLink/ExternalLink'
import Scene from '../components/Scene/Scene'
import { reducedMotion, useStage } from '../lib/film'
import credits from './credits.json'
import { scenes } from './script'

const GLYPHS = '#/_.:-abcdefghijklmnopqrstuvwxyz0123456789'

// Where the stage is, as a Markdown path; it scrambles into each new one.
function Crumb({ text }) {
  const ref = useRef(null)
  useEffect(() => {
    const element = ref.current
    if (reducedMotion()) {
      element.textContent = text
      return undefined
    }
    let frame = 0
    const since = performance.now()
    const step = (now) => {
      const settled = Math.floor(Math.min(1, (now - since) / 420) * text.length)
      element.textContent = text.slice(0, settled) + [...text.slice(settled)]
        .map((char) => (char === ' ' ? ' ' : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]))
        .join('')
      if (settled < text.length) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [text])
  return <span className="crumb" ref={ref} aria-hidden="true" />
}

// Every scene as a jump link, named by its crumb's last part ("### 1. recurrent computation"), then
// where the pictures come from. A scene that carries on its chapter (the same crumb) isn't listed
// again. A chapter link shuts the dialog before film.js jumps to it.
function Index({ dialog }) {
  const shut = (event) => {
    if (event.target === dialog.current || event.target.closest('a[href^="#"]')) dialog.current.close()
  }
  return (
    <dialog ref={dialog} className="index" aria-label="Index" onClick={shut}>
      <form method="dialog">
        <button className="index-close" type="submit">close</button>
      </form>
      <nav aria-label="Chapters">
        <ol>
          {scenes.map((scene, index) => {
            if (index && scene.crumb === scenes[index - 1].crumb) return null
            const label = scene.crumb.split('/').pop().trim() || scene.title
            return (
              <Fragment key={scene.id}>
                {scene.chapter && <li data-level="2"><a href={`#${scene.id}`}>{scene.crumb.split('/')[0].trim()}</a></li>}
                <li data-level={label.match(/^#*/)[0].length}>
                  <a href={`#${scene.id}`}>{label}</a>
                </li>
              </Fragment>
            )
          })}
        </ol>
      </nav>
      <section className="credits" aria-label="Picture credits">
        <p>Pictures from The Met’s Open Access collection, in the public domain:</p>
        <ul>
          {credits.map((credit) => (
            <li key={credit.id}>
              <ExternalLink href={credit.url}>{credit.title}</ExternalLink>
              {[credit.artist, credit.date].filter(Boolean).map((part) => `, ${part}`).join('')}
            </li>
          ))}
        </ul>
      </section>
    </dialog>
  )
}

export default function App() {
  const stage = useRef(null)
  const index = useRef(null)
  const [active, setActive] = useState(0)
  const [dark, setDark] = useState(false)
  const onScene = useCallback((scene, isDark) => {
    setActive(scene)
    setDark(isDark)
  }, [])
  useStage(stage, scenes, onScene)

  return (
    <div className="site" style={{ '--grain': `url(${import.meta.env.BASE_URL}assets/cast/grain.png)` }}>
      <header className="topbar" data-dark={dark || undefined}>
        <a className="wordmark" href={`#${scenes[0].id}`}>
          Dev Vyas<span className="dot" aria-hidden="true" />
        </a>
        <Crumb text={scenes[active].crumb} />
        <button className="index-open" type="button" onClick={() => index.current.showModal()}>
          index <span aria-hidden="true">≡</span>
        </button>
      </header>
      <Index dialog={index} />
      <main ref={stage} className="stage">
        {scenes.map((scene) => <Scene key={scene.id} scene={scene} />)}
        <div className="token" aria-hidden="true"><i /></div>
      </main>
      <p className="scroll-pill" aria-hidden="true" data-hidden={active > 0}><span>scroll</span></p>
    </div>
  )
}
