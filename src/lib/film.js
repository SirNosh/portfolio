import { useLayoutEffect } from 'react'
import { createTimeline } from 'animejs'

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// The stage. Every scene is fixed full screen, stacked in order; the page scrolls a spacer, and the
// scroll position, in screens, is the playhead. A scene takes ENTER screens to come in (none for the
// first), then BEAT screens per beat, then HOLD screens before the next scene starts. Its timeline
// runs in milliseconds, a thousand to a screen, and is seeked to wherever the playhead is.
const ENTER = 0.7
const BEAT = 0.5
const HOLD = 0.3
const SCREEN = 1000
// The playhead eases toward the scroll position with this time constant (ms), so the stage trails
// the scroll with a little weight. The token takes HOP ms to jump to a new target.
const LAG = 120
const HOP = 500

// Ownership: a scene's timeline animates its lines' words and groups, its heading, and plain objects
// that hold its props' states, its iris and its entrance (its own, and the outgoing camera of the scene
// before it); draw() copies those onto the page. The hero's intro owns
// the hero's standing lines and the token's ball. No element property has two owners, because a
// second animation on one cancels the first.
const STILL = { dx: 0, dy: 0, s: 1, r: 0, o: 1 }

// How each beat's element comes in, starting at `at`. Each is done within 350 ms (a highlighted list,
// within 460), and a beat's props move from 100 to 420 ms, so everything has settled before the next
// beat at 500.
const devices = {
  // Word by word, each rising through its own mask; long lines stagger closer.
  rise: (timeline, element, at) => {
    const words = element.querySelectorAll('.w > *')
    const gap = Math.min(28, 150 / words.length)
    words.forEach((word, index) => {
      timeline.add(word, { y: ['110%', '0%'], duration: 200, ease: 'out(3)' }, at + index * gap)
    })
  },
  // Letter by letter, like a typewriter; long footnotes type faster.
  type: (timeline, element, at) => {
    const letters = element.querySelectorAll('[data-c]')
    const gap = Math.min(9, 340 / letters.length)
    letters.forEach((letter, index) => timeline.add(letter, { opacity: [0, 1], duration: 10, ease: 'linear' }, at + index * gap))
  },
  fade: (timeline, element, at) => timeline.add(element, { opacity: [0, 1], y: ['0.6em', '0em'], duration: 260, ease: 'out(2)' }, at),
  // One sticker per phrase, popping on one after another.
  pills: (timeline, element, at) => {
    const pills = element.querySelectorAll('li')
    const gap = Math.min(50, 200 / pills.length)
    pills.forEach((pill, index) => {
      timeline.add(pill, { scale: [0, 1], opacity: [0, 1], duration: 200, ease: 'out(3)' }, at + index * gap)
    })
  },
  // A list read down with a highlighter: each item comes in and is marked.
  list: (timeline, element, at) => {
    const items = element.querySelectorAll('li')
    const gap = Math.min(55, 280 / items.length)
    items.forEach((item, index) => {
      timeline.add(item, { opacity: [0, 1], x: ['-0.4em', '0em'], duration: 140, ease: 'out(2)' }, at + index * gap)
      timeline.add(item.querySelector('.hl'), { scaleX: [0, 1], duration: 160, ease: 'inOut(2)' }, at + index * gap + 60)
    })
  },
}

// How a scene comes in over its ENTER screens. `add` tweens one of three plain objects: the scene's
// iris; its own `in` state, drawn on the scene (ix, iy: its offset in % of the screen; io: its opacity;
// iz: its set's zoom); or the `out` state of the scene before it, drawn on that scene's camera (ox, oy).
// The scene's timeline is the only owner of all three, and each is drawn on a different element.
const entrances = {
  // The set opens as a circle round the token's first target in it.
  iris: (add) => add('iris', { p: [0, 1] }),
  // The set slides up over the one before.
  rise: (add) => add('in', { iy: [100, 0] }),
  // The camera moves right: the old set leaves to the left as the new one comes in.
  pan: (add) => {
    add('in', { ix: [100, 0] })
    add('out', { ox: [0, -100] })
  },
  // The camera tilts up: the new set comes down from above and the old one drops away.
  tilt: (add) => {
    add('in', { iy: [-100, 0] })
    add('out', { oy: [0, 100] })
  },
  // The set fades in close on its focus prop, then pulls back to show the rest.
  pullback: (add) => {
    add('in', { io: [0, 1] }, 0.3)
    add('in', { iz: [2.6, 1] })
  },
}

// A paused timeline renders nothing until it is seeked, and a forward seek skips the start values
// of tweens it has not reached. Seeking to the end and back to the start renders every one.
function prime(timeline) {
  if (timeline.duration) timeline.seek(timeline.duration).seek(0)
  return timeline
}

const clamp = (value, low, high) => Math.min(high, Math.max(low, value))
const ease = (p) => (p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2)

function load(scene) {
  scene?.el.querySelectorAll('img[data-src]').forEach((image) => {
    image.src = image.dataset.src
    image.removeAttribute('data-src')
  })
}

// The element a move acts on: a prop, or for `set` the scene itself (its wall colour).
const actor = (el, id) => (id === 'set' ? el : el.querySelector(`[data-prop="${id}"]`))

function build(data, el, start, previous) {
  const enter = previous ? ENTER : 0
  const scene = {
    data,
    el,
    start,
    enter,
    length: enter + data.beats.length * BEAT + HOLD,
    iris: data.enter === 'iris' ? { p: 0 } : null,
    in: {},
    // Plain objects the timeline tweens, and the element draw() copies each onto as CSS variables.
    paint: [],
    timeline: createTimeline({ autoplay: false }),
    time: -1,
  }
  const { timeline } = scene
  if (previous) {
    const states = { iris: scene.iris, in: scene.in, out: {} }
    scene.paint.push({ element: el, state: states.in }, { element: previous.el.querySelector('.camera'), state: states.out })
    entrances[data.enter]?.((name, values, share = 1) => {
      timeline.add(states[name], { ...values, duration: share * ENTER * SCREEN, ease: 'inOut(2)' }, 0)
    })
  }
  const heading = el.querySelector('.kicker')
  if (heading) timeline.add(heading, { opacity: [0, 1], duration: 300, ease: 'linear' }, enter * SCREEN * 0.6)

  // Each prop that moves gets a state object; `next` is its state as of the beat being built, so each
  // move starts where the one before it ended. A key a prop has no start value for starts at 0.
  const states = new Map()
  const next = new Map()
  new Set([
    ...data.props.filter((prop) => prop.start).map((prop) => prop.id),
    ...data.beats.flatMap((beat) => Object.keys(beat.moves ?? {})),
  ]).forEach((id) => {
    const state = id === 'set' ? {} : { ...STILL, ...data.props.find((prop) => prop.id === id).start }
    scene.paint.push({ element: actor(el, id), state })
    states.set(id, state)
    next.set(id, { ...state })
  })

  let group = null
  data.beats.forEach((beat, index) => {
    const at = (enter + index * BEAT) * SCREEN
    const element = el.querySelector(`[data-beat="${index}"]`)
    if (element) {
      const opens = element === element.parentElement.firstElementChild
      // A new group replaces the one before it: the old lines lift away as the new ones come in.
      if (opens && group) timeline.add(group, { opacity: [1, 0], y: ['0em', '-0.5em'], duration: 200, ease: 'in(2)' }, at)
      if (opens) group = element.parentElement
      devices[element.dataset.device](timeline, element, opens ? at + 80 : at)
    }
    // The props act the line out once it has started.
    Object.entries(beat.moves ?? {}).forEach(([id, to]) => {
      const from = next.get(id)
      const state = states.get(id)
      const values = {}
      Object.entries(to).forEach(([key, value]) => {
        values[key] = [from[key] ?? 0, value]
        state[key] ??= values[key][0]
        from[key] = value
      })
      timeline.add(state, { ...values, duration: 320, ease: 'inOut(2)' }, at + 100)
    })
  })
  prime(timeline)
  return scene
}

export function useStage(ref, scenes, onScene) {
  useLayoutEffect(() => {
    const main = ref.current
    if (!main) return undefined
    // Without motion every scene stands as its last beat leaves it, all its images loaded.
    if (reducedMotion()) {
      scenes.forEach((data) => {
        const el = document.getElementById(data.id)
        load({ el })
        ;[...data.props.map((prop) => prop.id), 'set'].forEach((id) => {
          const state = Object.assign({}, data.props.find((prop) => prop.id === id)?.start, ...data.beats.map((beat) => beat.moves?.[id]))
          Object.entries(state).forEach(([key, value]) => actor(el, id).style.setProperty(`--${key}`, value))
        })
      })
      return undefined
    }
    const root = document.documentElement
    root.classList.add('stage-on')

    let start = 0
    const units = []
    scenes.forEach((data) => {
      const scene = build(data, document.getElementById(data.id), start, units.at(-1))
      start += scene.length
      units.push(scene)
    })
    // After the last scene comes the loop: over ENTER screens the hero irises back in round its full
    // stop, and once it is all in, the page goes back to the top, where the hero stands just the same.
    const loop = start
    const length = loop + ENTER
    main.style.setProperty('--screens', length)

    // The scroll unit is a large-viewport height, so the stage doesn't jump when a phone's address
    // bar comes and goes.
    let unit = main.offsetHeight / (length + 1)
    let head = null
    let active = -1
    let shown = -1 // the scene the chrome (crumb, scroll pill) names
    let shownDark = false // whether the chrome is on a dark set

    // Past the last beat, so a scroll position rounded to whole pixels still shows them all.
    const settled = (scene) => scene.start + scene.enter + scene.data.beats.length * BEAT + HOLD / 2

    // Where the token goes: the last target the playhead has passed. A beat's target is passed a
    // little way into the beat, once its line has started.
    function target(pos) {
      let name = 'stop'
      let owner = units[0]
      units.forEach((scene) => {
        if (pos < scene.start) return
        if (scene.data.token) [name, owner] = [scene.data.token, scene]
        scene.data.beats.forEach((beat, index) => {
          if (beat.token && pos >= scene.start + scene.enter + (index + 0.4) * BEAT) [name, owner] = [beat.token, scene]
        })
      })
      if (pos >= loop) [name, owner] = ['stop', units[0]]
      return owner.el.querySelector(`[data-anchor="${name}"]`)
    }

    // The middle of the chrome's wordmark (fixed at the top left), and whether a set offset by `offset`
    // % of the screen along one axis covers the point `at` on it.
    let mark = { x: 0, y: 0 }
    function measure() {
      const box = document.querySelector('.wordmark')?.getBoundingClientRect()
      if (box) mark = { x: box.left + box.width / 2, y: box.top + box.height / 2 }
    }
    measure()
    const inside = (offset, at, screen) => (offset * screen) / 100 <= at && at < ((100 + offset) * screen) / 100

    const token = main.querySelector('.token')
    let size = token.offsetWidth
    // The point the token goes to on an element: the middle of the hero's full stop, or resting on top
    // of anything else.
    function point(element) {
      const box = element.getBoundingClientRect()
      const y = element.dataset.anchor === 'stop' ? box.top + box.height / 2 : box.top - size / 2
      return { x: box.left + box.width / 2, y }
    }

    function draw(pos) {
      let next = 0
      while (next + 1 < units.length && units[next + 1].start <= pos) next += 1
      if (next !== active) {
        active = next
        load(units[active - 1])
        load(units[active])
        load(units[active + 1])
      }
      const scene = units[active]
      const entering = scene.enter && pos - scene.start < scene.enter
      const looping = pos >= loop
      units.forEach((unit, index) => {
        unit.el.toggleAttribute('data-live', index === active || (index === active - 1 && entering) || (index === 0 && looping))
        const time = clamp((pos - unit.start) * SCREEN, 0, unit.timeline.duration)
        if (time === unit.time) return
        unit.time = time
        unit.timeline.seek(time)
        unit.paint.forEach(({ element, state }) => {
          Object.entries(state).forEach(([key, value]) => element.style.setProperty(`--${key}`, value))
        })
        if (unit.iris) {
          const centre = unit.iris.p < 1 && point(target(unit.start))
          const radius = centre && unit.iris.p * Math.hypot(Math.max(centre.x, innerWidth - centre.x), Math.max(centre.y, innerHeight - centre.y))
          unit.el.style.clipPath = centre ? `circle(${radius.toFixed(1)}px at ${centre.x.toFixed(1)}px ${centre.y.toFixed(1)}px)` : ''
          unit.over = !centre || radius >= Math.hypot(centre.x - mark.x, centre.y - mark.y)
        }
      })
      // The loop's iris: the hero comes in over the last scene, round its full stop. The hero has no
      // entrance of its own, so this is the only writer of its clip-path.
      const hero = units[0].el
      hero.toggleAttribute('data-loop', looping)
      const p = looping ? ease(clamp((pos - loop) / ENTER, 0, 1)) : 1
      const centre = p < 1 && point(target(loop))
      const radius = centre && p * Math.hypot(Math.max(centre.x, innerWidth - centre.x), Math.max(centre.y, innerHeight - centre.y))
      hero.style.clipPath = centre ? `circle(${radius.toFixed(1)}px at ${centre.x.toFixed(1)}px ${centre.y.toFixed(1)}px)` : ''

      // The chrome names a scene from the first frame of its entrance (the loop names the hero), and
      // takes its light or dark colouring once its set has come in over the wordmark: as an iris opens
      // past it, as a sliding set (rise, pan, tilt) reaches it, or 15% into a pull-back, whose set is
      // half faded in by then.
      let over
      if (looping) over = !centre || radius >= Math.hypot(centre.x - mark.x, centre.y - mark.y)
      else if (scene.data.enter === 'pullback') over = pos - scene.start >= scene.enter * 0.15
      else if (scene.iris) over = scene.over
      else over = inside(scene.in.ix ?? 0, mark.x, innerWidth) && inside(scene.in.iy ?? 0, mark.y, innerHeight)
      const named = looping ? 0 : active
      const dark = Boolean(units[over ? named : looping ? active : active - 1].data.dark)
      if (named !== shown || dark !== shownDark) onScene(shown = named, shownDark = dark)
    }

    // The token hops in an arc from wherever it is to its new target, then rides along with it.
    const hop = { element: null, from: null, at: null, since: 0 }
    function moveToken(now) {
      const element = target(head)
      if (element !== hop.element) Object.assign(hop, { element, from: hop.at, since: now })
      const to = point(element)
      const p = hop.from ? clamp((now - hop.since) / HOP, 0, 1) : 1
      let { x, y } = to
      if (p < 1) {
        const lift = 40 + 0.25 * Math.hypot(to.x - hop.from.x, to.y - hop.from.y)
        x = hop.from.x + (to.x - hop.from.x) * ease(p)
        y = hop.from.y + (to.y - hop.from.y) * ease(p) - Math.sin(Math.PI * p) * lift
      }
      hop.at = { x, y }
      token.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`
      return p < 1
    }

    // Every frame while anything moves, the playhead closes on the scroll position by a share that
    // depends on the time since the last frame (at most two frames' worth after a pause, so the first
    // frame of a scroll doesn't snap).
    let request = 0
    let last = 0
    function tick(now) {
      request = 0
      const dt = Math.min(32, now - last)
      last = now
      const goal = window.scrollY / unit
      head = head === null ? goal : head + (goal - head) * (1 - Math.exp(-dt / LAG))
      if (Math.abs(goal - head) < 1e-4) head = goal
      draw(head)
      // The end of the loop: back to the top, without the playhead running back through every scene.
      if (head >= length - 0.01) {
        head = 0
        window.scrollTo({ top: 0, behavior: 'instant' })
        draw(head)
      }
      if (moveToken(now) || head !== goal) wake()
    }
    function wake() {
      if (!request) request = requestAnimationFrame(tick)
    }

    // Jumps (a link, a hash, keyboard focus) land on the scene with all its beats shown.
    function jump(scene) {
      head = settled(scene)
      window.scrollTo({ top: head * unit, behavior: 'instant' })
      draw(head)
      wake()
    }
    const sceneOf = (element) => units.find((scene) => scene.el.contains(element))
    function onClick(event) {
      const link = event.target.closest('a[href^="#"]')
      const element = link && document.getElementById(decodeURIComponent(link.hash.slice(1)))
      const scene = element && sceneOf(element)
      if (!scene) return
      event.preventDefault()
      history.pushState(null, '', link.hash)
      jump(scene)
      element.focus({ preventScroll: true })
    }
    function onFocus(event) {
      if (!event.target.matches(':focus-visible')) return
      const scene = sceneOf(event.target)
      const next = units[units.indexOf(scene) + 1]
      const pos = head ?? 0
      if (scene && (pos < settled(scene) || (next && pos >= next.start))) jump(scene)
    }
    function onHash() {
      const element = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)))
      const scene = element && sceneOf(element)
      if (scene) jump(scene)
    }
    function onResize() {
      size = token.offsetWidth
      measure()
      units.forEach((scene) => { scene.time = -1 })
      const next = main.offsetHeight / (length + 1)
      if (Math.abs(next - unit) >= 1) {
        unit = next
        if (head !== null) window.scrollTo({ top: head * unit, behavior: 'instant' })
      }
      draw(head ?? window.scrollY / unit)
      wake()
    }

    // The hero's lines come in on load, once the type is in, and the token drops into the full stop.
    const intro = createTimeline({ autoplay: false })
    let at = 0
    units[0].el.querySelectorAll('[data-intro]').forEach((element) => {
      devices[element.dataset.device](intro, element, at)
      at += 220
    })
    intro.add(token.firstChild, { scale: [0, 1.25, 1], duration: 420, ease: 'out(2)' }, at)
    prime(intro)
    let cancelled = false
    const fonts = document.fonts ? document.fonts.ready : Promise.resolve()
    // The type coming in moves things (the wordmark, the lines): measure and draw again, as on a resize.
    fonts.then(() => {
      if (!cancelled) onResize()
    })
    Promise.race([fonts, new Promise((resolve) => { setTimeout(resolve, 1500) })]).then(() => {
      if (cancelled) return
      intro.play()
      wake()
    })

    head = window.scrollY / unit
    draw(head)
    onHash()
    wake()
    addEventListener('scroll', wake, { passive: true })
    addEventListener('resize', onResize)
    addEventListener('hashchange', onHash)
    document.addEventListener('click', onClick)
    main.addEventListener('focusin', onFocus)
    return () => {
      cancelled = true
      cancelAnimationFrame(request)
      removeEventListener('scroll', wake)
      removeEventListener('resize', onResize)
      removeEventListener('hashchange', onHash)
      document.removeEventListener('click', onClick)
      main.removeEventListener('focusin', onFocus)
      intro.revert()
      units.forEach((scene) => {
        scene.timeline.revert()
        scene.paint.forEach(({ element, state }) => Object.keys(state).forEach((key) => element.style.removeProperty(`--${key}`)))
        scene.el.style.clipPath = ''
        scene.el.removeAttribute('data-live')
        scene.el.removeAttribute('data-loop')
      })
      token.style.transform = ''
      main.style.removeProperty('--screens')
      root.classList.remove('stage-on')
    }
  }, [ref, scenes, onScene])
}
