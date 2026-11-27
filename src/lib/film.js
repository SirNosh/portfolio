import { useLayoutEffect } from 'react'
import { createTimeline } from 'animejs'

// Motion graphics run at 12 frames a second, the rate of hand-drawn animation and stop motion:
// each pose holds for two frames of 24, so the eye reads it as made by hand.
export const FPS = 12
const POSE = 1000 / FPS

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// The reel. Every shot is fixed full frame, stacked in order; the page scrolls a spacer, and the
// scroll position, in screens, says which shot is up and how far its cut and its build have got.
// A shot takes `enter` screens to cut in (half a screen; none for the first) and then holds for
// `hold` screens, over the first part of which its [data-build] elements are added one at a time.
const ENTER = 0.5
const BUILT = 0.6
// Every cut spans at least this many poses of its half screen, so poses pass at the same pitch of
// scroll whatever the cut: a short one lands early and holds.
const CUT_POSES = 8

// Ownership: a shot's cut animates the shot itself, its wash, its [data-slap] element and the
// previous shot's .shot-film; its build animates its [data-build] elements. Two timelines never
// share an element property, because a second animation on one cancels the first.
const cuts = {
  // A hard edge at about 55° sweeps from top left to bottom right.
  wipe: (timeline, shot) => timeline.add(shot.el, {
    clipPath: ['polygon(0% 0%, 0% 0%, -45% 100%, -45% 100%)', 'polygon(0% 0%, 145% 0%, 100% 100%, -45% 100%)'],
    duration: 4 * POSE,
    ease: 'linear',
  }),
  // The next frame slides up over this one.
  push: (timeline, shot) => timeline.add(shot.el, { y: ['100%', '0%'], duration: 5 * POSE, ease: 'out(2)' }),
  // The strip advances a frame sideways: both frames move, black between them.
  film: (timeline, shot, previous) => timeline
    .add(shot.el, { x: ['104vw', '0vw'], duration: 3 * POSE, ease: 'linear' }, 0)
    .add(previous.film, { x: ['0vw', '-104vw'], duration: 3 * POSE, ease: 'linear' }, 0),
  // Cut to the ground; the print is slapped down from 5%.
  slap: (timeline, shot) => timeline.add(shot.slap, { scale: [0.05, 1], duration: 6 * POSE, ease: 'out(3)' }),
  // A flat colour over the frame for three poses at the cut.
  violet: (timeline, shot) => wash(timeline, shot),
  pink: (timeline, shot) => wash(timeline, shot),
  // Salmon with a white ring, dissolving to the ground, then the frame opens as a circle from a dot:
  // round a [data-iris] print, overshooting onto its edge before the rest of the frame shows, or
  // from the middle of the frame.
  iris: (timeline, shot) => {
    const target = shot.el.querySelector('[data-iris]')
    const box = (target ?? shot.el).getBoundingClientRect()
    const centre = `at ${box.left + box.width / 2}px ${box.top + box.height / 2}px`
    const full = Math.hypot(innerWidth, innerHeight)
    const radius = target ? box.width / 2 : full
    const steps = target ? [0, 0.4, 1.12, 0.97, 1] : [0, 0.06, 0.2, 0.48, 1]
    timeline
      .add(shot.wash, { backgroundColor: ['#d27762', getComputedStyle(shot.film).backgroundColor], duration: 2 * POSE, ease: 'linear' }, 2 * POSE)
      .add(shot.wash.firstChild, { opacity: [1, 0], duration: 2 * POSE, ease: 'linear' }, 2 * POSE)
      .add(shot.el, { clipPath: steps.map((step) => `circle(${(step * radius).toFixed(1)}px ${centre})`), duration: 4 * POSE, ease: 'linear' }, 4 * POSE)
      .add(shot.el, { clipPath: [`circle(${radius.toFixed(1)}px ${centre})`, `circle(${(1.5 * full).toFixed(1)}px ${centre})`], duration: POSE, ease: 'linear' }, 9 * POSE)
      .add(shot.wash, { opacity: [1, 0], duration: POSE, ease: 'linear' }, 9 * POSE)
      // The lens hunts as the frame lands: sharp, soft, softer, sharp.
      .add(shot.lens, { blur: [0, 5, 1.5, 3, 0], duration: 8 * POSE, ease: 'linear' }, 6 * POSE)
  },
  // The gate burns: the ground goes maroon and back to black, a pale leak crosses the frame, and the
  // slide pops in from 85%.
  burn: (timeline, shot) => timeline
    .add(shot.film, { backgroundColor: ['#4a0d18', '#4a0d18', '#06020f'], duration: 8 * POSE, ease: 'linear' }, 0)
    .add(shot.wash, { opacity: [1, 1, 0], duration: 8 * POSE, ease: 'linear' }, 0)
    .add(shot.wash.firstChild, { x: ['-70vw', '70vw'], duration: 7 * POSE, ease: 'linear' }, 0)
    .add(shot.slap, { scale: [0.85, 1], duration: 4 * POSE, ease: 'out(2)' }, POSE),
}

// Cuts that show the outgoing frame while they run; the others cover it from their first pose.
const overlapping = new Set(['wipe', 'push', 'film'])

// Keyframes split a tween into equal segments, so four values over three poses hold for three
// poses and switch on the fourth: a cut, not a fade.
function wash(timeline, shot) {
  return timeline
    .add(shot.wash, { opacity: [1, 1, 1, 0], duration: 3 * POSE, ease: 'linear' }, 0)
    .add(shot.el, { opacity: [0, 0, 0, 1], duration: 3 * POSE, ease: 'linear' }, 0)
}

// Builds, each a few poses long.
const builds = {
  // Type goes on behind a hard slanted edge, left to right, then settles.
  wipe: (timeline, element, at) => timeline
    .add(element, {
      clipPath: ['polygon(-25% -20%, -25% -20%, -45% 120%, -45% 120%)', 'polygon(-25% -20%, 145% -20%, 125% 120%, -45% 120%)'],
      duration: 4 * POSE,
      ease: 'linear',
    }, at)
    .add(element, { scale: [1.04, 1], duration: POSE, ease: 'linear' }, at + 4 * POSE),
  pop: (timeline, element, at) => timeline.add(element, { opacity: [0, 1], scale: [0.9, 1], duration: 2 * POSE, ease: 'out(2)' }, at),
  slap: (timeline, element, at) => timeline.add(element, { opacity: [0, 1], scale: [0.05, 1], duration: 6 * POSE, ease: 'out(3)' }, at),
  // A corner folds back and the print is under it.
  peel: (timeline, element, at) => timeline.add(element, {
    clipPath: ['polygon(0% 0%, 0% 0%, 0% 0%)', 'polygon(0% 0%, 200% 0%, 0% 200%)'],
    duration: 3 * POSE,
    ease: 'linear',
  }, at),
}

function addBuilds(timeline, elements, kind) {
  let at = 0
  elements.forEach((element) => {
    builds[element.dataset[kind]](timeline, element, at)
    at += 7 * POSE
  })
  return timeline
}

// A paused timeline renders nothing until it is seeked, and a forward seek skips the start values
// of tweens it has not reached. Seeking to the end and back to the start renders every one.
function prime(timeline) {
  if (timeline.duration) timeline.seek(timeline.duration).seek(0)
  return timeline
}

// Whole poses only, so the reel moves in drawings, never in between them. The epsilon keeps float
// error from dropping a pose that has been reached.
function frame(timeline, progress) {
  return progress >= 1 - 1e-6 ? timeline.duration : Math.floor((progress * timeline.duration) / POSE + 1e-6) * POSE
}

const clamp = (value) => Math.min(1, Math.max(0, value))

export function useReel(ref) {
  useLayoutEffect(() => {
    const main = ref.current
    if (!main || reducedMotion()) return undefined
    const root = document.documentElement
    root.classList.add('reel-on')

    let start = 0
    const shots = [...main.querySelectorAll('.shot')].map((el, index) => {
      const enter = index ? ENTER : 0
      const hold = Number(el.dataset.hold || 1)
      const shot = {
        el,
        film: el.querySelector('.shot-film'),
        wash: el.previousElementSibling,
        slap: el.querySelector('[data-slap]'),
        lens: { blur: 0 },
        start,
        enter,
        hold,
        cut: null,
        build: null,
        at: { cut: -1, build: -1 },
      }
      start += enter + hold
      return shot
    })
    const length = start
    main.style.setProperty('--screens', length)

    shots.forEach((shot, index) => {
      shot.cut = createTimeline({ autoplay: false })
      cuts[shot.el.dataset.enter]?.(shot.cut, shot, shots[index - 1])
      if (shot.enter && shot.cut.duration < CUT_POSES * POSE) shot.cut.call(() => {}, CUT_POSES * POSE)
      shot.build = addBuilds(createTimeline({ autoplay: false }), shot.el.querySelectorAll('[data-build]'), 'build')
      prime(shot.cut)
      prime(shot.build)
    })

    // The scroll unit is a large-viewport height, so the reel doesn't jump when a phone's address
    // bar comes and goes.
    let unit = main.offsetHeight / (length + 1)
    let head = null

    // Past the end of the build, so a scroll position rounded to whole pixels still shows it all.
    const settled = (shot) => shot.start + shot.enter + shot.hold * (BUILT + 0.1)

    function draw(pos) {
      let active = 0
      while (active + 1 < shots.length && shots[active + 1].start <= pos) active += 1
      shots.forEach((shot) => {
        const cut = shot.enter ? clamp((pos - shot.start) / shot.enter) : Number(pos >= shot.start)
        const build = clamp((pos - shot.start - shot.enter) / (shot.hold * BUILT))
        const cutAt = frame(shot.cut, cut)
        const buildAt = frame(shot.build, build)
        if (cutAt !== shot.at.cut) {
          shot.at.cut = cutAt
          shot.cut.seek(cutAt)
          // A blur at rest still costs a full-frame filter pass, so it comes off between hunts.
          shot.film.style.filter = shot.lens.blur > 0.05 ? `blur(${shot.lens.blur.toFixed(2)}px)` : ''
        }
        if (buildAt !== shot.at.build) {
          shot.at.build = buildAt
          shot.build.seek(buildAt)
        }
      })
      // The shot that's up, and the one it's cutting from while a cut that shows it runs.
      const cutting = overlapping.has(shots[active].el.dataset.enter) && shots[active].at.cut < shots[active].cut.duration
      shots.forEach((shot, index) => {
        const live = index === active || (index === active - 1 && cutting)
        shot.el.toggleAttribute('data-live', live)
        shot.wash.toggleAttribute('data-live', live)
      })
    }

    // One clock at 12 fps: each tick the playhead moves halfway to where the scroll puts it, so the
    // reel follows the scroll a beat behind.
    let request = 0
    let last = -Infinity
    function tick(now) {
      request = 0
      if (now - last < POSE - 4) {
        wake()
        return
      }
      last = now
      const target = window.scrollY / unit
      const next = head === null || Math.abs(target - head) < 0.002 ? target : (head + target) / 2
      if (next !== head) {
        head = next
        draw(head)
      }
      if (head !== target) wake()
    }
    function wake() {
      if (!request) request = requestAnimationFrame(tick)
    }

    // Jumps (a station on the route, a link, keyboard focus) land on the shot fully built.
    function jump(shot) {
      head = settled(shot)
      window.scrollTo({ top: head * unit, behavior: 'instant' })
      draw(head)
    }
    const shotOf = (element) => shots.find((shot) => shot.el.contains(element))
    function onClick(event) {
      const link = event.target.closest('a[href^="#"]')
      const target = link && document.getElementById(decodeURIComponent(link.hash.slice(1)))
      const shot = target && shotOf(target)
      if (!shot) return
      event.preventDefault()
      history.pushState(null, '', link.hash)
      jump(shot)
      target.focus({ preventScroll: true })
    }
    function onFocus(event) {
      if (!event.target.matches(':focus-visible')) return
      const shot = shotOf(event.target)
      const index = shots.indexOf(shot)
      const next = shots[index + 1]
      const pos = head ?? 0
      if (shot && (pos < settled(shot) || (next && pos >= next.start))) jump(shot)
    }
    function onHash() {
      const target = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)))
      const shot = target && shotOf(target)
      if (shot) jump(shot)
    }
    function onResize() {
      const next = main.offsetHeight / (length + 1)
      if (Math.abs(next - unit) < 1) return
      unit = next
      if (head !== null) window.scrollTo({ top: head * unit, behavior: 'instant' })
      wake()
    }

    // The opening card plays its own entrance on load, once the type is in.
    const intro = addBuilds(createTimeline({ autoplay: false, frameRate: FPS }), main.querySelectorAll('[data-intro]'), 'intro')
    prime(intro)
    let cancelled = false
    const fonts = document.fonts ? document.fonts.ready : Promise.resolve()
    Promise.race([fonts, new Promise((resolve) => { setTimeout(resolve, 1500) })]).then(() => {
      if (!cancelled) intro.play()
    })

    draw(window.scrollY / unit)
    onHash()
    addEventListener('scroll', wake, { passive: true })
    addEventListener('resize', onResize)
    addEventListener('hashchange', onHash)
    main.addEventListener('click', onClick)
    main.addEventListener('focusin', onFocus)
    return () => {
      cancelled = true
      cancelAnimationFrame(request)
      removeEventListener('scroll', wake)
      removeEventListener('resize', onResize)
      removeEventListener('hashchange', onHash)
      main.removeEventListener('click', onClick)
      main.removeEventListener('focusin', onFocus)
      intro.revert()
      shots.forEach((shot) => {
        shot.cut.revert()
        shot.build.revert()
        shot.film.style.filter = ''
        shot.el.removeAttribute('data-live')
        shot.wash.removeAttribute('data-live')
      })
      main.style.removeProperty('--screens')
      root.classList.remove('reel-on')
    }
  }, [ref])
}
